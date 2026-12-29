#!/bin/sh
# Checks that this repository agrees with itself.
# Run it before a push: sh scripts/check.sh. CI runs the same file.
#
# Every check prints what it counted or compared. A check that printed nothing did not run.
set -u
cd "$(dirname "$0")/.." || exit 2

fail=0
ok() { printf 'ok    %s\n' "$*"; }
bad() {
	printf 'FAIL  %s\n' "$*"
	fail=1
}

# 1. Every skill has a SKILL.md, its name matches its directory, and the README and the plugin
#    manifest both name it.
count=0
for dir in skills/*/; do
	name=$(basename "$dir")
	count=$((count + 1))
	if [ ! -f "$dir/SKILL.md" ]; then
		bad "$name: no SKILL.md"
		continue
	fi
	declared=$(sed -n 's/^name: *//p' "$dir/SKILL.md" | head -1)
	[ "$declared" = "$name" ] || bad "$name: SKILL.md declares the name '$declared'"
	grep -q "\`$name\`" README.md || bad "$name: the README table does not list it"
	grep -q "$name" .claude-plugin/plugin.json || bad "$name: plugin.json does not name it"
done
if [ "$count" -eq 0 ]; then
	bad "skills: found no skill directories"
else
	ok "skills: checked $count directories"
fi

# 2. The manifests are valid JSON, and the luminous detector passes its own fixtures.
if command -v node >/dev/null 2>&1; then
	for manifest in .claude-plugin/plugin.json .claude-plugin/marketplace.json; do
		if node -e 'JSON.parse(require("fs").readFileSync(process.argv[1], "utf8"))' "$manifest" 2>/dev/null; then
			ok "$manifest: valid JSON"
		else
			bad "$manifest: not valid JSON"
		fi
	done
	if out=$(node skills/luminous/scripts/detect.mjs --self-test 2>&1); then
		passed=$(printf '%s\n' "$out" | grep -c '^ *ok ')
		if [ "$passed" -gt 0 ]; then
			ok "luminous self-test: $passed checks passed"
		else
			bad "luminous self-test: exited 0 but reported no passing checks"
		fi
	else
		printf '%s\n' "$out" | tail -20
		bad "luminous self-test: failed"
	fi
elif [ "${CI:-}" = "true" ]; then
	bad "node is not installed, so the manifests and the luminous self-test were not checked"
else
	printf 'skip  node is not installed: manifests and luminous self-test not checked\n'
fi

# 3. directory-plugin/ is what scripts/build-directory.sh makes from skills/, and it holds only
#    file types that the Claude plugin directory accepts from a community plugin.
tmp=$(mktemp -d)
if sh scripts/build-directory.sh "$tmp" >/dev/null && cp directory-plugin/README.md "$tmp/" &&
	diff -r "$tmp" directory-plugin; then
	ok "directory-plugin: $(find directory-plugin -type f | wc -l | tr -d ' ') files match the build"
else
	bad "directory-plugin: out of date. Run: sh scripts/build-directory.sh"
fi
rm -rf "$tmp"
refused=$(find directory-plugin -type f ! -name '*.md' ! -name plugin.json ! -name icon.png ! -name LICENSE)
shebang=$(find directory-plugin -type f ! -name '*.png' -exec sh -c 'head -n 1 "$1" | grep -q "^#!" && echo "$1"' _ {} \;)
if [ -n "$refused$shebang" ]; then
	bad "directory-plugin: the directory refuses these files: $refused $shebang"
else
	ok "directory-plugin: no scripts or refused file types"
fi
# The directory also refuses commands, install steps, variables, and names of agent or settings
# files in the text. Its word list is not published, so this covers only the kinds that it names.
words='CLAUDE\.md|AGENTS\.md|\.mcp\.json|\.env|subagent|SessionStart|\b(npm|npx|pnpm|yarn|pip|brew|curl|wget|sudo|bash|hooks?|install(s|ed|er|ers)?|downloads?)\b|`git |[` ]--[a-z]|\$[A-Za-z_{(]|&#?[a-z0-9]+;'
if hits=$(grep -rnEi --include='*.md' --include='*.json' "$words" directory-plugin); then
	printf '%s\n' "$hits"
	bad "directory-plugin: the directory can refuse the text above. Say it in words in skills/."
else
	ok "directory-plugin: no commands, install steps, variables, or agent file names in the text"
fi
# Once the plugin is live, the directory also refuses an update if the text has code blocks or
# anything that looks like a web address. A bare file name such as copy.md can look like one, so
# only paths such as references/copy.md pass here.
hits=$(find directory-plugin -name '*.md' | while read -r file; do
	sed -E 's#references/[a-z]+\.md##g' "$file" | grep -nE '```|~~~|://|[A-Za-z0-9_-]\.[A-Za-z]{2,}' | sed "s#^#$file:#"
done)
if [ -n "$hits" ]; then
	printf '%s\n' "$hits"
	bad "directory-plugin: the text above has a code block or looks like a web address. Say it in words."
else
	ok "directory-plugin: no code blocks or web addresses in the text"
fi
for dir in skills/*/; do
	name=$(basename "$dir")
	grep -q "\`$name\`" directory-plugin/README.md || bad "$name: directory-plugin/README.md does not list it"
done

if [ "$fail" -eq 0 ]; then
	printf '\nall checks passed\n'
else
	printf '\nsome checks failed\n'
fi
exit "$fail"
