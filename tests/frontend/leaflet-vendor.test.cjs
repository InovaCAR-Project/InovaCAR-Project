"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { createHash } = require("node:crypto");
const directory = path.resolve(__dirname, "../../frontend/assets/vendor/leaflet");
// SRI publicados no guia oficial 1.9: https://leafletjs.com/examples-v1/quick-start/
test("CSS confere com SRI oficial e JS do ZIP difere apenas pelo sufixo do cabeçalho", () => {
  const hash = value => createHash("sha256").update(value).digest("base64");
  assert.equal(hash(fs.readFileSync(path.join(directory, "leaflet.css"))), "p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY=");
  const js = fs.readFileSync(path.join(directory, "leaflet.js"), "utf8");
  assert.equal(hash(js), "hdRVtFIkFfa63EKg59F8kZ0QA0fWuJWL0Nxzj97NbVA="); // Calculado localmente, não hash oficial do ZIP.
  assert.equal(js.split("Leaflet 1.9.4+v1.d15112c,").length, 2);
  // Comparação somente em memória; arquivo distribuído permanece sem alteração.
  assert.equal(hash(js.replace("Leaflet 1.9.4+v1.d15112c,", "Leaflet 1.9.4,")), "20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo=");
});
test("recursos CSS/ícones e licença originais acompanham a biblioteca local", () => {
  const css = fs.readFileSync(path.join(directory, "leaflet.css"), "utf8");
  for (const [, relative] of css.matchAll(/url\(["']?([^)'"\s]+)["']?\)/g)) {
    if (relative.startsWith("#")) continue; // #default#VML é um comportamento legado interno, não arquivo.
    assert.ok(!/^(https?:|data:|\/\/)/.test(relative));
    assert.ok(fs.existsSync(path.join(directory, relative)), relative);
  }
  for (const name of ["layers.png", "layers-2x.png", "marker-icon.png", "marker-icon-2x.png", "marker-shadow.png"]) {
    const png = fs.readFileSync(path.join(directory, "images", name));
    assert.equal(png.subarray(0, 8).toString("hex"), "89504e470d0a1a0a");
  }
  const license = fs.readFileSync(path.join(directory, "LICENSE"), "utf8");
  assert.match(license, /BSD 2-Clause/); assert.match(license, /Volodymyr Agafonkin/);
});
test("SHA-256 locais dos oito recursos conferem com o manifesto de rastreabilidade", () => {
  const lines = fs.readFileSync(path.join(directory, "SHA256SUMS"), "utf8").trim().split(/\r?\n/);
  assert.equal(lines.length, 8);
  for (const line of lines) {
    const [digest, name] = line.split("  ");
    assert.equal(createHash("sha256").update(fs.readFileSync(path.join(directory, name))).digest("hex"), digest, name);
  }
});
