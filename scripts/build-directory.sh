#!/bin/sh
# Builds directory-plugin/, the copy of this plugin for the Claude plugin directory.
# The directory accepts no scripts from a community plugin, so the copy leaves out the luminous
# detector and the reference that describes it. README.md there is written by hand and stays.
#
# Usage: sh scripts/build-directory.sh [output-folder]
set -eu
out=${1:-}
cd "$(dirname "$0")/.."
out=${out:-directory-plugin}

mkdir -p "$out/.claude-plugin"
rm -rf "$out/skills"
cp -R skills "$out/skills"
rm -rf "$out/skills/luminous/scripts"
rm -f "$out/skills/luminous/references/detector.md"
cp .claude-plugin/plugin.json .claude-plugin/icon.png "$out/.claude-plugin/"
cp LICENSE "$out/LICENSE"
echo "built $out"
