type Pair = [key: string, value: string];

export function toQuery(value: unknown): string {
  const pairs: Pair[] = [];
  flatten("", value, pairs);
  const serializer = new URLSearchParams();
  for (const [key, item] of pairs) {
    serializer.append(key, item);
  }
  return serializer.toString();
}

export function flatten(prefix: string, value: unknown, out: Pair[]): void {
  if (value === null || value === undefined) {
    return;
  }
  if (Array.isArray(value)) {
    for (const item of value) {
      flatten(`${prefix}[]`, item, out);
    }
    return;
  }
  if (typeof value === "object") {
    const entries = Object.entries(value as Record<string, unknown>).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
    for (const [key, inner] of entries) {
      flatten(prefix === "" ? key : `${prefix}[${key}]`, inner, out);
    }
    return;
  }
  if (typeof value === "boolean") {
    out.push([prefix, value ? "1" : "0"]);
    return;
  }
  if (typeof value === "string") {
    if (value !== "") {
      out.push([prefix, value]);
    }
    return;
  }
  out.push([prefix, String(value)]);
}

export function parseQuery(query: string): Pair[] {
  const pairs: Pair[] = [];
  new URLSearchParams(query).forEach((value, key) => pairs.push([key, value]));
  return pairs.sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
}
