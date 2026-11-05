// Builds the public copy of the apartment model at public/home/apartment.html.
// The source names every piece of furniture by brand and model, so this strips
// names, labels, notes and comments, swaps telling ids, lamp styles and material
// names for generic ones, hides the hover tooltip and right-click menus, and
// locks furniture in place.
//
// Usage: bun run scripts/build-home-model.ts <path to apartment-3d.html>

import { readFileSync, writeFileSync } from "node:fs";

const source = process.argv[2];
if (!source) throw new Error("Pass the path to the model source");

let html = readFileSync(source, "utf8")
  .replace(/\/\*[\s\S]*?\*\//g, "")
  .replace(/^\s*\/\/.*\n/gm, "")
  .replace(/([;{},)\]])\s+\/\/ .*$/gm, "$1")
  .replace(/\b(ko|en|note|label): (["'])(?:(?!\2)[^\\]|\\.)*\2/g, '$1: ""')
  .replace(/\.label = (["'])(?:(?!\1)[^\\]|\\.)*\1/g, '.label = ""')
  .replace(/<meta name="claude:[^>]*>\n/g, "");

const renameStrings = (names: string[], prefix: string) =>
  names.forEach((name, i) => {
    html = html.replaceAll(`"${name}"`, `"${prefix}${i + 1}"`);
  });

// Furniture ids that differ from their kind can name the product.
const ids = [...html.matchAll(/\{\s*id: "(\w+)",[^{}]*?kind: "(\w+)"/g)]
  .filter(([, id, kind]) => id !== kind)
  .map(([, id]) => id);
renameStrings(ids, "piece");
renameStrings(
  [...new Set([...html.matchAll(/style: "(\w+)"/g)].map(([, s]) => s))],
  "style",
);

// Materials only ever read as mats.name can be renamed safely.
const materials = [...html.matchAll(/\bmats\.(\w+) =/g)]
  .map(([, name]) => name)
  .filter((name) => !html.includes(`"${name}"`));
materials.forEach((name, i) => {
  html = html.replace(
    new RegExp(`\\bmats\\.${name}\\b`, "g"),
    `mats.m${i + 1}`,
  );
});

const head =
  '<!doctype html>\n<html lang="ko" data-theme="light" data-locked>\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n';
const hideLabels = "#tip, #wall-menu { display: none !important; }\n";

html = html
  .replace("</style>", `${hideLabels}</style>\n</head>\n<body>`)
  .trimEnd();

writeFileSync(
  "public/home/apartment.html",
  `${head}${html}\n</body>\n</html>\n`,
);
