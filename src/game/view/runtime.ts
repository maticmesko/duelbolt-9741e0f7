// Template runtime helpers matching the prototype's {{value}} interpolation.
export function s(v: unknown): string {
  return v === null || v === undefined || v === false ? "" : String(v);
}
export function css(str: string): Record<string, string> {
  const o: Record<string, string> = {};
  for (const decl of String(str).split(";")) {
    const i = decl.indexOf(":");
    if (i < 0) continue;
    const k = decl.slice(0, i).trim();
    const v = decl.slice(i + 1).trim();
    if (!k) continue;
    o[k.startsWith("--") ? k : k.replace(/-([a-z])/g, (_, c) => c.toUpperCase())] = v;
  }
  return o;
}
