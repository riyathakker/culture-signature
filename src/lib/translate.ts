import { en } from "@/locales/en";

/** Resolves a dot-separated key against the English dictionary, filling `{param}` placeholders. Usable outside React (stores, libs). */
export function translate(key: string, params?: Record<string, string | number>): any {
  let value: any = en;
  for (const k of key.split(".")) {
    if (value && value[k] !== undefined) {
      value = value[k];
    } else {
      console.warn(`Translation key not found: ${key}`);
      return key;
    }
  }
  if (typeof value === "string" && params) {
    let result = value;
    for (const [k, v] of Object.entries(params)) result = result.replace(`{${k}}`, String(v));
    return result;
  }
  return value;
}
