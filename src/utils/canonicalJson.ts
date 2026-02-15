export function canonicalJson(value: unknown): string {
  return JSON.stringify(sortRec(value));
}

function sortRec(v: any): any {
  if (Array.isArray(v)) return v.map(sortRec);
  if (v && typeof v === "object") {
    const out: Record<string, any> = {};
    for (const k of Object.keys(v).sort()) out[k] = sortRec(v[k]);
    return out;
  }
  return v;
}
