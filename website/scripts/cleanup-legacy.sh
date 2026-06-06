#!/usr/bin/env bash
#
# Removes the legacy mobile-UI files from the ironpilot/ project.
# These were moved to ../ironpilot-mobile/ during the architecture split.
#
# Usage:
#   cd ironpilot
#   bash scripts/cleanup-legacy.sh
#
# Safe to re-run — uses `rm -rf` which is a no-op if the path is already gone.

set -e

cd "$(dirname "$0")/.."

echo "🧹 Cleaning up legacy mobile-UI files in $(pwd)"
echo

# The authenticated mobile app — now lives in ironpilot-mobile/src/screens/
rm -rf app/app
echo "✓ Removed app/app/ (15 screens, all moved to ironpilot-mobile)"

# Auth middleware — only needed when the mobile UI was served from this server
rm -f middleware.ts
echo "✓ Removed middleware.ts"

# Capacitor config — moved to ironpilot-mobile/capacitor.config.ts
rm -f capacitor.config.ts
echo "✓ Removed capacitor.config.ts"

# Mobile-only Supabase clients
rm -f lib/supabase/client.ts
rm -f lib/supabase/server.ts
echo "✓ Removed lib/supabase/client.ts and server.ts"

# Mobile-only libs
rm -f lib/native.ts
rm -f lib/speech.ts
rm -f lib/flight-log-parser.ts
rm -f lib/utils.ts
echo "✓ Removed mobile-only libs (native, speech, flight-log-parser, utils)"

# Mobile-only components
rm -rf components/app
echo "✓ Removed components/app/ (10 mobile-specific components)"

# Android build docs (moved to ironpilot-mobile/)
rm -f ANDROID_BUILD.md
rm -f ANDROID_PERMISSIONS.md
echo "✓ Removed Android build docs (moved to ironpilot-mobile)"

# IronWing ideas doc — duplicate, original is in ../Part 107/IronWing_App_Ideas.md
# (left in place — your call whether to keep two copies)

echo
echo "✅ Cleanup complete."
echo
echo "Next: run 'npm install' to refresh node_modules against the trimmed package.json"
echo "      then 'npm run dev' to verify the marketing site still works."
