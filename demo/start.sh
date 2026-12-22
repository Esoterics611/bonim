#!/bin/sh
# Starts the public demo inside 512 MB (Render's free plan). The same stage as `npm run dev`
# (scripts/laptop.mjs), with one process fewer and each of the others held to what it needs:
# the database emulator (Java), the sign-in emulator (the Firebase CLI) and the app.
# Measured with the six books in: see "The demo's memory" in atlas/DEPLOY.md before adding much more.
export STAGE=laptop FIREBASE_PROJECT_ID=demo-bonim MALLOC_ARENA_MAX=2
[ -n "$LIVEKIT_URL" ] || export NO_LIVEKIT=1
export JAVA_TOOL_OPTIONS="$JAVA_TOOL_OPTIONS -Xmx${JAVA_HEAP:-88m} -XX:+UseSerialGC -XX:TieredStopAtLevel=1 -XX:ReservedCodeCacheSize=32m -XX:MaxDirectMemorySize=32m -XX:MaxMetaspaceSize=96m -Xss512k -XX:MinHeapFreeRatio=10 -XX:MaxHeapFreeRatio=20"
exec node --max-old-space-size=${CLI_HEAP:-96} --max-semi-space-size=1 --optimize-for-size node_modules/firebase-tools/lib/bin/firebase.js emulators:exec --only auth,firestore --project demo-bonim \
	"node --max-old-space-size=${APP_HEAP:-136} --max-semi-space-size=2 --optimize-for-size build"
