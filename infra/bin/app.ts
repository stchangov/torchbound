import { App } from "aws-cdk-lib";
import { TorchboundStack } from "../lib/torchbound-stack";

const app = new App();
new TorchboundStack(app, "TorchboundStack");
