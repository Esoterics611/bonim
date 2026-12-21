# The recording worker as a Cloud Run job: makes every recording that waits, then exits.
# Built from the repository root: gcloud builds submit --config worker/cloudbuild.yaml
FROM node:24-bookworm-slim
RUN apt-get update && apt-get install -y --no-install-recommends ffmpeg && rm -rf /var/lib/apt/lists/*
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev --ignore-scripts
COPY scripts/worker.ts scripts/
COPY src/lib/domain src/lib/domain
COPY src/lib/server/worker.ts src/lib/server/
USER node
CMD ["node", "scripts/worker.ts"]
