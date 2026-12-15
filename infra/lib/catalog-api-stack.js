import * as cdk from 'aws-cdk-lib';
import * as ec2 from 'aws-cdk-lib/aws-ec2';
import * as iam from 'aws-cdk-lib/aws-iam';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as nodejs from 'aws-cdk-lib/aws-lambda-nodejs';
import * as apigateway from 'aws-cdk-lib/aws-apigateway';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const here = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(here, '..', '..');

// Express API on Lambda (same handler the Amplify backend used), inside the VPC of RDS.
export class CatalogApiStack extends cdk.Stack {
  constructor(scope, id, props) {
    super(scope, id, props);
    const { config } = props;

    const vpc = ec2.Vpc.fromVpcAttributes(this, 'DbVpc', {
      vpcId: config.vpcId,
      availabilityZones: config.availabilityZones,
      privateSubnetIds: config.subnetIds,
    });
    const subnets = config.subnetIds.map((subnetId, index) =>
      ec2.Subnet.fromSubnetId(this, `Subnet${index}`, subnetId)
    );

    // Lambda security group: outbound to RDS, Bedrock and the internet (none without a NAT).
    const lambdaSecurityGroup = new ec2.SecurityGroup(this, 'LambdaSecurityGroup', {
      vpc,
      description: 'Outbound access for the catalog API Lambda',
      allowAllOutbound: true,
    });

    // Only the Lambda can reach PostgreSQL; this rule lives in this stack.
    const dbSecurityGroup = ec2.SecurityGroup.fromSecurityGroupId(this, 'DbSecurityGroup', config.dbSecurityGroupId, {
      mutable: true,
    });
    dbSecurityGroup.addIngressRule(lambdaSecurityGroup, ec2.Port.tcp(5432), 'Catalog API Lambda to PostgreSQL');

    const fn = new nodejs.NodejsFunction(this, 'ApiFunction', {
      entry: path.join(repoRoot, 'amplify', 'functions', 'api', 'handler.ts'),
      handler: 'handler',
      runtime: lambda.Runtime.NODEJS_22_X,
      timeout: cdk.Duration.seconds(30),
      memorySize: 512,
      vpc,
      vpcSubnets: { subnets },
      securityGroups: [lambdaSecurityGroup],
      depsLockFilePath: path.join(repoRoot, 'package-lock.json'),
      projectRoot: repoRoot,
      environment: {
        DATABASE_URL: config.databaseUrl,
        DATABASE_SSL: 'true',
        DB_POOL_MAX: '2',
        FRONTEND_URL: config.frontendUrl,
        NODE_ENV: 'production',
      },
      bundling: { minify: true, sourceMap: false },
    });

    fn.role?.addManagedPolicy(
      iam.ManagedPolicy.fromAwsManagedPolicyName('service-role/AWSLambdaVPCAccessExecutionRole')
    );

    // Bedrock: only the Nova models the audit uses (foundation models and the US inference profile).
    fn.addToRolePolicy(
      new iam.PolicyStatement({
        actions: ['bedrock:InvokeModel', 'bedrock:Converse'],
        resources: [
          `arn:aws:bedrock:*::foundation-model/amazon.nova-*`,
          `arn:aws:bedrock:${this.region}:${this.account}:inference-profile/us.amazon.nova-*`,
        ],
      })
    );

    // Private subnets have no NAT: Bedrock needs an interface endpoint (monthly cost, so it is opt-in).
    if (config.enableBedrockVpcEndpoint) {
      lambdaSecurityGroup.addIngressRule(lambdaSecurityGroup, ec2.Port.tcp(443), 'HTTPS inside the Lambda security group');
      new ec2.InterfaceVpcEndpoint(this, 'BedrockRuntimeEndpoint', {
        vpc,
        service: new ec2.InterfaceVpcEndpointService(`com.amazonaws.${this.region}.bedrock-runtime`, 443),
        subnets: { subnets },
        securityGroups: [lambdaSecurityGroup],
        privateDnsEnabled: true,
      });
    }

    const api = new apigateway.LambdaRestApi(this, 'CatalogApi', {
      handler: fn,
      proxy: true,
      restApiName: 'catalog-api',
      deployOptions: {
        stageName: 'prod',
        throttlingRateLimit: 20,
        throttlingBurstLimit: 40,
      },
    });

    new cdk.CfnOutput(this, 'ApiUrl', { value: api.url });
  }
}
