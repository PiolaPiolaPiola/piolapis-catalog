import { defineBackend } from '@aws-amplify/backend';
import { Stack } from 'aws-cdk-lib';
import * as apigateway from 'aws-cdk-lib/aws-apigateway';
import * as ec2 from 'aws-cdk-lib/aws-ec2';
import * as iam from 'aws-cdk-lib/aws-iam';
import { api } from './functions/api/resource';

// Values come from the terminal (sandbox) or the Amplify console environment variables.
function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing environment variable ${name}`);
  }
  return value;
}

const backend = defineBackend({ api });

const fn = backend.api.resources.lambda;
const cfnFn = backend.api.resources.cfnResources.cfnFunction;

// All resources live in the function's stack. A separate stack would create a circular dependency
// (the API points to the function and the function's security group points back to the API).
const apiStack = Stack.of(fn);

// Database connection (RDS is in the same VPC as the Lambda).
const dbSecurityGroupId = requireEnv('DB_SECURITY_GROUP_ID');
const vpcId = requireEnv('DB_VPC_ID');
const subnetIds = requireEnv('DB_SUBNET_IDS').split(',').map((s) => s.trim());
const availabilityZones = requireEnv('DB_AVAILABILITY_ZONES').split(',').map((s) => s.trim());

const vpc = ec2.Vpc.fromVpcAttributes(apiStack, 'DbVpc', {
  vpcId,
  availabilityZones,
  privateSubnetIds: subnetIds,
});

const lambdaSecurityGroup = new ec2.SecurityGroup(apiStack, 'LambdaSecurityGroup', {
  vpc,
  description: 'Outbound access for the catalog API Lambda',
  allowAllOutbound: true,
});

const dbSecurityGroup = ec2.SecurityGroup.fromSecurityGroupId(apiStack, 'DbSecurityGroup', dbSecurityGroupId);
dbSecurityGroup.addIngressRule(lambdaSecurityGroup, ec2.Port.tcp(5432), 'Catalog API Lambda to PostgreSQL');

// Attach the Lambda to the VPC through the L1 resource.
cfnFn.vpcConfig = {
  subnetIds,
  securityGroupIds: [lambdaSecurityGroup.securityGroupId],
};
fn.role?.addManagedPolicy(
  iam.ManagedPolicy.fromAwsManagedPolicyName('service-role/AWSLambdaVPCAccessExecutionRole')
);

// Lambda runs in private subnets without NAT: Bedrock needs an interface VPC endpoint.
// It has a monthly cost, so it is created only when ENABLE_BEDROCK_VPC_ENDPOINT=true.
if (process.env.ENABLE_BEDROCK_VPC_ENDPOINT === 'true') {
  lambdaSecurityGroup.addIngressRule(lambdaSecurityGroup, ec2.Port.tcp(443), 'HTTPS inside the Lambda security group');
  new ec2.InterfaceVpcEndpoint(apiStack, 'BedrockRuntimeEndpoint', {
    vpc,
    service: new ec2.InterfaceVpcEndpointService(`com.amazonaws.${Stack.of(apiStack).region}.bedrock-runtime`, 443),
    subnets: { subnetFilters: [ec2.SubnetFilter.byIds(subnetIds)] },
    securityGroups: [lambdaSecurityGroup],
    privateDnsEnabled: true,
  });
}

// Bedrock access for the AI audit.
fn.role?.addToPrincipalPolicy(
  new iam.PolicyStatement({
    actions: ['bedrock:InvokeModel', 'bedrock:Converse'],
    resources: ['*'],
  })
);

cfnFn.environment = {
  variables: {
    DATABASE_URL: requireEnv('DATABASE_URL'),
    DATABASE_SSL: 'true',
    FRONTEND_URL: requireEnv('FRONTEND_URL'),
    NODE_ENV: 'production',
  },
};

// Public HTTP entry point: every path goes to the Express app.
const restApi = new apigateway.LambdaRestApi(apiStack, 'CatalogRestApi', {
  handler: fn,
  proxy: true,
  restApiName: 'catalog-api',
  deployOptions: { stageName: 'prod' },
});

backend.addOutput({
  custom: {
    apiUrl: restApi.url,
  },
});
