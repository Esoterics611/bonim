#!/usr/bin/env bash
# Says what this machine still needs. Changes nothing.
miss=0
ok()  { printf '  ok       %s\n' "$1"; }
bad() { printf '  MISSING  %s\n           %s\n' "$1" "$2"; miss=$((miss+1)); }
opt() { printf '  later    %s\n           %s\n' "$1" "$2"; }
has() { command -v "$1" >/dev/null 2>&1; }

echo "Needed now"
if has node && [ "$(node -p 'const [a,b]=process.versions.node.split(".").map(Number); a>24||(a===24&&b>=12)?1:0' 2>/dev/null || echo 0)" = 1 ]; then ok "Node $(node -v)"; else bad "Node 24.12 or newer" "firebase 13 and the rules tests need it: https://nodejs.org (or: nvm install)"; fi
has git && ok "git" || bad "git" "https://git-scm.com"
has gh && ok "GitHub CLI" || bad "GitHub CLI" "https://cli.github.com, then: gh auth login"
jv=$(java -version 2>&1 | sed -n 's/.*version "\([0-9]*\).*/\1/p' | head -1)
if [ -n "$jv" ] && [ "$jv" -ge 25 ]; then ok "Java $jv (Firebase emulators)"; else bad "Java 25 or newer" "firebase-tools 16 runs the emulators on it: https://adoptium.net"; fi
has claude && ok "Claude Code" || bad "Claude Code" "https://code.claude.com/docs"

echo "Needed from phase 2"
has gcloud && ok "gcloud" || opt "gcloud" "https://cloud.google.com/sdk/docs/install"
echo "Needed from phase 4"
has livekit-server && ok "livekit-server" || opt "livekit-server" "https://docs.livekit.io/transport/self-hosting/local/"
echo "Needed from phase 5"
has ffmpeg && ok "ffmpeg" || opt "ffmpeg" "https://ffmpeg.org/download.html"
echo "Needed from phase 10"
{ has google-chrome || has chromium || has chrome || [ -d "/Applications/Google Chrome.app" ]; } && ok "Chrome" || opt "Chrome" "Prints the course books"

echo
if [ "$miss" -eq 0 ]; then echo "Ready: npm install && npm run dev"; else echo "$miss thing(s) to install first."; exit 1; fi
