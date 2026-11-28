// npm run check:i18n  - every language has every text, with the same placeholders as English.
import { readdirSync, readFileSync } from "node:fs";

const FOLDER = new URL("../src/i18n/locales/", import.meta.url);
const PLURAL = /_(zero|one|two|few|many|other)$/;
const read = (file) => JSON.parse(readFileSync(new URL(file, FOLDER), "utf8"));
const flat = (node, path = "") =>
  Object.entries(node).flatMap(([key, value]) =>
    typeof value === "string" ? [[path + key, value]] : flat(value, `${path}${key}.`)
  );
const tokens = (text) => (text.match(/\{\{\w+\}\}|<\/?\w+ ?\/?>/g) ?? []).sort().join(" ");

const english = flat(read("en.json"));
let problems = 0;
const report = (...args) => {
  problems += 1;
  console.log(...args);
};

for (const file of readdirSync(FOLDER).filter((name) => name.endsWith(".json") && name !== "en.json")) {
  const texts = new Map(flat(read(file)));
  const code = file.replace(".json", "");
  const forms = new Intl.PluralRules(code).resolvedOptions().pluralCategories;
  for (const [key, text] of english) {
    const isPlural = PLURAL.test(key);
    if (isPlural && !forms.includes(key.match(PLURAL)[1])) continue;
    if (!texts.get(key)?.trim()) report(code, "missing:", key);
    else if (!isPlural && tokens(text) !== tokens(texts.get(key))) report(code, "placeholders differ:", key);
  }
  const known = new Set(english.map(([key]) => key.replace(PLURAL, "")));
  for (const key of texts.keys()) if (!known.has(key.replace(PLURAL, ""))) report(code, "no longer used:", key);
}
console.log(problems ? `${problems} problems` : "All translations are complete.");
process.exit(problems ? 1 : 0);
