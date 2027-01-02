#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/../.."
project=${STEADY_PROJECT:-dusst-steady}
bucket=${STEADY_BUCKET:-dusst-steady-prices}
region=asia-northeast3
job=steady-market-data
image=${MARKET_IMAGE:?Set MARKET_IMAGE to an Artifact Registry image URL}
runner=${MARKET_RUNNER:?Set MARKET_RUNNER to the runtime service account email}
scheduler=${MARKET_SCHEDULER:?Set MARKET_SCHEDULER to the Scheduler service account email}

gradle -q :price-sync:bootJar
docker build -f apps/backend/price-sync/Dockerfile -t "$image" apps/backend/price-sync/build/libs
docker push "$image"
gcloud run jobs deploy "$job" --project="$project" --region="$region" --image="$image" \
  --service-account="$runner" --tasks=1 --max-retries=1 --task-timeout=15m \
  --set-env-vars="STEADY_BUCKET=$bucket" \
  --set-secrets=KIS_APP_KEY=KIS_APP_KEY:latest,KIS_APP_SECRET=KIS_APP_SECRET:latest,ECOS_API_KEY=ECOS_API_KEY:latest
gcloud run jobs add-iam-policy-binding "$job" --project="$project" --region="$region" \
  --member="serviceAccount:$scheduler" --role=roles/run.invoker
action=create
if gcloud scheduler jobs describe "$job" --project="$project" --location="$region" >/dev/null 2>&1; then
  action=update
fi
gcloud scheduler jobs "$action" http "$job" --project="$project" --location="$region" \
  --schedule='10 9 * * *' --time-zone=Asia/Seoul --http-method=POST \
  --uri="https://run.googleapis.com/v2/projects/$project/locations/$region/jobs/$job:run" \
  --oauth-service-account-email="$scheduler"
