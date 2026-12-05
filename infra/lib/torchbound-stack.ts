import { CfnOutput, RemovalPolicy, Stack, StackProps } from "aws-cdk-lib";
import * as cloudfront from "aws-cdk-lib/aws-cloudfront";
import * as origins from "aws-cdk-lib/aws-cloudfront-origins";
import * as dynamodb from "aws-cdk-lib/aws-dynamodb";
import * as lambda from "aws-cdk-lib/aws-lambda";
import { NodejsFunction } from "aws-cdk-lib/aws-lambda-nodejs";
import * as logs from "aws-cdk-lib/aws-logs";
import * as s3 from "aws-cdk-lib/aws-s3";
import * as s3deploy from "aws-cdk-lib/aws-s3-deployment";
import { Construct } from "constructs";
import * as path from "path";

export class TorchboundStack extends Stack {
  constructor(scope: Construct, id: string, props?: StackProps) {
    super(scope, id, props);

    const table = new dynamodb.Table(this, "StatsTable", {
      partitionKey: { name: "userId", type: dynamodb.AttributeType.STRING },
      sortKey: { name: "key", type: dynamodb.AttributeType.STRING },
      billingMode: dynamodb.BillingMode.PAY_PER_REQUEST,
      removalPolicy: RemovalPolicy.DESTROY,
    });

    const bucket = new s3.Bucket(this, "SiteBucket", {
      blockPublicAccess: s3.BlockPublicAccess.BLOCK_ALL,
      removalPolicy: RemovalPolicy.DESTROY,
      autoDeleteObjects: true,
    });

    const distribution = new cloudfront.Distribution(this, "SiteDistribution", {
      defaultBehavior: {
        origin: origins.S3BucketOrigin.withOriginAccessControl(bucket),
        viewerProtocolPolicy: cloudfront.ViewerProtocolPolicy.REDIRECT_TO_HTTPS,
      },
      defaultRootObject: "index.html",
    });

    // Submit Lambda logs
    const submitLogs = new logs.LogGroup(this, "SubmitLogs", {
      retention: logs.RetentionDays.ONE_WEEK,
      removalPolicy: RemovalPolicy.DESTROY,
    });

    const submitFn = new NodejsFunction(this, "SubmitFunction", {
      entry: path.join(__dirname, "../../backend/src/submit.ts"),
      projectRoot: path.join(__dirname, "../../backend"),
      depsLockFilePath: path.join(__dirname, "../../backend/package-lock.json"),
      handler: "handler",
      runtime: lambda.Runtime.NODEJS_22_X,
      logGroup: submitLogs,
      environment: { TABLE_NAME: table.tableName },
    });

    // Stats Lambda logs
    const statsLogs = new logs.LogGroup(this, "StatsLogs", {
      retention: logs.RetentionDays.ONE_WEEK,
      removalPolicy: RemovalPolicy.DESTROY,
    });

    const statsFn = new NodejsFunction(this, "StatsFunction", {
      entry: path.join(__dirname, "../../backend/src/stats.ts"),
      projectRoot: path.join(__dirname, "../../backend"),
      depsLockFilePath: path.join(__dirname, "../../backend/package-lock.json"),
      handler: "handler",
      runtime: lambda.Runtime.NODEJS_22_X,
      logGroup: statsLogs,
      environment: { TABLE_NAME: table.tableName },
    });

    // Give permission to submitFn and statsFn to access table
    table.grant(submitFn, "dynamodb:UpdateItem");
    table.grant(statsFn, "dynamodb:Query");

    // Create the submit link and set who can call it
    const submitUrl = submitFn.addFunctionUrl({
      authType: lambda.FunctionUrlAuthType.NONE,
      cors: {
        allowedOrigins: [
          `https://${distribution.distributionDomainName}`,
          "http://localhost:5173",
        ],
        allowedMethods: [lambda.HttpMethod.POST],
        allowedHeaders: ["content-type"],
      },
    });

    // Create the stats link and set who can call it
    const statsUrl = statsFn.addFunctionUrl({
      authType: lambda.FunctionUrlAuthType.NONE,
      cors: {
        allowedOrigins: [
          `https://${distribution.distributionDomainName}`,
          "http://localhost:5173",
        ],
        allowedMethods: [lambda.HttpMethod.GET],
      },
    });

    new s3deploy.BucketDeployment(this, "SiteDeployment", {
      sources: [
        s3deploy.Source.asset(path.join(__dirname, "../../web/dist"), {
          exclude: ["config.json"],
        }),
        s3deploy.Source.jsonData("config.json", {
          submitUrl: submitUrl.url,
          statsUrl: statsUrl.url,
        }),
      ],
      destinationBucket: bucket,
      distribution,
      distributionPaths: ["/*"],
    });

    // Print the CloudFront link at the end of the deploy
    new CfnOutput(this, "SiteUrl", {
      value: `https://${distribution.distributionDomainName}`,
    });

    // Print the submit link at the end of the deploy
    new CfnOutput(this, "SubmitUrl", { value: submitUrl.url });

    // Print the stats link at the end of the deploy
    new CfnOutput(this, "StatsUrl", { value: statsUrl.url });
  }
}
