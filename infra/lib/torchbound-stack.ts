import { Stack, StackProps } from "aws-cdk-lib";
import { Construct } from "constructs";

export class TorchboundStack extends Stack {
  constructor(scope: Construct, id: string, props?: StackProps) {
    super(scope, id, props);
    // Resources get added here, one at a time.
  }
}
