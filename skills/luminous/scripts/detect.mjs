#!/usr/bin/env node
/**
 * luminous detect — deterministic dark-pattern scanner.
 * Zero dependencies (Node >= 18 built-ins only).
 *
 * Scans: html htm jsx tsx svelte vue astro mdx · js ts mjs cjs · css scss · json (copy rules only)
 *
 * Usage:
 *   node detect.mjs <file-or-dir> [more targets...] [options]
 *
 * Options:
 *   --json                    machine-readable output
 *   --fail-on <severity>      exit 1 if any non-signal finding is at or above low|medium|high|critical
 *   --baseline <file>         ignore findings recorded in a baseline file
 *   --write-baseline <file>   record current findings as the baseline, then exit 0
 *   --include-tests           also scan *.test.* / *.spec.* / *.stories.* and __tests__ / __mocks__
 *   --self-test               run the bundled fixtures and check every expected result
 *   --help
 *
 * Exit codes: 0 ok · 1 --fail-on threshold reached (or self-test failed) · 2 usage error
 *
 * Suppress a confirmed false positive with a comment on or above the line:
 *   <!-- luminous-disable rule-id: reason -->      // luminous-disable rule-id: reason
 * or for a whole file, in its first 10 lines:
 *   // luminous-disable-file rule-id: reason
 *
 * Confidence semantics:
 *   certain — inherently deceptive; report as-is.
 *   likely  — deceptive in most contexts; one contextual check recommended.
 *   signal  — a lead, not a finding; verify the stated fact before reporting. Never fails CI.
 */

import { readFileSync, readdirSync, statSync, existsSync, writeFileSync } from "node:fs";
import { extname, join, relative, dirname, basename, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";

const VERSION = "2.1.0";

const MARKUP = ["html", "htm", "jsx", "tsx", "svelte", "vue", "astro", "mdx"];
const PLAIN_SCRIPT = ["js", "ts", "mjs", "cjs"];
const SCRIPT = [...PLAIN_SCRIPT, ...MARKUP];
const COPY = [...MARKUP, ...PLAIN_SCRIPT, "json"]; // anywhere user-facing strings live, incl. locale files
const CSS_FILES = ["css", "scss"];
const STYLE_BLOCK_FILES = ["html", "htm", "svelte", "vue", "astro"]; // files that can carry <style> blocks
const ALL = [...new Set([...COPY, ...CSS_FILES])];

const SKIP_DIRS = new Set(["node_modules", "dist", "build", "out", "target", "coverage", "vendor"]);
const TEST_DIRS = new Set(["__tests__", "__mocks__", "__snapshots__"]);
const SKIP_FILES = /^(?:package(?:-lock)?\.json|tsconfig.*\.json|jsconfig\.json|composer\.json|.*\.min\.(?:js|css))$/;
const TEST_FILE = /\.(?:test|spec|stories|story)\.[a-z]+$/i;
const MAX_BYTES = 5 * 1024 * 1024;

const SEV_RANK = { low: 0, medium: 1, high: 2, critical: 3 };
const CONF_DOWN = { certain: "likely", likely: "signal", signal: "signal" };

// ---------------------------------------------------------------------------
// Lexicons
// ---------------------------------------------------------------------------

const MARKETING_TOPIC = /news\s?letter|marketing|promo(?:tion)?(?:s|al)?\b|\b(?:special |exclusive |personali[sz]ed |partner )?offers\b|\bdeals\b|(?:product|company|occasional|latest|our) (?:news|updates)|\bnews (?:and|&)|updates (?:and|about|on) (?:offers|products|news|sales)|third[- ]part(?:y|ies)|mailing list|subscribe (?:me )?to|\bsales? alerts?/i;
const MARKETING_STRONG = /news\s?letter|marketing|promo|\boffers\b|\bdeals\b|third[- ]part|mailing list/i;
const TRANSACTIONAL = /order (?:status|updates?|confirmation)|shipping|delivery|security (?:alerts?|updates?)|receipts?|account (?:alerts?|activity)|remember me|keep me (?:signed|logged)|password/i;
const ADDON_TOPIC = /warrant(?:y|ies)|insurance|protection\s*plan|(?:priority|expedited|express|rush)\s+(?:shipping|delivery|handling|processing|support|boarding)|donat(?:e|ion)|\b(?:add|leave|include) (?:a )?tip\b|\btip\s*(?:amount|[:$€£]|\d)|gift[- ]?wrap|add[- ]?on|extended\s*(?:cover|warranty)|carbon offset|travel (?:cover|protection)/i;
const PRICE_SIGNAL = /[$€£]\s?\d|\d\s?(?:[$€£]|zł|PLN|USD|EUR|GBP)|\d+[.,]\d{2}\b|\/\s?(?:mo|month|yr|year)\b|per (?:month|year)|\{\s*(?:format)?[Pp]rice|\bprice\b/;
const CONSENTISH = /consent|marketing|news|subscribe|terms|share|data|track|addon|warranty|insurance|offers/i;

const DECLINE_TEXT = /^[\s{(]*(?:\w+\()?["'`]?\s*(?:no,? thanks?|decline|reject(?: all)?|refuse|maybe later|skip\b|not now|cancel\b|continue without|i don't want|no,? i\b)/i;
const UNSUB_TEXT = /^[\s{(]*(?:\w+\()?["'`]?\s*(?:unsubscribe|opt[- ]out|manage (?:email |your )?preferences)/i;

// Selector / class-name lexicons. Case-sensitive on purpose so camelCase works and
// "coffee", "closest", "wholesale" do not.
const FEE_SEL = /(?:^|[^A-Za-z])(?:[Ff]ees?|[Ss]urcharge|[Ss]ervice[-_]?[Cc]harge|[Ss]hipping[-_]?[Cc]ost|VAT|vat)(?![a-z])|[a-z](?:Fees?|Surcharge|ServiceCharge|ShippingCost)(?![a-z])/;
const LEGAL_SEL = /(?:^|[^A-Za-z])(?:terms|disclaimer|legal|renewal?|fine[-_]?print|small[-_]?print|auto[-_]?renew)(?![a-z])|[a-z](?:Terms|Disclaimer|Legal|Renewal|FinePrint)(?![a-z])/;
const CLOSE_SEL = /(?:^|[^A-Za-z])(?:close|dismiss)(?![a-z])|[a-z](?:Close|Dismiss)(?![a-z])/;
const DECLINE_SEL = /(?:^|[^A-Za-z])(?:decline|reject|refuse|opt[-_]?out|no[-_]?thanks|skip|maybe[-_]?later|not[-_]?now)(?![a-z])|[a-z](?:Decline|Reject|Refuse|OptOut|NoThanks|Skip)(?![a-z])/;
const UNSUB_SEL = /unsubscribe|(?:^|[^A-Za-z])unsub(?![a-z])/i;
const STATE_SEL = /:disabled|\[disabled|\[aria-disabled|\.disabled|\.is-disabled|\.loading|\.is-loading|:hover|:active|:focus/;

const CHECKBOX_TAG = /^(?:input|[\w.]*(?:Checkbox|Switch|Toggle)|[a-z]+-(?:checkbox|switch|toggle))$/;
const NEXT_CONTROL = /<(?:input\b|[\w.]*(?:Checkbox|Switch|Toggle)\b|[a-z]+-(?:checkbox|switch|toggle)\b)/;
const ELEMENT_TAG = /^(?:button|a|span|div|p|small|label|li|Button|Link|[A-Z]\w*(?:Button|Link))$/;

// ---------------------------------------------------------------------------
// Parsing helpers
// ---------------------------------------------------------------------------

/** Typographic apostrophes and HTML entities → ASCII, so lexicons match real production copy. Never changes line count. */
function normalize(text) {
  return text.replace(/[\u2018\u2019\u02BC]/g, "'").replace(/&(?:apos|rsquo|#39|#x27|#8217);/gi, "'");
}

function lineOf(text, index) {
  let n = 1;
  for (let i = 0; i < index && i < text.length; i++) if (text.charCodeAt(i) === 10) n++;
  return n;
}

/** Index just past the balanced {...} that starts at `from` (which must be "{"). Quote-aware. */
function skipBraces(src, from) {
  let depth = 0, quote = null;
  for (let i = from; i < src.length; i++) {
    const c = src[i];
    if (quote) { if (c === "\\") i++; else if (c === quote) quote = null; continue; }
    if (c === '"' || c === "'" || c === "`") quote = c;
    else if (c === "{") depth++;
    else if (c === "}") { depth--; if (depth === 0) return i + 1; }
  }
  return src.length;
}

/**
 * Opening tags whose name matches nameRe. Unlike /<input[^>]*>/, this survives
 * `onChange={(e) => …}` and other ">" characters inside attribute values.
 */
function parseOpenTags(text, nameRe) {
  const out = [];
  const re = /<([A-Za-z][\w.:-]*)/g;
  let m;
  while ((m = re.exec(text))) {
    if (!nameRe.test(m[1])) continue;
    let i = re.lastIndex, quote = null, end = -1;
    const limit = Math.min(text.length, i + 3000);
    for (; i < limit; i++) {
      const c = text[i];
      if (quote) { if (c === quote) quote = null; continue; }
      if (c === '"' || c === "'" || c === "`") quote = c;
      else if (c === "{") { i = skipBraces(text, i) - 1; }
      else if (c === ">") { end = i + 1; break; }
      else if (c === "<") break; // malformed / not actually a tag
    }
    if (end === -1) continue;
    out.push({ name: m[1], start: m.index, end, src: text.slice(m.index, end) });
    re.lastIndex = end;
  }
  return out;
}

/** Attributes of one opening tag: [{ name, kind: "bare"|"str"|"expr", value }]. */
function parseAttrs(src) {
  const attrs = [];
  let i = src.search(/[\s/>]/);
  if (i === -1) return attrs;
  while (i < src.length) {
    while (i < src.length && /[\s/]/.test(src[i])) i++;
    if (i >= src.length || src[i] === ">") break;
    if (src[i] === "{") { i = skipBraces(src, i); continue; } // {...spread}
    const nm = /^[^\s=/>{]+/.exec(src.slice(i));
    if (!nm) { i++; continue; }
    const name = nm[0];
    i += name.length;
    let j = i;
    while (j < src.length && /\s/.test(src[j])) j++;
    if (src[j] !== "=") { attrs.push({ name, kind: "bare", value: "" }); continue; }
    j++;
    while (j < src.length && /\s/.test(src[j])) j++;
    const c = src[j];
    if (c === '"' || c === "'") {
      const e = src.indexOf(c, j + 1);
      const stop = e === -1 ? src.length : e;
      attrs.push({ name, kind: "str", value: src.slice(j + 1, stop) });
      i = stop + 1;
    } else if (c === "{") {
      const e = skipBraces(src, j);
      attrs.push({ name, kind: "expr", value: src.slice(j + 1, e - 1).trim() });
      i = e;
    } else {
      const u = /^[^\s>]*/.exec(src.slice(j))[0];
      attrs.push({ name, kind: "str", value: u });
      i = j + u.length;
    }
  }
  return attrs;
}

const attrOf = (attrs, ...names) => attrs.find((a) => names.includes(a.name));

function isCheckbox(tag, attrs) {
  if (tag.name !== "input") return true; // component / custom element already matched by name
  const type = attrOf(attrs, "type");
  const role = attrOf(attrs, "role");
  return (type && /checkbox/i.test(type.value)) || (role && /checkbox|switch/i.test(role.value));
}
function isRadio(tag, attrs) {
  const type = attrOf(attrs, "type");
  return tag.name === "input" && type && /radio/i.test(type.value);
}

const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Does `ident` default to true somewhere in this file? (useState(true), $state(true), ref(true), let x = true, x: true …) */
function defaultsTrue(ident, text) {
  const last = escapeRe(ident.split(".").pop());
  const patterns = [
    `\\[\\s*${last}\\s*(?:,[^\\]]*)?\\]\\s*=\\s*(?:React\\.)?(?:useState|createSignal)\\s*(?:<[^>]*>)?\\(\\s*true\\s*\\)`,
    `(?:let|const|var)\\s+${last}\\s*(?::\\s*[\\w<>|\\s]+)?=\\s*(?:(?:\\$state|ref|signal|writable|shallowRef)\\s*(?:<[^>]*>)?\\(\\s*true\\s*\\)|true\\b)`,
    `[{,]\\s*${last}\\s*=\\s*true\\b`,
    `(?:^|[\\s{,])${last}\\s*:\\s*true\\b`,
  ];
  return patterns.some((p) => new RegExp(p, "m").test(text));
}

/** null (not checked / unknown) | { traced: boolean, via?: string } */
function checkedState(attrs, text) {
  const a = attrOf(attrs, "checked", "defaultChecked", "default-checked", ":checked", "v-model", "bind:checked", "[checked]", "[(ngModel)]", "isSelected", "defaultSelected");
  if (!a) return null;
  const literalNames = ["checked", "defaultChecked", "default-checked", "isSelected", "defaultSelected"];
  if (a.kind === "bare") return literalNames.includes(a.name) ? { traced: false } : null;
  const v = a.value.trim();
  if (/^false$/i.test(v)) return null;
  if (/^true$/i.test(v)) return { traced: false };
  if (a.kind === "str" && literalNames.includes(a.name) && (v === "" || /^checked$/i.test(v))) return { traced: false };
  const isBinding = a.kind === "expr" || !literalNames.includes(a.name);
  if (isBinding && /^[\w$]+(?:\.[\w$]+)*$/.test(v) && defaultsTrue(v, text)) return { traced: true, via: v };
  return null;
}

/** Visible-ish text that labels a control: its own naming attrs, a wrapping <label> before it, and what follows it. */
function labelContext(tag, attrs, text) {
  const own = attrs.filter((a) => /^(?:name|id|aria-label|label|title|value|data-testid)$/.test(a.name) || /^(?:v-model|bind:checked|checked|:checked)$/.test(a.name))
    .map((a) => a.value).join(" ");
  let after = text.slice(tag.end, tag.end + 160);
  const cut = after.search(NEXT_CONTROL);
  if (cut !== -1) after = after.slice(0, cut);
  let before = "";
  const back = text.slice(Math.max(0, tag.start - 200), tag.start);
  const open = back.lastIndexOf("<label");
  if (open !== -1 && back.indexOf("</label>", open) === -1 && back.slice(open).search(NEXT_CONTROL) === -1) before = back.slice(open);
  return (own + " " + before + " " + after).replace(/<[^>]*>/g, " ");
}

/** Length → px. Unitless numbers are px (JSX numeric style values); rem/em assume 16px. */
function px(value) {
  if (value == null) return null;
  const m = /^\s*["']?(\d*\.?\d+)\s*(px|rem|em|pt)?["']?\s*$/.exec(String(value));
  if (!m) return null;
  const n = parseFloat(m[1]);
  if (m[2] === "rem" || m[2] === "em") return n * 16;
  if (m[2] === "pt") return n * 4 / 3;
  return n;
}
const num = (v) => { const n = parseFloat(String(v).replace(/["']/g, "")); return Number.isFinite(n) ? n : null; };
const kebab = (s) => s.replace(/[A-Z]/g, (c) => "-" + c.toLowerCase());

function parseDecls(body) {
  const decl = new Map();
  for (const part of body.split(";")) {
    const i = part.indexOf(":");
    if (i === -1) continue;
    decl.set(part.slice(0, i).trim().toLowerCase(), part.slice(i + 1).replace(/!important/i, "").trim());
  }
  return decl;
}

/** Inline style (HTML string or JSX object) + utility classes of one element. */
function elementStyle(attrs) {
  let decl = new Map();
  const style = attrOf(attrs, "style");
  if (style) {
    if (style.kind === "str") decl = parseDecls(style.value);
    else {
      const re = /([A-Za-z-]+)\s*:\s*("[^"]*"|'[^']*'|`[^`]*`|-?\d*\.?\d+)/g;
      let m;
      while ((m = re.exec(style.value))) decl.set(kebab(m[1]), m[2].replace(/^["'`]|["'`]$/g, ""));
    }
  }
  const classes = [];
  let idClass = "";
  for (const a of attrs) {
    if (!/^(?:class|className|id|class:list)$/.test(a.name)) continue;
    const raw = a.kind === "expr" ? (a.value.match(/"[^"]*"|'[^']*'|`[^`]*`/g) || []).map((s) => s.slice(1, -1)).join(" ") : a.value;
    idClass += " " + raw;
    if (a.name !== "id") classes.push(...raw.split(/\s+/).filter(Boolean));
  }
  return { decl, classes, idClass };
}

/** Why this element is hard to see, or null. Variant-prefixed utilities (hover:, disabled:) are ignored. */
function obscured(decl, classes, fontMax, opacityMax) {
  const op = decl.has("opacity") ? num(decl.get("opacity")) : null;
  if (op !== null && op <= opacityMax) return `opacity ${op}`;
  const fs = px(decl.get("font-size"));
  if (fs !== null && fs <= fontMax) return `font-size ${fs}px`;
  if (/^transparent$/i.test(decl.get("color") || "")) return "color: transparent";
  for (const c of classes) {
    if (c.includes(":")) continue;
    let m;
    if ((m = /^opacity-(\d+)$/.exec(c)) && +m[1] <= opacityMax * 100) return c;
    if ((m = /^opacity-\[(\d*\.?\d+)\]$/.exec(c)) && +m[1] <= opacityMax) return c;
    if ((m = /^text-\[(\d*\.?\d+(?:px|rem|em))\]$/.exec(c)) && px(m[1]) <= fontMax) return c;
    if (c === "text-transparent" || c === "invisible" || c === "sr-only") return c;
  }
  return null;
}
function hiddenReason(decl, classes) {
  if (/^none$/i.test(decl.get("display") || "")) return "display: none";
  if (/^hidden$/i.test(decl.get("visibility") || "")) return "visibility: hidden";
  if (decl.has("opacity") && num(decl.get("opacity")) === 0) return "opacity: 0";
  const c = classes.find((k) => k === "invisible" || k === "opacity-0");
  return c || null;
}
function isHiddenControl(attrs) {
  const { decl, classes } = elementStyle(attrs);
  return Boolean(attrOf(attrs, "hidden") || hiddenReason(decl, classes));
}
function tinyBox(decl, classes) {
  const pad = px((decl.get("padding") || "").split(/\s+/)[0]);
  if (pad !== null && pad >= 8) return null;
  if (classes.some((c) => /^p[xytrbl]?-(?:[2-9]|\d{2,})$/.test(c))) return null;
  for (const prop of ["width", "height"]) {
    const v = px(decl.get(prop));
    if (v !== null && v <= 12) return `${prop} ${v}px`;
  }
  for (const c of classes) {
    if (c.includes(":")) continue;
    let m;
    if ((m = /^(?:w|h|size)-(\d+(?:\.5)?)$/.exec(c)) && +m[1] * 4 <= 12) return c;
    if ((m = /^(?:w|h|size)-\[(\d*\.?\d+(?:px|rem))\]$/.exec(c)) && px(m[1]) <= 12) return c;
  }
  return null;
}

/** CSS rule blocks { selector, decl, index } from a stylesheet, innermost first so SCSS nesting still yields direct declarations. */
function cssBlocks(css) {
  let work = css.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, " ")).replace(/(^|[\s;{}])\/\/[^\n]*/g, (m, p) => p + " ".repeat(m.length - p.length));
  const blocks = [];
  for (let pass = 0; pass < 6; pass++) {
    // The lookbehind lets a match start only where a selector can start. Without it, every position in a
    // long run with no "{" gets retried, which is quadratic: an 80 KB stylesheet took 3 seconds.
    const re = /(?<=^|[{};])([^{};]+)\{([^{}]*)\}/g;
    let m, found = false, last = 0;
    const next = [];
    while ((m = re.exec(work))) {
      found = true;
      const selector = m[1].trim();
      const lead = m[1].length - m[1].trimStart().length;
      if (selector && !selector.startsWith("@")) blocks.push({ selector, decl: parseDecls(m[2]), index: m.index + lead });
      next.push(work.slice(last, m.index), m[0].replace(/[^\n]/g, " "));
      last = m.index + m[0].length;
    }
    if (!found) break;
    work = next.join("") + work.slice(last);
  }
  return blocks;
}

function styleSources(ext, text) {
  if (CSS_FILES.includes(ext)) return [{ css: text, offset: 0 }];
  if (!STYLE_BLOCK_FILES.includes(ext)) return [];
  const out = [];
  const re = /<style\b[^>]*>([\s\S]*?)<\/style>/gi;
  let m;
  while ((m = re.exec(text))) out.push({ css: m[1], offset: m.index + m[0].indexOf(m[1]) });
  return out;
}

// ---------------------------------------------------------------------------
// Rules
// kinds: line (regex per line) · prox (regex A with regex B within window chars)
//        control (checkbox/radio-like tags, with label context and default tracing)
//        visual (css(selector, decl) over CSS blocks and/or element(el) over inline-styled elements)
//        file (whole-file predicate) · project (across all scanned files)
// A predicate may return true, or { note, confidence, severity } to adjust the finding.
// ---------------------------------------------------------------------------

const SHAME_OBJECT = "(?:sav(?:e|ing|ings)\\b|money|deals?\\b|discounts?\\b|free (?:stuff|shipping|gifts?)|full price|more (?:sales|traffic|customers|leads|subscribers)|(?:to )?(?:grow|succeed|be (?:healthy|safe|secure|smart))\\b|(?:my|our) (?:\\w+ ){0,2}(?:security|health|safety|success|future|privacy|family))";
const SELF_HARM = "(?:risk\\b|take (?:the|my) (?:risk|chances?)\\b|pay (?:more|extra|full)\\b|lose\\b|miss out\\b|waste\\b|overpay\\b|struggle\\b|stay (?:broke|unprotected|uninsured|behind|unhealthy)\\b)";

const RULES = [
  // ---- Copy: shaming, trick wording, fabricated context ----
  {
    id: "confirmshaming-copy", kind: "line", types: COPY,
    re: new RegExp(
      `\\bno,? thanks?,?\\s+i\\b[^<\\n"]{0,40}\\b(?:hate|don't|do not|would rather|'d rather|prefer)\\b[^<\\n"]{0,40}${SHAME_OBJECT}` +
      `|\\bi\\s+(?:hate|don't\\s+like)\\s+(?:sav(?:ing|ings)|money|deals|discounts|free)\\b` +
      `|\\bi'?d rather pay full price\\b|\\bi prefer paying full price\\b` +
      `|\\bi don't (?:want|need) (?:deals|discounts|to save|more (?:sales|traffic|customers))\\b` +
      `|\\bi don't care about (?:my|our)\\b` +
      // a decline that has the user announce a harm: "No, I'd rather risk my trip", "No thanks, I'll pay more"
      `|\\bno,?(?:\\s+thanks?,?)?\\s+(?:i'?d rather|i would rather|i'll|i will|i prefer to)\\s+(?:just\\s+)?${SELF_HARM}` +
      `|\\bno,?(?:\\s+thanks?,?)?\\s+i\\s+(?:hate|don't like)\\s+(?:growing|protecting|improving)\\b` +
      `|[>"'\`]\\s*i'll (?:risk it|take (?:the|my) (?:risk|chances?))\\b`, "i"),
    severity: "high", confidence: "certain", taxonomy: "interference/confirmshaming",
    message: "Decline option worded to shame the user",
    fix: "Replace with a neutral decline (\"No thanks\"); move the value proposition into the offer copy (references/copy.md).",
  },
  {
    id: "double-negative-optout", kind: "line", types: COPY,
    re: /\b(?:don't|do not)\s+uncheck\b|\buncheck\b[^.<\n]{0,80}\bif you (?:don't|do not|would not)\b|\bopt out of not\b|\bif you (?:don't|do not) wish\b[^.<\n]{0,60}\b(?:leave|keep)\b[^.<\n]{0,30}\b(?:checked|ticked)\b/i,
    severity: "high", confidence: "certain", taxonomy: "interference/trick-wording",
    message: "Double negative / inverted opt-out wording",
    fix: "Restate affirmatively: label describes what happens when checked, default unchecked (references/copy.md).",
  },
  {
    id: "cancel-flow-guilt", kind: "line", types: COPY,
    re: /\bbefore you go\b[^<\n]{0,40}(?:!|😢|deal|discount|offer)|\bwe'll miss you\b|\bare you sure you want to (?:lose|give up|abandon|throw away)\b|\bdon't leave\b/i,
    severity: "low", confidence: "signal", taxonomy: "obstruction/hard-to-cancel",
    message: "Guilt-inflected copy in an exit/cancel path",
    fix: "State factual consequences only (access end date, data retention); a factual \"before you cancel, alternatives:\" header is fine — pathos and pleading are not (references/copy.md).",
  },
  {
    id: "urgency-copy-cluster", kind: "file", types: COPY,
    test(text) {
      const m = text.match(/hurry|act now|don't miss out|last chance|expires soon|limited time|while (?:stocks|supplies) last|selling fast/gi);
      if (m && m.length >= 3) return { index: text.search(/hurry|act now|don't miss out|last chance|expires soon|limited time/i), note: `${m.length} urgency phrases in one file` };
      return null;
    },
    severity: "low", confidence: "signal", taxonomy: "social/fake-urgency",
    message: "Cluster of unsubstantiated urgency phrases",
    fix: "Substantiate each claim with a real deadline or remove it; one honest deadline beats five vague ones.",
  },
  {
    id: "fake-activity-hardcoded", kind: "line", types: COPY,
    re: /\b\d{1,4}\s+(?:people|users|shoppers|others|customers)\s+(?:are\s+)?(?:viewing|looking at|watching|buying)\b/i,
    severity: "high", confidence: "likely", taxonomy: "social/fake-social-proof",
    message: "Activity count is a literal number in source (not data-bound)",
    fix: "Bind to real telemetry or remove. Fabricated activity is FTC/UCPD territory (references/legal.md).",
  },
  {
    id: "hardcoded-stock-scarcity", kind: "line", types: COPY,
    re: /\bonly\s+\d{1,3}\s+left\b/i,
    severity: "medium", confidence: "signal", taxonomy: "social/fake-scarcity",
    message: "Stock scarcity claim is a literal number in source (may be a placeholder — verify)",
    fix: "Bind to live inventory; render only when genuinely low.",
  },
  {
    id: "random-social-proof", kind: "prox", types: SCRIPT,
    a: /Math\.random\s*\(/,
    b: /\b(?:people|shoppers|customers|users|others)\s+(?:are\s+)?(?:viewing|watching|looking at|buying)|\b(?:viewers?|viewing|watching|visitors?|sold|purchase[ds]?|bought|stock|inventory|items?|left)_?(?:count|left|now|today)\b|\b(?:people|users)_?(?:viewing|watching|online)\b|\bonly\b[^\n]{0,20}\bleft\b|\bleft in stock\b|\bin (?:their|the|your) cart\b|\bjust (?:bought|purchased)\b|\brecent_?(?:purchases|sales|buyers)\b/i,
    window: 200,
    severity: "critical", confidence: "likely", taxonomy: "social/fake-social-proof",
    message: "Random number next to a viewer / stock / purchase counter — confirm it feeds the displayed value",
    fix: "If it does: delete. Replace with real data or nothing — fabricated numbers are directly unlawful (references/legal.md).",
  },
  {
    id: "date-now-deadline", kind: "prox", types: SCRIPT,
    a: /(?:Date\.now\s*\(\s*\)|new Date\s*\(\s*\)\.getTime\s*\(\s*\))\s*\+\s*[\w(]/,
    // promotional vocabulary only — session/token/cache expiry must not match
    b: /(?:^|[^A-Za-z])(?:[Oo]ffer|[Ss]ale|[Dd]eal|[Pp]romo(?:tion)?|[Dd]iscount|[Cc]ountdown|[Hh]urry|[Uu]rgency|[Ff]lash[-_ ]?[Ss]ale)s?(?![a-z])|[a-z](?:Offer|Sale|Deal|Promo|Discount|Countdown)s?(?![a-z])|\b(?:OFFER|SALE|DEAL|PROMO)\b/,
    window: 200,
    severity: "high", confidence: "likely", taxonomy: "social/fake-urgency",
    message: "Promotional deadline computed from the current time — if this runs per visit, the timer resets for every visitor",
    fix: "Use a fixed server-side timestamp for a real deadline, or remove the timer.",
  },
  {
    id: "countdown-restarts", kind: "prox", types: SCRIPT,
    // `s > 0 ? s - 1 : 600`, or `if (s <= 0) setSecs(600)` / `s = 600`. A reset to 0 is an honest stop.
    a: /(?:>=?|!==?)\s*[01]\s*\?\s*[\w$.]+\s*-\s*1\s*:\s*(?:[1-9]\d+|[1-9]\d*\s*\*\s*\d+|[A-Z][A-Z0-9_]{2,})\b|(?:<=?|===?)\s*[01]\s*\)\s*\{?\s*(?:return\s+)?(?:set[A-Z]\w*\(\s*|[\w$.]+\s*=\s*)(?:[1-9]\d+|[1-9]\d*\s*\*\s*\d+)\b/,
    // purchase vocabulary only — a workout, quiz, or resend-code timer must not match
    b: /\b(?:cart|basket|checkout|offer|sale|deal|promo(?:tion)?|discount|coupon|reserved)s?\b/i,
    window: 300,
    severity: "high", confidence: "likely", taxonomy: "social/fake-urgency",
    message: "Purchase countdown starts again when it reaches zero, so nothing really expires",
    fix: "Let the timer end and make the stated consequence happen, bound to a server-side deadline, or remove the timer.",
  },
  {
    id: "countdown-component", kind: "line", types: SCRIPT, oncePerFile: true,
    re: /countdown|flash[-_ ]?sale|urgency[-_ ]?timer|offer[-_ ]?timer/i,
    severity: "medium", confidence: "signal", taxonomy: "social/fake-urgency",
    message: "Countdown/urgency component — verify the deadline is real",
    fix: "Confirm a server-side fact backs the deadline; if none exists, replace with a standing offer.",
  },

  // ---- Preselection & forms ----
  {
    id: "prechecked-marketing", kind: "control", types: MARKUP,
    predicate(c) {
      if (!c.checkbox || !c.checked) return null;
      if (!MARKETING_TOPIC.test(c.label) || ADDON_TOPIC.test(c.label)) return null;
      if (isHiddenControl(c.attrs)) return null; // reported once, by prechecked-consent-hidden
      if (TRANSACTIONAL.test(c.label) && !MARKETING_STRONG.test(c.label)) return null;
      return c.checked.traced ? { confidence: "likely", note: `default traced: \`${c.checked.via}\` starts true` } : true;
    },
    severity: "high", confidence: "certain", taxonomy: "interference/preselection",
    message: "Pre-checked marketing/communications consent",
    fix: "Default unchecked. Pre-ticked consent is invalid under GDPR (Planet49) and CPRA (references/consent.md).",
  },
  {
    id: "prechecked-paid-addon", kind: "control", types: MARKUP,
    predicate(c) {
      if (!c.checkbox || !c.checked || !ADDON_TOPIC.test(c.label)) return null;
      if (!PRICE_SIGNAL.test(c.label)) return { confidence: "signal", note: "no price found near the control — confirm this add-on is charged" };
      return c.checked.traced ? { confidence: "likely", note: `default traced: \`${c.checked.via}\` starts true` } : true;
    },
    severity: "critical", confidence: "likely", taxonomy: "sneaking/sneak-into-basket",
    message: "Pre-checked paid add-on (sneak into basket)",
    fix: "Unchecked opt-in with price on the label: \"Add 2-year protection — $29\" (references/commerce.md).",
  },
  {
    id: "prechecked-consent-hidden", kind: "control", types: MARKUP,
    predicate(c) {
      if (!c.checkbox || !c.checked || c.checked.traced || !CONSENTISH.test(c.label)) return null;
      return isHiddenControl(c.attrs) ? true : null;
    },
    severity: "critical", confidence: "certain", taxonomy: "interference/preselection",
    message: "Hidden pre-checked consent input",
    fix: "Make the control visible and default-unchecked; a hidden pre-checked input is concealed consent.",
  },
  {
    id: "preselected-premium-plan", kind: "control", types: MARKUP,
    predicate(c) {
      return c.radio && c.checked && /annual|yearly|premium|\bpro\b|\bplus\b/i.test(c.label) && /plan|tier|billing|pricing/i.test(c.label) ? true : null;
    },
    severity: "low", confidence: "signal", taxonomy: "interference/preselection",
    message: "Premium tier preselected — legitimate only with honest recommendation and clear disclosure",
    fix: "If the default is a genuine recommendation, label it as such and keep switching one click; otherwise default to the cheaper fit.",
  },

  // ---- Consent surfaces ----
  {
    id: "cookie-banner-asymmetry", kind: "file", types: MARKUP,
    test(text) {
      if (!/cookie|consent|gdpr/i.test(text)) return null;
      const accRe = /accept all|allow all|agree to all|accept cookies/gi;
      const control = /<(?:button|a|input)\b|<\w*Button\b|role=["']button/i;
      let m, acc = -1;
      while ((m = accRe.exec(text))) {
        if (control.test(text.slice(Math.max(0, m.index - 200), m.index))) { acc = m.index; break; }
      }
      if (acc === -1) return null;
      const rejRe = /\b(?:reject|decline|refuse|deny)(?: all| optional| non-essential| cookies)?\b|only (?:necessary|essential)|(?:necessary|essential)(?: cookies)? only|continue without accepting|no,? thanks/gi;
      let nearest = null;
      while ((m = rejRe.exec(text))) if (nearest === null || Math.abs(m.index - acc) < Math.abs(nearest - acc)) nearest = m.index;
      if (nearest === null) return { index: acc, note: "\"Accept all\" present with no reject control in this file" };
      const between = text.slice(Math.min(acc, nearest), Math.max(acc, nearest));
      const otherLayer = /\bhidden\b|display:\s*none|<dialog\b|role=["']dialog|(?:id|class(?:Name)?)=["'][^"']*(?:settings|preferences|customi[sz]e|manage|options|layer-?2|second)/i.test(between);
      if (otherLayer || between.length > 600) {
        return { index: acc, confidence: "signal", note: "a reject control exists but appears to sit in a different layer than \"Accept all\" — verify both are on the first layer" };
      }
      return null;
    },
    severity: "high", confidence: "likely", taxonomy: "forced-action/privacy-zuckering",
    message: "Consent banner offers Accept-all with no equivalent first-layer reject",
    fix: "Add \"Reject all\" as a peer button — same layer, same element class, same size (references/consent.md).",
  },

  // ---- Visual interference (CSS blocks, inline styles, utility classes) ----
  {
    id: "hidden-fee-element", kind: "visual", types: [...MARKUP, ...CSS_FILES],
    css(sel, decl) {
      if (!FEE_SEL.test(sel) || STATE_SEL.test(sel)) return null;
      const fs = px(decl.get("font-size"));
      return hiddenReason(decl, []) || (fs !== null && fs <= 6 ? `font-size ${fs}px` : null);
    },
    element(el) {
      if (!FEE_SEL.test(el.idClass)) return null;
      const fs = px(el.decl.get("font-size"));
      return hiddenReason(el.decl, el.classes) || (fs !== null && fs <= 6 ? `font-size ${fs}px` : null);
    },
    severity: "critical", confidence: "likely", taxonomy: "sneaking/hidden-costs",
    message: "Fee/charge element styled invisible or illegible",
    fix: "Show all mandatory charges on the first pricing surface (references/commerce.md). If the element is dead code, delete it.",
  },
  {
    id: "tiny-legal-text", kind: "visual", types: [...MARKUP, ...CSS_FILES],
    css(sel, decl) {
      const fs = px(decl.get("font-size"));
      return LEGAL_SEL.test(sel) && fs !== null && fs <= 8 ? `font-size ${fs}px` : null;
    },
    element(el) {
      if (!LEGAL_SEL.test(el.idClass)) return null;
      const r = obscured(el.decl, el.classes, 8, -1);
      return r && /font-size|text-\[/.test(r) ? r : null;
    },
    severity: "medium", confidence: "likely", taxonomy: "interference/visual-interference",
    message: "Legal/renewal terms in sub-legible type (≤8px)",
    fix: "Material terms in body-adjacent size at the point of decision (\"clear and conspicuous\" — references/legal.md).",
  },
  {
    id: "invisible-decline", kind: "visual", types: [...MARKUP, ...CSS_FILES],
    css(sel, decl) {
      return DECLINE_SEL.test(sel) && !STATE_SEL.test(sel) ? obscured(decl, [], 10, 0.5) : null;
    },
    element(el) {
      return DECLINE_TEXT.test(el.inner) ? obscured(el.decl, el.classes, 10, 0.5) : null;
    },
    severity: "high", confidence: "likely", taxonomy: "interference/visual-interference",
    message: "Decline/close option styled to be hard to see",
    fix: "Competing choices get equal visual class; emphasis on the preferred action is fine, illegibility of the alternative is not.",
  },
  {
    id: "tiny-close-target", kind: "visual", types: [...MARKUP, ...CSS_FILES],
    css(sel, decl) {
      return CLOSE_SEL.test(sel) && !/svg|icon|::?(?:before|after)/i.test(sel) ? tinyBox(decl, []) : null;
    },
    element(el) {
      const aria = attrOf(el.attrs, "aria-label");
      const isClose = CLOSE_SEL.test(el.idClass) || (aria && /close|dismiss/i.test(aria.value));
      return isClose && /^(?:button|a|span|div|Button)$/.test(el.tag.name) ? tinyBox(el.decl, el.classes) : null;
    },
    severity: "medium", confidence: "likely", taxonomy: "interference/visual-interference",
    message: "Close/dismiss target ≤12px with no padding — effectively inoperable, especially on touch",
    fix: "Minimum ~44px touch target for dismiss controls.",
  },
  {
    id: "unsubscribe-obscured", kind: "visual", types: [...MARKUP, ...CSS_FILES],
    css(sel, decl) {
      return UNSUB_SEL.test(sel) && !STATE_SEL.test(sel) ? obscured(decl, [], 8, 0.4) : null;
    },
    element(el) {
      return UNSUB_TEXT.test(el.inner) ? obscured(el.decl, el.classes, 8, 0.4) : null;
    },
    severity: "high", confidence: "likely", taxonomy: "obstruction/hard-to-cancel",
    message: "Unsubscribe link visually suppressed",
    fix: "Unsubscribe in legible type, one click, no login wall (CAN-SPAM / ePrivacy baseline — references/legal.md).",
  },
  {
    id: "pointer-events-none-decline", kind: "visual", types: [...MARKUP, ...CSS_FILES],
    css(sel, decl) {
      return DECLINE_SEL.test(sel) && !STATE_SEL.test(sel) && /^none$/i.test(decl.get("pointer-events") || "") ? "pointer-events: none" : null;
    },
    element(el) {
      if (!DECLINE_TEXT.test(el.inner) || attrOf(el.attrs, "disabled", "aria-disabled")) return null;
      if (/^none$/i.test(el.decl.get("pointer-events") || "")) return "pointer-events: none";
      return el.classes.includes("pointer-events-none") ? "pointer-events-none" : null;
    },
    severity: "high", confidence: "certain", taxonomy: "interference/visual-interference",
    message: "Decline control rendered inoperable via pointer-events: none",
    fix: "Remove. A visible control that cannot be clicked is sabotage, not design.",
  },
  {
    id: "disguised-ad-iframe", kind: "prox", types: MARKUP,
    a: /<iframe\b[^>]*src\s*=\s*["'][^"']*(?:doubleclick|adservice|adsystem|googlesyndication)/i,
    b: /\b(?:ad|advertisement|sponsored|promoted)\b/i, window: 250, invert: true,
    severity: "medium", confidence: "signal", taxonomy: "interference/disguised-ads",
    message: "Ad iframe with no visible ad label nearby",
    fix: "Persistent visible \"Ad\"/\"Sponsored\" label per FTC native-advertising guidance.",
  },

  // ---- Obstruction & forced action ----
  {
    id: "beforeunload-guilt", kind: "prox", types: SCRIPT,
    a: /(?:onbeforeunload|['"]beforeunload['"])/,
    // marketing vocabulary only — an unsaved-changes guard must not match
    b: /\b(?:discount|coupon|offer|deal)\b|% off|before you go|don't (?:go|leave|miss)|miss out|wait!/i, window: 300,
    severity: "medium", confidence: "likely", taxonomy: "forced-action/nagging",
    message: "Exit blocked/interrupted with marketing copy via beforeunload",
    fix: "Reserve beforeunload for unsaved user work. Marketing does not get to hold the tab hostage.",
  },
  {
    id: "exit-intent-modal", kind: "line", types: SCRIPT, oncePerFile: true,
    // document-level mouse exit or an explicit exit-intent name — not component hover handlers
    re: /exit[-_ ]?intent|(?:document|window|body|documentElement)\b[^\n]{0,60}mouse(?:leave|out)|mouse(?:leave|out)[^\n]{0,160}clientY\s*<=?\s*\d/i,
    severity: "low", confidence: "signal", taxonomy: "forced-action/nagging",
    message: "Exit-intent triggered interruption",
    fix: "If kept: once per visitor, one-click dismiss that persists.",
  },
  {
    id: "interval-modal", kind: "line", types: SCRIPT,
    re: /setInterval\s*\([^\n]{0,80}?(?:show|open)\w*(?:Modal|Popup|Upsell|Prompt|Banner)/i,
    severity: "medium", confidence: "likely", taxonomy: "forced-action/nagging",
    message: "Recurring interruption on a timer",
    fix: "A dismissal is an answer; re-ask on a meaningful state change, not a timer.",
  },
  {
    id: "history-trap", kind: "prox", types: SCRIPT,
    a: /addEventListener\s*\(\s*['"]popstate['"]/, b: /pushState/, window: 250,
    severity: "medium", confidence: "signal", taxonomy: "obstruction/hard-to-cancel",
    message: "Back-button interception (popstate → pushState)",
    fix: "Legitimate only for in-app navigation state; never to trap the user on the page.",
  },
  {
    id: "forced-account-checkout", kind: "file", types: MARKUP,
    test(text, path) {
      if (!/checkout/i.test(path) && !/checkout/i.test(text)) return null;
      if (!/create (?:an )?account|sign ?up to (?:continue|order|buy)/i.test(text)) return null;
      if (/guest/i.test(text)) return null;
      return { index: text.search(/create (?:an )?account|sign ?up/i), note: "checkout requires account; no guest path found in this file" };
    },
    severity: "medium", confidence: "signal", taxonomy: "obstruction/forced-registration",
    message: "Checkout appears to require account creation with no guest option",
    fix: "Offer guest checkout; convert to accounts post-purchase (references/commerce.md).",
  },
  {
    id: "missing-cancel-path", kind: "project",
    test(files) {
      if (files.length < 4) return null;
      // paid-subscription vocabulary only — `store.subscribe(` and newsletter forms must not match
      const subRe = /auto[- ]?renew|(?:start (?:your )?)?free trial|billed (?:monthly|annually|yearly)|recurring (?:billing|payment|charge)|subscription (?:plan|price|fee)|renews (?:on|at|every|monthly|annually|automatically)/i;
      // an actual way out — a modal "Cancel" button or a "cancel anytime" promise is not one
      const cancelRe = /cancel[-_ ]?(?:subscription|plan|membership|my|your|renewal|trial)|(?:subscription|membership|plan)s?[-_/. ]cancel|\/cancel\b|manage (?:subscription|billing|plan)|(?:billing|customer)[-_ ]?portal|end (?:subscription|membership)|turn off auto[- ]?renew/i;
      const sub = files.find((f) => COPY.includes(f.ext) && subRe.test(f.text));
      if (!sub) return null;
      if (files.some((f) => cancelRe.test(f.text) || cancelRe.test(f.path))) return null;
      const index = sub.text.search(subRe);
      return { file: sub.path, index, note: "paid subscription/trial copy present; no cancellation path found anywhere in the scanned tree" };
    },
    severity: "high", confidence: "signal", taxonomy: "obstruction/hard-to-cancel",
    message: "Subscription flows exist but no cancellation path was found",
    fix: "Cancellation as easy as signup, same channel (references/commerce.md; §312k BGB / ROSCA in scope markets).",
  },
];

// ---------------------------------------------------------------------------
// Engine
// ---------------------------------------------------------------------------

function collectFiles(target, opts, out = [], top = true) {
  let st;
  try { st = statSync(target); } catch { return out; }
  const name = basename(target);
  if (st.isFile()) {
    if (!ALL.includes(extname(target).slice(1).toLowerCase())) return out;
    if (SKIP_FILES.test(name) || st.size > MAX_BYTES) return out;
    if (!top && !opts.includeTests && TEST_FILE.test(name)) return out;
    out.push(target);
    return out;
  }
  if (!st.isDirectory()) return out;
  for (const child of readdirSync(target).sort()) {
    if (SKIP_DIRS.has(child) || child.startsWith(".")) continue;
    if (!opts.includeTests && TEST_DIRS.has(child)) continue;
    collectFiles(join(target, child), opts, out, false);
  }
  return out;
}

function suppressed(lines, lineNo, ruleId) {
  const hit = (l) => {
    const m = l && l.match(/luminous-disable(?:-next-line|-line)?\s+([\w,\- ]+)/);
    return m && m[1].split(/[\s,]+/).some((id) => id === ruleId || id === "all");
  };
  if (hit(lines[lineNo - 1]) || hit(lines[lineNo - 2])) return true;
  for (const l of lines.slice(0, 10)) {
    const m = l.match(/luminous-disable-file\s+([\w,\- ]+)/);
    if (m && m[1].split(/[\s,]+/).some((id) => id === ruleId || id === "all")) return true;
  }
  return false;
}

function scanFile(file, findings) {
  const { path, text, ext } = file;
  const lines = text.split("\n");
  const excerptAt = (ln) => (lines[ln - 1] || "").trim().slice(0, 160);

  const push = (rule, line, excerpt, res) => {
    if (suppressed(lines, line, rule.id)) return;
    if (rule.oncePerFile ? findings.some((f) => f.rule === rule.id && f.file === path)
      : findings.some((f) => f.rule === rule.id && f.file === path && f.line === line)) return;
    const o = res && typeof res === "object" ? res : {};
    findings.push({
      rule: rule.id, taxonomy: rule.taxonomy,
      severity: o.severity || rule.severity, confidence: o.confidence || rule.confidence,
      file: path, line, excerpt, message: rule.message, fix: rule.fix,
      ...(o.note ? { note: o.note } : {}),
    });
  };

  let controls = null, elements = null, blocks = null;
  const getControls = () => controls || (controls = parseOpenTags(text, CHECKBOX_TAG).map((tag) => {
    const attrs = parseAttrs(tag.src);
    return { tag, attrs, checkbox: isCheckbox(tag, attrs), radio: isRadio(tag, attrs), checked: checkedState(attrs, text), label: labelContext(tag, attrs, text) };
  }));
  const getElements = () => elements || (elements = parseOpenTags(text, ELEMENT_TAG).map((tag) => {
    const attrs = parseAttrs(tag.src);
    const inner = text.slice(tag.end, tag.end + 140).replace(/<[^>]*>/g, " ").slice(0, 80);
    return { tag, attrs, inner, ...elementStyle(attrs) };
  }).filter((el) => el.decl.size || el.classes.length));
  const getBlocks = () => blocks || (blocks = styleSources(ext, text).flatMap((s) => cssBlocks(s.css).map((b) => ({ ...b, index: b.index + s.offset }))));

  for (const rule of RULES) {
    if (rule.kind === "project" || !rule.types.includes(ext)) continue;

    if (rule.kind === "line") {
      for (let i = 0; i < lines.length; i++) {
        if (rule.re.test(lines[i])) push(rule, i + 1, lines[i].trim().slice(0, 160));
      }
    } else if (rule.kind === "prox") {
      const a = new RegExp(rule.a.source, rule.a.flags.replace("g", "") + "g");
      let m;
      while ((m = a.exec(text))) {
        const lo = Math.max(0, m.index - rule.window);
        const hi = Math.min(text.length, m.index + m[0].length + rule.window);
        const hit = rule.b.test(text.slice(lo, hi));
        if (rule.invert ? !hit : hit) { const ln = lineOf(text, m.index); push(rule, ln, excerptAt(ln)); }
      }
    } else if (rule.kind === "control") {
      if (ext === "json") continue;
      for (const c of getControls()) {
        const res = rule.predicate(c);
        if (res) push(rule, lineOf(text, c.tag.start), c.tag.src.replace(/\s+/g, " ").slice(0, 160), res);
      }
    } else if (rule.kind === "visual") {
      if (rule.css) for (const b of getBlocks()) {
        const why = rule.css(b.selector, b.decl);
        if (why) push(rule, lineOf(text, b.index), `${b.selector.replace(/\s+/g, " ").slice(0, 80)} { ${why} }`);
      }
      if (rule.element && MARKUP.includes(ext)) for (const el of getElements()) {
        const why = rule.element(el);
        if (why) push(rule, lineOf(text, el.tag.start), el.tag.src.replace(/\s+/g, " ").slice(0, 160), { note: why });
      }
    } else if (rule.kind === "file") {
      const res = rule.test(text, path);
      if (res) { const ln = res.index >= 0 ? lineOf(text, res.index) : 1; push(rule, ln, res.note || excerptAt(ln), { confidence: res.confidence }); }
    }
  }
}

/** Scan targets → { files, findings, missing }. Pure: no printing, no exit. */
function scan(targets, opts = {}) {
  const missing = targets.filter((t) => !existsSync(t));
  const paths = [];
  for (const t of targets) if (existsSync(t)) collectFiles(t, opts, paths);
  const loaded = [...new Set(paths)].map((path) => ({ path, ext: extname(path).slice(1).toLowerCase(), text: normalize(readFileSync(path, "utf8")) }));

  const findings = [];
  for (const f of loaded) scanFile(f, findings);
  for (const rule of RULES.filter((r) => r.kind === "project")) {
    const res = rule.test(loaded);
    if (!res) continue;
    const src = loaded.find((f) => f.path === res.file);
    const line = src && res.index >= 0 ? lineOf(src.text, res.index) : 1;
    if (src && suppressed(src.text.split("\n"), line, rule.id)) continue;
    findings.push({ rule: rule.id, taxonomy: rule.taxonomy, severity: rule.severity, confidence: rule.confidence, file: res.file, line, excerpt: res.note, message: rule.message, fix: rule.fix });
  }
  findings.sort((a, b) => SEV_RANK[b.severity] - SEV_RANK[a.severity] || a.file.localeCompare(b.file) || a.line - b.line || a.rule.localeCompare(b.rule));
  return { files: loaded.length, findings, missing };
}

/** Stable across line shifts: rule + relative path + whitespace-collapsed excerpt. */
function fingerprint(f, cwd) {
  return createHash("sha1").update([f.rule, relative(cwd, f.file).split("\\").join("/"), f.excerpt.replace(/\s+/g, " ")].join("\u0000")).digest("hex").slice(0, 16);
}

// ---------------------------------------------------------------------------
// Self-test
// ---------------------------------------------------------------------------

function selfTest() {
  const here = dirname(fileURLToPath(import.meta.url));
  const dir = join(here, "fixtures");
  const manifest = JSON.parse(readFileSync(join(dir, "expected.json"), "utf8"));
  let failed = 0;
  const check = (name, ok, detail) => {
    if (!ok) failed++;
    console.log(`${ok ? "  ok  " : "  FAIL"}  ${name}${ok ? "" : `\n          ${detail}`}`);
  };
  console.log(`luminous detect ${VERSION} — self-test (${RULES.length} rules)\n`);
  for (const [rel, expected] of Object.entries(manifest.cases)) {
    const got = scan([join(dir, rel)], { includeTests: true }).findings.map((f) => `${f.rule}:${f.confidence}`).sort();
    const want = [...expected].sort();
    check(rel, JSON.stringify(got) === JSON.stringify(want), `expected ${JSON.stringify(want)}\n          got      ${JSON.stringify(got)}`);
  }
  const covered = new Set(Object.values(manifest.cases).flat().map((s) => s.split(":")[0]));
  const uncovered = RULES.map((r) => r.id).filter((id) => !covered.has(id));
  check("every rule has a positive fixture", uncovered.length === 0, `no fixture for: ${uncovered.join(", ")}`);

  // A quadratic scan of this stylesheet takes minutes; a linear one takes milliseconds.
  const big = "@layer base {\n" + ".card-title { color: red; padding: 4px }\n".repeat(8000) + "}\n.fee { display: none }\n";
  const began = Date.now();
  const found = cssBlocks(big).length;
  const took = Date.now() - began;
  check("css: a 300 KB stylesheet parses in under 2 s", found === 8001 && took < 2000, `${found} blocks in ${took} ms`);

  const self = fileURLToPath(import.meta.url);
  const run = (...a) => spawnSync(process.execPath, [self, ...a], { encoding: "utf8" });
  const flagged = join(dir, "flag", "copy.html");
  check("cli: --fail-on high exits 1", run(flagged, "--fail-on", "high").status === 1, "");
  check("cli: --fail-on=high exits 1", run(flagged, "--fail-on=high").status === 1, "");
  check("cli: invalid severity exits 2", run(flagged, "--fail-on", "hgih").status === 2, "");
  check("cli: unknown flag exits 2", run(flagged, "--nope").status === 2, "");
  check("cli: signal-only file never fails", run(join(dir, "flag", "Countdown.tsx"), "--fail-on", "low").status === 0, "");
  check("cli: missing target is skipped, not a crash", run(flagged, join(dir, "does-not-exist.tsx"), "--json").status === 0, "");
  check("cli: clean file exits 0", run(join(dir, "pass", "auth.ts"), "--fail-on", "low").status === 0, "");
  const missingOnly = join(dir, "does-not-exist.tsx"), unsupported = join(dir, "empty");
  check("cli: only missing targets exits 3", run(missingOnly).status === 3, "");
  check("cli: no supported files exits 3, even with --json", run(unsupported, "--json").status === 3, "");
  check("cli: empty scan exits 3 in gate mode", run(unsupported, "--fail-on", "high").status === 3, "");
  check("cli: --allow-empty restores exit 0", run(missingOnly, "--allow-empty").status === 0, "");
  check("cli: empty-scan message names the cause",
    run(missingOnly).stderr.includes("none of the given targets exists") &&
    run(unsupported).stderr.includes("no supported files"), "");

  console.log(`\n${failed === 0 ? "✓ all checks passed" : `✗ ${failed} check(s) failed`}`);
  process.exit(failed === 0 ? 0 : 1);
}

// ---------------------------------------------------------------------------
// CLI
// ---------------------------------------------------------------------------

const USAGE = `usage: node detect.mjs <file-or-dir> [more targets...] [--json] [--fail-on low|medium|high|critical]
                       [--baseline <file>] [--write-baseline <file>] [--include-tests] [--allow-empty]
       node detect.mjs --self-test`;

function usageError(msg) {
  console.error(`luminous detect: ${msg}\n${USAGE}`);
  process.exit(2);
}

function parseArgs(argv) {
  const opts = { targets: [], json: false, failOn: null, baseline: null, writeBaseline: null, includeTests: false, allowEmpty: false, selfTest: false };
  const valued = { "--fail-on": "failOn", "--baseline": "baseline", "--write-baseline": "writeBaseline" };
  for (let i = 0; i < argv.length; i++) {
    let arg = argv[i], value;
    if (arg.startsWith("--") && arg.includes("=")) { value = arg.slice(arg.indexOf("=") + 1); arg = arg.slice(0, arg.indexOf("=")); }
    if (arg === "--help" || arg === "-h") { console.log(USAGE); process.exit(0); }
    else if (arg === "--json") opts.json = true;
    else if (arg === "--include-tests") opts.includeTests = true;
    else if (arg === "--allow-empty") opts.allowEmpty = true;
    else if (arg === "--self-test") opts.selfTest = true;
    else if (arg in valued) {
      if (value === undefined) value = argv[++i];
      if (!value || value.startsWith("--")) usageError(`${arg} needs a value`);
      opts[valued[arg]] = value;
    }
    else if (arg.startsWith("-")) usageError(`unknown option ${argv[i]}`);
    else opts.targets.push(arg);
  }
  if (opts.failOn && !(opts.failOn in SEV_RANK)) usageError(`--fail-on must be one of low, medium, high, critical (got "${opts.failOn}")`);
  return opts;
}

// A scan that read zero files cannot have found anything, so a gate that
// reports it as clean is vacuous: a typo in a CI path stays green forever.
// But a diff that only deletes files legitimately scans nothing.
// Policy: an empty scan exits EXIT_EMPTY in every mode, unless --allow-empty.
// Some missing targets next to scanned files stay a warning (a diff can delete
// files). The message tells "no target exists" apart from "nothing supported".
const EXIT_EMPTY = 3;

function emptyScanExit(files, missing, opts) {
  if (files > 0 || opts.allowEmpty) return null;
  const reason = missing.length === opts.targets.length
    ? "none of the given targets exists"
    : "the targets hold no supported files";
  return { code: EXIT_EMPTY, reason };
}

function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.selfTest) return selfTest();
  if (opts.targets.length === 0) usageError("no target given");

  const cwd = process.cwd();
  let { files, findings, missing } = scan(opts.targets, opts);
  for (const t of missing) console.error(`luminous detect: skipped ${t} (not found)`);
  const empty = emptyScanExit(files, missing, opts);
  if (empty) {
    console.error(`luminous detect: 0 files scanned: ${empty.reason}. Pass --allow-empty if an empty scan is expected.`);
    process.exit(empty.code);
  }

  if (opts.writeBaseline) {
    const entries = findings.map((f) => ({ fingerprint: fingerprint(f, cwd), rule: f.rule, file: relative(cwd, f.file), excerpt: f.excerpt }));
    writeFileSync(opts.writeBaseline, JSON.stringify({ version: VERSION, findings: entries }, null, 2) + "\n");
    console.log(`baseline written: ${entries.length} finding(s) → ${opts.writeBaseline}`);
    process.exit(0);
  }

  let baselined = 0;
  if (opts.baseline) {
    if (!existsSync(opts.baseline)) usageError(`baseline file not found: ${opts.baseline}`);
    let known;
    try { known = new Set(JSON.parse(readFileSync(resolve(opts.baseline), "utf8")).findings.map((e) => e.fingerprint)); }
    catch { usageError(`baseline file is not valid: ${opts.baseline}`); }
    const before = findings.length;
    findings = findings.filter((f) => !known.has(fingerprint(f, cwd)));
    baselined = before - findings.length;
  }

  const counts = { critical: 0, high: 0, medium: 0, low: 0 };
  for (const f of findings) counts[f.severity]++;

  if (opts.json) {
    console.log(JSON.stringify({ version: VERSION, scanned: files, missing, baselined, counts, findings }, null, 2));
  } else if (files === 0) {
    console.log("0 files scanned — nothing to check (no supported files under the given targets).");
  } else if (findings.length === 0) {
    console.log(`✓ ${files} file(s) scanned — no deceptive-pattern signals detected.${baselined ? ` (${baselined} baselined)` : ""}`);
  } else {
    for (const f of findings) {
      console.log(`[${f.severity.toUpperCase()}/${f.confidence}] ${f.rule} (${f.taxonomy})`);
      console.log(`  ${relative(cwd, f.file)}:${f.line}  ${f.excerpt}`);
      console.log(`  → ${f.message}${f.note ? ` — ${f.note}` : ""}`);
      console.log(`  fix: ${f.fix}\n`);
    }
    console.log(`${findings.length} finding(s) in ${files} file(s): ` +
      Object.entries(counts).filter(([, n]) => n).map(([s, n]) => `${n} ${s}`).join(", ") +
      `.${baselined ? ` ${baselined} baselined.` : ""} 'signal' items need verification before reporting (see SKILL.md).`);
  }

  if (opts.failOn && findings.some((f) => SEV_RANK[f.severity] >= SEV_RANK[opts.failOn] && f.confidence !== "signal")) process.exit(1);
}

main();
