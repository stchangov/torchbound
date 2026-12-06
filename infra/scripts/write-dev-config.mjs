import { readFileSync, writeFileSync } from "node:fs";

const outputs = JSON.parse(readFileSync("cdk-outputs.json", "utf8")).TorchboundStack;

const config = { submitUrl: outputs.SubmitUrl, statsUrl: outputs.StatsUrl};

writeFileSync("../web/public/config.json", JSON.stringify(config, null, 2) + "\n");
console.log("Updated web/public/config.json for the dev server");