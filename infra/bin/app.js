#!/usr/bin/env node
// Entry point. Configuration comes from environment variables so no secret is stored in the repo.
import * as cdk from 'aws-cdk-lib';
import { CatalogApiStack } from '../lib/catalog-api-stack.js';

function required(name) {
  const value = process.env[name];
  if (!value) throw new Error(`Missing environment variable ${name}`);
  return value;
}

const app = new cdk.App();

new CatalogApiStack(app, 'CatalogApiStack', {
  env: { account: '398218088670', region: 'us-east-2' },
  config: {
    databaseUrl: required('DATABASE_URL'),
    frontendUrl: required('FRONTEND_URL'),
    vpcId: 'vpc-03da115ebdab2b809',
    availabilityZones: ['us-east-2a', 'us-east-2b', 'us-east-2c'],
    subnetIds: ['subnet-0230ad31798d5b3f8', 'subnet-0946a89c21f99b3c3', 'subnet-0cbd8bb245cab03ef'],
    dbSecurityGroupId: 'sg-08b4086873336aca0',
    enableBedrockVpcEndpoint: process.env.ENABLE_BEDROCK_VPC_ENDPOINT === 'true',
  },
});

app.synth();
