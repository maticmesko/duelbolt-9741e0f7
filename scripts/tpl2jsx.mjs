// Converts the prototype template (expanded Main.dc.html markup) into React view components.
// Usage: node scripts/tpl2jsx.mjs scripts/prototype-markup.html src/game/view
import fs from "node:fs";
import path from "node:path";
import { parseFragment } from "parse5";

const [, , src, outDir] = process.argv;
const html = fs.readFileSync(src, "utf8");
const frag = parseFragment(html);

const ATTR = { class: "className", for: "htmlFor", onclick: "onClick", onchange: "onChange", onsubmit: "onSubmit",
  readonly: "readOnly", maxlength: "maxLength", spellcheck: "spellCheck", autocapitalize: "autoCapitalize",
  autocomplete: "autoComplete", tabindex: "tabIndex" };
const attrName = (n) => ATTR[n] || (/^(aria|data)-/.test(n) ? n : n.replace(/-([a-z])/g, (_, c) => c.toUpperCase()));

function expr(p, scope) {
  if (/^-?\d+(\.\d+)?$/.test(p) || p === "true" || p === "false") return p;
  const parts = p.split(".");
  const head = scope.includes(parts[0]) ? parts[0] : "V." + parts[0];
  return [head, ...parts.slice(1)].join("?.");
}
const ONE = /^\{\{\s*([\w.]+)\s*\}\}$/;
function interp(s, scope) {
  const m = s.match(ONE);
  if (m) return { single: expr(m[1], scope) };
  if (!s.includes("{{")) return { str: s };
  const t = s.replace(/[`\\$]/g, (c) => "\\" + c).replace(/\\\$\{/g, "${").replace(/\{\{\s*([\w.]+)\s*\}\}/g, (_, e) => "${s(" + expr(e, scope) + ")}");
  return { tpl: "`" + t + "`" };
}
const jstr = (s) => JSON.stringify(s);
function attrs(node, scope) {
  return node.attrs.filter((a) => !a.name.startsWith("hint-placeholder")).map((a) => {
    const n = attrName(a.name), v = interp(a.value, scope);
    if (n === "style") return `style={css(${v.single ? "s(" + v.single + ")" : v.tpl || jstr(v.str)})}`;
    if (v.single) return `${n}={${v.single}}`;
    if (v.tpl) return `${n}={${v.tpl}}`;
    if (/^\d+$/.test(v.str) && /^(maxLength|tabIndex)$/.test(n)) return `${n}={${v.str}}`;
    return `${n}=${jstr(v.str)}`;
  }).join(" ");
}
function text(t, scope, first, last, inSvg) {
  let c = t.replace(/\s+/g, " ");
  if (c === " " && (first || last || inSvg)) return "";
  return c.split(/(\{\{\s*[\w.]+\s*\}\})/).filter(Boolean).map((p) => {
    const m = p.match(ONE); return m ? `{s(${expr(m[1], scope)})}` : `{${jstr(p)}}`;
  }).join("");
}
const comps = [];
let loopN = 0;
function kids(node, scope, inSvg) {
  const cs = (node.content || node).childNodes || [];
  return cs.map((c, i) => conv(c, scope, i === 0, i === cs.length - 1, inSvg)).join("");
}
function conv(n, scope, first, last, inSvg, top) {
  if (n.nodeName === "#text") return text(n.value, scope, first, last, inSvg);
  if (n.nodeName === "#comment") return "";
  const tag = n.tagName;
  const svg = inSvg || tag === "svg";
  const get = (k) => (n.attrs.find((a) => a.name === k) || {}).value;
  if (tag === "sc-if") {
    const cond = expr(get("value").match(ONE)[1], scope);
    if (top) {
      const name = cond.replace(/^V\./, "").replace(/^(is|show|has)/, "").replace(/^./, (c) => c.toUpperCase()) + "View";
      comps.push({ name, body: `<>${kids(n, scope, svg)}</>` });
      return `{${cond} ? <${name} V={V} /> : null}`;
    }
    return `{${cond} ? <>${kids(n, scope, svg)}</> : null}`;
  }
  if (tag === "sc-for") {
    const list = expr(get("list").match(ONE)[1], scope), as = get("as"), k = "i" + loopN++;
    return `{(${list} || []).map((${as}: any, ${k}: number) => <Fragment key={${k}}>${kids(n, [...scope, as], svg)}</Fragment>)}`;
  }
  const a = attrs(n, scope);
  const inner = kids(n, scope, svg);
  const VOID = ["input", "img", "br", "hr", "meta", "link"];
  if (VOID.includes(tag) || (!inner && svg)) return `<${tag}${a ? " " + a : ""} />`;
  return `<${tag}${a ? " " + a : ""}>${inner}</${tag}>`;
}
const root = frag.childNodes.find((c) => c.tagName === "div");
const rootAttrs = attrs(root, []);
const body = root.childNodes.map((c, i) => conv(c, [], i === 0, i === root.childNodes.length - 1, false, true)).join("");
const header = `/* eslint-disable */\n// AUTO-GENERATED from the prototype markup by scripts/tpl2jsx.mjs. Same DOM, class names and SVGs.\nimport { Fragment } from "react";\nimport { css, s } from "./runtime";\n`;
fs.mkdirSync(outDir, { recursive: true });
let index = header;
for (const c of comps) {
  fs.writeFileSync(path.join(outDir, c.name + ".tsx"), header + `\nexport function ${c.name}({ V }: { V: any }) {\n  return (${c.body});\n}\n`);
  index += `import { ${c.name} } from "./${c.name}";\n`;
}
index += `\nexport function AppView({ V }: { V: any }) {\n  return (<div ${rootAttrs}>${body}</div>);\n}\n`;
fs.writeFileSync(path.join(outDir, "AppView.tsx"), index);
console.log("components:", comps.map((c) => c.name).join(", "));
