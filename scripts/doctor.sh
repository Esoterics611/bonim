#!/usr/bin/env bash
# Says what this machine still needs. Changes nothing.
miss=0
ok()  { printf '  ok       %s\n' "$1"; }
bad() { printf '  MISSING  %s\n           %s\n' "$1" "$2"; miss=$((miss+1)); }
opt() { printf '  later    %s\n           %s\n' "$1" "$2"; }
has() { command -v "$1" >/dev/null 2>&1; }

echo "Needed now"
if has node && [ "$(node -p 'const [a,b]=process.versions.node.split(".").map(Number); a>22||(a===22&&b>=17)?1:0' 2>/dev/null || echo 0)" = 1 ]; then ok "Node $(node -v)"; else bad "Node 22.17 or newer" "SvelteKit 3 needs it: https://nodejs.org"; fi
has git && ok "git" || bad "git" "https://git-scm.com"
has gh && ok "GitHub CLI" || bad "GitHub CLI" "https://cli.github.com, then: gh auth login"
jv=$(java -version 2>&1 | sed -n 's/.*version "\([0-9]*\).*/\1/p' | head -1)
if [ -n "$jv" ] && [ "$jv" -ge 21 ]; then ok "Java $jv (Firebase emulators)"; else bad "Java 21 or newer" "The Firebase emulators need it: https://adoptium.net"; fi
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
if [ "$miss" -eq 0 ]; then echo "Ready for phase 0."; else echo "$miss thing(s) to install before phase 0."; exit 1; fi
