# The public demo: the laptop stage, with the Firebase emulators and the made-up cohort,
# in one container on Render. Nothing here reaches a real Firebase project, and every
# restart begins again from the demo cohort. The emulators listen inside the container only.
FROM node:24-bookworm-slim AS node
FROM eclipse-temurin:25-jre-noble
COPY --from=node /usr/local /usr/local

WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY . .
RUN npm run build && npx firebase setup:emulators:firestore

ENV NODE_ENV=production \
    HOST=0.0.0.0 \
    EMULATORS=auth,firestore \
    EMULATORS_THROUGH_APP=1 \
    FILES_ON_DISK=/tmp/bonim-files
# Render gives PORT and ORIGIN. The Storage emulator is left out to fit in 512 MB: files go to the
# container's disk (FILES_ON_DISK). The browser reaches the emulators through the app
# (EMULATORS_THROUGH_APP). Sound and pictures need LIVEKIT_URL, LIVEKIT_API_KEY and
# LIVEKIT_API_SECRET, set in Render, never here.
# demo/start.sh holds every process to what fits in 512 MB together.
CMD ["sh", "demo/start.sh"]
