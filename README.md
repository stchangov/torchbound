# Torchbound

A typing trainer wrapped in a short horror game. You carry a torch down a castle corridor. Correct keys move you forward and add fuel, and the torch burns down over time. If it goes out, you are caught. After each run, a keyboard heatmap shows your weak keys, and the next run's text focuses on them.

Team: Stephan Tchangov, Sukhdeep Singh, David Suy, Ian Acheampong

## Architecture

```
browser ──> CloudFront ──> S3 (private, game files)
browser ──> Lambda: submit (POST) ──> DynamoDB
browser ──> Lambda: stats  (GET)  ──> DynamoDB
```

Everything is defined in one CDK stack (TorchboundStack), so one deploy builds it and one destroy removes it.

We used the following services for the project:

* Lambda
* S3
* DynamoDB
* CDK
* CloudFront
* CloudWatch Logs

## Project layout

| Folder | What it is |
|---|---|
| `infra` | CDK app with the whole stack |
| `backend` | Lambda code: `submit.ts` and `stats.ts` |
| `web` | React, Vite and TypeScript game. The game engine is in `web/src/engine` |
| `shared` | Types shared by the web app and the backend |

## Deploy and destroy

Requires Node 22, the AWS CLI with credentials configured, and CDK bootstrapped in the account.

```
cd infra
npm install
npm run deploy
```

Deploy builds the game, deploys the stack, and prints SiteUrl, SubmitUrl and StatsUrl. To remove everything:

```
cd infra
npm run destroy
```

## Security

1. **IAM roles:** CDK creates a role for each Lambda. Each role gets one permission on our table: submit can only `UpdateItem`, and stats can only `Query`.
2. **Private storage:** the S3 bucket blocks all public access. Only CloudFront can read it, through origin access control, and the site is HTTPS only.
3. **Checked input:** CORS only allows our site (and localhost for development). The submit Lambda still validates every request, because tools like curl skip CORS.
4. **No security groups:** nothing runs in a VPC, so there are no servers or open ports to lock down. IAM is the boundary.

## Scaling

1. **Lambda:** scales with traffic, and costs nothing when nobody is playing.
2. **DynamoDB:** on demand mode (`PAY_PER_REQUEST`) scales with traffic, with no capacity to manage. Each player's stats are stored under their own ID.
3. **CloudFront:** serves the game from close to each player, so S3 does very little work.
4. **One request per run:** the browser adds the run onto the saved stats itself, so each run sends one request to the submit Lambda. The stats Lambda is called once, when the game opens.

## AI use

AI helped plan the architecture and set up the project structure (the infra, backend, web and shared parts). It wrote the UI layer (the corridor scene, start and end screens, styling), the castle story text, and some helpers like the text picker, which we then modified to our needs. It also reviewed the code we wrote.
