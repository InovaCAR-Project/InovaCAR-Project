"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const root = path.resolve(__dirname, "../..");
const sample = JSON.parse(fs.readFileSync(path.join(root, "data/samples/imoveis-demonstrativos.geojson"), "utf8"));
function library() {
  const context = vm.createContext({});
  vm.runInContext(fs.readFileSync(path.join(root, "frontend/assets/js/cadastral-map.js"), "utf8"), context);
  return vm.runInContext("CarFacilMap", context);
}
const clone = (v) => JSON.parse(JSON.stringify(v));
function packet(feature = sample.features[0]) {
  return { id: feature.id, geojson: clone(feature), provenance: { sourceName: "Amostra sintética da Issue #25",
    nature: "synthetic", crs: "EPSG:4326", referenceDate: "2026-12-01", obtainedDate: "2026-12-23" } };
}
const ring = [[-30, -15], [-29, -15], [-29, -14], [-30, -15]];
const polygon = () => ({ type: "Polygon", coordinates: [clone(ring)] });

for (const feature of sample.features) {
  test("Feature individual da #25: " + feature.id, () => {
    const lib = library(), checked = lib.validateGeometry(feature);
    assert.equal(checked.valid, true);
    assert.equal(checked.geometry.type, "Polygon");
    assert.equal(checked.positions, 5);
    assert.match(lib.createPresentation(packet(feature), feature.id).description, /sintéticos/);
  });
}
test("mantém longitude/latitude e elimina properties, bbox e identificadores técnicos", () => {
  const value = clone(sample.features[0]);
  Object.defineProperty(value, "properties", { get() { throw Error("Não ler propriedades"); } });
  value.bbox = [0, 0, 0, 0];
  const checked = library().validateGeometry(value);
  assert.equal(checked.valid, true);
  assert.deepEqual(Array.from(checked.geometry.coordinates[0][0]), [-30.02, -15.02]);
  assert.equal(checked.bounds.west, -30.02);
  assert.equal(checked.bounds.south, -15.02);
  assert.deepEqual(Object.keys(checked.geometry).sort(), ["coordinates", "type"]);
});
test("MultiPolygon e anel interno são preservados, sem analisar relações espaciais", () => {
  const p = polygon();
  p.coordinates.push([[-29.9, -14.9], [-29.8, -14.9], [-29.8, -14.8], [-29.9, -14.9]]);
  const multi = { type: "MultiPolygon", coordinates: [p.coordinates, polygon().coordinates] };
  const checked = library().validateGeometry(multi);
  assert.equal(checked.valid, true);
  assert.equal(checked.geometry.coordinates.length, 2);
  assert.equal(checked.geometry.coordinates[0].length, 2);
});
for (const value of [null, undefined, [], {}, { type: "Point", coordinates: [-30, -15] },
  sample, { type: "GeometryCollection", geometries: [] }, { type: "Feature", geometry: null },
  { type: "Polygon", coordinates: [] }, { type: "Polygon", coordinates: [[]] },
  { type: "MultiPolygon", coordinates: [] }, { type: "MultiPolygon", coordinates: [[]] },
  { type: "Polygon", coordinates: [ring.slice(0, 3)] },
  { type: "Polygon", coordinates: [[[1, 1], [2, 1], [2, 2], [1, 2]]] },
  { type: "Polygon", coordinates: [[[1, 1], [1, 1], [1, 1], [1, 1]]] },
  { type: "Polygon", coordinates: [[[1, 1], [1, 2], [1, 3], [1, 1]]] },
  { ...polygon(), crs: { properties: { name: "EPSG:3857" } } },
]) {
  test("estrutura vazia, incompatível ou anel incompleto é recusado: " + JSON.stringify(value)?.slice(0, 65), () => {
    assert.equal(library().validateGeometry(value).valid, false);
  });
}
for (const coordinate of [["-30", -15], [NaN, -15], [Infinity, -15], [-30, false], [-181, -15],
  [181, -15], [-30, -91], [-30, 91], [-30, 85.01], [-30, -85.01], [-30, -15, 10], [null, -15]]) {
  test("coordenada incompatível ou latitude extrema: " + String(coordinate), () => {
    const p = polygon(); p.coordinates[0][1] = coordinate;
    assert.equal(library().validateGeometry(p).valid, false);
  });
}
test("antimeridiano e extensão maior que 180 graus são recusados", () => {
  const lib = library();
  assert.equal(lib.validateGeometry({ type: "Polygon", coordinates: [[[179, 1], [-179, 1], [-179, 2], [179, 1]]] }).reason, "antimeridian");
  const parts = [polygon().coordinates, [[[160, 0], [161, 0], [161, 1], [160, 0]]]];
  assert.equal(lib.validateGeometry({ type: "MultiPolygon", coordinates: parts }).reason, "antimeridian");
});
test("limites de complexidade recusam antes da renderização", () => {
  const lib = library();
  assert.equal(lib.validateGeometry({ type: "Polygon", coordinates: [Array(20001).fill([0, 0])] }).reason, "complexity");
  assert.equal(lib.validateGeometry({ type: "Polygon", coordinates: Array(513).fill(ring) }).reason, "complexity");
  assert.equal(lib.validateGeometry({ type: "MultiPolygon", coordinates: Array(129).fill([ring]) }).reason, "complexity");
});
test("arrays esparsos não contornam a validação de posições e anéis", () => {
  const lib = library(), p = polygon();
  p.coordinates[0][1] = Array(2);
  assert.equal(lib.validateGeometry(p).valid, false);
  p.coordinates = Array(2); p.coordinates[0] = ring;
  assert.equal(lib.validateGeometry(p).valid, false);
  const parts = Array(2); parts[0] = [ring];
  assert.equal(lib.validateGeometry({ type: "MultiPolygon", coordinates: parts }).valid, false);
});
test("validação estrutural não se apresenta como validação topológica", () => {
  const crossing = { type: "Polygon", coordinates: [[[0, 0], [1, 1], [0, 1], [1, 0], [0, 0]]] };
  assert.equal(library().validateGeometry(crossing).valid, true); // Auto-interseção exige GEOS/PostGIS.
});
for (const change of [p => { p.id = "outro"; }, p => { p.geojson.id = "outro"; },
  p => { p.provenance.crs = "EPSG:3857"; }, p => { delete p.provenance.crs; },
  p => { p.provenance = null; }, p => { p.geojson = sample; }]) {
  test("modelo rejeita identidade/referência espacial incompatível", () => {
    const p = packet(); change(p);
    assert.throws(() => library().createPresentation(p, "SINTETICO-001"));
  });
}
test("modelo aceita geometria pura e CRS84 explicitamente informado", () => {
  const p = packet(); p.geojson = p.geojson.geometry; p.provenance.crs = "OGC:CRS84";
  assert.equal(library().createPresentation(p, p.id).geometry.type, "Polygon");
});
test("origem, natureza e datas desconhecidas não viram informação oficial ou data atual", () => {
  const p = packet(); p.provenance = { crs: "EPSG:4326", nature: "official", referenceDate: "2026-02-30" };
  const model = library().createPresentation(p, p.id);
  assert.match(model.description, /não confirmada/);
  assert.match(model.description, /Fonte: Não informada/);
  assert.match(model.description, /Data não informada ou não reconhecida/);
});

// Dublês de DOM/Leaflet: verificam o ciclo, não substituem renderização real.
function environment() {
  const events = new Map();
  function element() {
    const handlers = new Map();
    return { hidden: false, disabled: false, textContent: "", dataset: {}, handlers,
      contains: () => false, replaceChildren() { this.emptied = true; },
      addEventListener: (name, fn) => handlers.set(name, fn),
      removeEventListener: (name) => handlers.delete(name) };
  }
  const nodes = Object.fromEntries(["viewport", "display", "status", "origin", "refit", "zoom-in", "zoom-out"].map(k => [k, element()]));
  const section = { hidden: false, querySelector: s => nodes[s.slice(10, -1)],
    ownerDocument: { activeElement: null, defaultView: {
      addEventListener: (name, fn) => events.set(name, fn), removeEventListener: name => events.delete(name),
    } } };
  const calls = { maps: [], layers: [], observers: [], fit: [], removed: 0, resize: 0, zoom: 8 };
  const map = { getZoom: () => calls.zoom, getMaxZoom: () => 18, getMinZoom: () => 0,
    remove: () => calls.removed++, invalidateSize: () => calls.resize++,
    fitBounds: (b, o) => { calls.fit.push({ b, o }); calls.zoom = 12; },
    zoomIn: () => calls.zoom++, zoomOut: () => calls.zoom--,
    on: (name, fn) => { calls[name] = fn; } };
  const L = { version: "1.9.4", Browser: { mobile: false },
    map: (node, options) => { calls.maps.push({ node, options }); return map; },
    featureGroup: () => ({ addTo() { return this; }, addLayer: layer => calls.layers.push(layer) }),
    geoJSON: (geometry, options) => ({ geometry, options, getBounds: () => ({ isValid: () => true }) }),
    control: { scale: options => ({ addTo: () => { calls.scale = options; } }) } };
  class Observer {
    constructor(fn) { this.fn = fn; calls.observers.push(this); }
    observe(node) { this.node = node; }
    disconnect() { this.disconnected = true; }
  }
  return { nodes, section, calls, map, L, Observer, events };
}
test("view desenha somente a geometria limpa, enquadra e permite reenquadrar", () => {
  const e = environment(), view = library().createView(e.section, { leaflet: () => e.L, observe: e.Observer });
  assert.equal(view.show(packet(), { id: "SINTETICO-001" }), true);
  assert.equal(e.calls.maps.length, 1); assert.equal(e.calls.layers.length, 1);
  assert.equal(e.calls.layers[0].geometry.type, "Polygon");
  assert.equal(e.calls.layers[0].geometry.properties, undefined);
  assert.equal(e.calls.maps[0].options.scrollWheelZoom, false);
  assert.equal(e.calls.maps[0].options.zoomAnimation, false);
  assert.equal(e.calls.fit[0].o.maxZoom, 16);
  assert.equal(e.calls.scale.imperial, false);
  assert.equal(e.nodes.status.dataset.state, "available");
  assert.equal(e.nodes.display.hidden, false);
  e.nodes.refit.handlers.get("click")(); assert.equal(e.calls.fit.length, 2);
  e.nodes["zoom-in"].handlers.get("click")(); assert.equal(e.calls.zoom, 13);
  e.nodes["zoom-out"].handlers.get("click")(); assert.equal(e.calls.zoom, 12);
});
test("substituir, redimensionar, limpar e descartar libera instâncias e eventos", () => {
  const e = environment(), lib = library(), view = lib.createView(e.section, { leaflet: () => e.L, observe: e.Observer });
  view.show(packet(), { id: "SINTETICO-001" });
  e.calls.observers[0].fn(); assert.equal(e.calls.resize, 2); assert.equal(e.calls.fit.length, 2);
  view.show(packet(sample.features[1]), { id: "SINTETICO-002" });
  assert.equal(e.calls.removed, 1); assert.equal(e.calls.observers[0].disconnected, true);
  view.clear(); assert.equal(e.calls.removed, 2); assert.equal(e.section.hidden, true);
  assert.equal(e.nodes.origin.textContent, ""); assert.equal(e.events.size, 0);
  view.destroy(); view.destroy();
  assert.equal(e.nodes.refit.handlers.size, 0);
  assert.equal(view.show(packet(), { id: "SINTETICO-001" }), false);
});
test("nova view no mesmo contêiner descarta a anterior", () => {
  const e = environment(), lib = library();
  const first = lib.createView(e.section, { leaflet: () => e.L, observe: e.Observer });
  first.show(packet(), { id: "SINTETICO-001" });
  const second = lib.createView(e.section, { leaflet: () => e.L, observe: e.Observer });
  assert.equal(e.calls.removed, 1);
  assert.equal(first.show(packet(), { id: "SINTETICO-001" }), false);
  assert.equal(second.show(packet(), { id: "SINTETICO-001" }), true);
});
test("Leaflet ausente ou versão diferente fica indisponível, sem mapa vazio bem-sucedido", () => {
  for (const L of [undefined, { version: "2.0.0" }]) {
    const e = environment(), view = library().createView(e.section, { leaflet: () => L });
    assert.equal(view.show(packet(), { id: "SINTETICO-001" }), false);
    assert.equal(e.nodes.status.dataset.state, "library-unavailable");
    assert.equal(e.nodes.display.hidden, true);
  }
});
test("falha de renderização é contida e remove conteúdo recebido", () => {
  const e = environment(); e.L.geoJSON = () => { throw Error("private-detail"); };
  const view = library().createView(e.section, { leaflet: () => e.L });
  assert.equal(view.show(packet(), { id: "SINTETICO-001" }), false);
  assert.equal(e.calls.removed, 1); assert.equal(e.nodes.display.hidden, true);
  assert.equal(e.nodes.status.dataset.state, "render-error");
  assert.ok(!e.nodes.status.textContent.includes("private-detail"));
});
test("texto não confiável só é enviado a textContent, sem popup ou propriedades", () => {
  const e = environment(), p = packet(); p.provenance.sourceName = '<img src=x onerror="alert(1)">';
  const view = library().createView(e.section, { leaflet: () => e.L });
  assert.equal(view.show(p, { id: p.id }), true);
  assert.ok(e.nodes.origin.textContent.includes("<img"));
  assert.equal(e.calls.layers[0].options.interactive, false);
});
test("mobile preserva arraste de um dedo para rolagem, sem desabilitar teclado", () => {
  const e = environment(); e.L.Browser.mobile = true;
  library().createView(e.section, { leaflet: () => e.L }).show(packet(), { id: "SINTETICO-001" });
  assert.equal(e.calls.maps[0].options.dragging, false);
  assert.equal(e.calls.maps[0].options.touchZoom, true);
  assert.equal(e.calls.maps[0].options.keyboard, true);
});
test("geometria inválida substituindo uma válida remove a camada anterior", () => {
  const e = environment(), view = library().createView(e.section, { leaflet: () => e.L });
  view.show(packet(), { id: "SINTETICO-001" });
  const bad = packet(); bad.geojson.geometry.coordinates = [];
  assert.equal(view.show(bad, { id: bad.id }), false);
  assert.equal(e.calls.removed, 1); assert.equal(e.nodes.display.hidden, true);
  assert.equal(e.nodes.status.dataset.state, "invalid");
});
test("falha em invalidateSize não anuncia mapa disponível", () => {
  const e = environment(); e.map.invalidateSize = () => { throw Error("resize failure"); };
  const view = library().createView(e.section, { leaflet: () => e.L });
  assert.equal(view.show(packet(), { id: "SINTETICO-001" }), false);
  assert.equal(e.nodes.status.dataset.state, "render-error");
  assert.equal(e.nodes.display.hidden, true);
});
test("resize da janela funciona sem ResizeObserver e é removido ao limpar", () => {
  const e = environment(), view = library().createView(e.section, { leaflet: () => e.L, observe: null });
  view.show(packet(), { id: "SINTETICO-001" });
  const before = e.calls.resize; e.events.get("resize")();
  assert.equal(e.calls.resize, before + 1); view.clear(); assert.equal(e.events.size, 0);
});
test("controles respeitam limites de zoom e devolvem foco antes de ocultar", () => {
  const e = environment(); let focused = 0;
  const view = library().createView(e.section, { leaflet: () => e.L, returnFocus: () => focused++ });
  view.show(packet(), { id: "SINTETICO-001" });
  e.calls.zoom = 18; e.calls.zoomend(); assert.equal(e.nodes["zoom-in"].disabled, true);
  e.calls.zoom = 0; e.calls.zoomend(); assert.equal(e.nodes["zoom-out"].disabled, true);
  e.nodes.display.contains = () => true; view.clear(); assert.equal(focused, 1);
});
function controllerFixture() {
  const events = [], shown = [];
  const view = { clear: () => events.push("initial"), setState: s => events.push(s),
    show: p => { shown.push(p.id); return true; }, destroy: () => events.push("destroyed") };
  let valid = true;
  const controller = library().createController({ view, isCurrent: () => valid });
  return { controller, events, shown, invalidate: () => { valid = false; } };
}
test("nenhum serviço é chamado pelo controlador; seleção e estados são explícitos", () => {
  const e = controllerFixture();
  assert.equal(e.controller.begin(), null);
  e.controller.select("SINTETICO-001"); assert.equal(e.events.at(-1), "not-requested");
  e.controller.unavailable(); assert.equal(e.events.at(-1), "unavailable");
  assert.equal(e.shown.length, 0);
});
test("resposta antiga não substitui a geometria da consulta atual", () => {
  const e = controllerFixture(), c = e.controller;
  c.select("SINTETICO-001"); const old = c.begin();
  c.select("SINTETICO-002"); const current = c.begin();
  assert.equal(c.receive(old, { kind: "available", id: old.id }).ignored, true);
  assert.equal(c.receive(current, { kind: "available", id: current.id }).shown, true);
  assert.deepEqual(e.shown, ["SINTETICO-002"]);
  assert.equal(c.receive(current, { kind: "available", id: current.id }).ignored, true);
});
test("nova solicitação do mesmo imóvel invalida o ticket anterior", () => {
  const e = controllerFixture(), c = e.controller;
  c.select("SINTETICO-001"); const old = c.begin(), current = c.begin();
  assert.equal(c.receive(old, { kind: "available", id: old.id }).ignored, true);
  assert.equal(c.receive(current, { kind: "available", id: current.id }).shown, true);
});
test("edição, cancelamento ou remoção do resultado impedem resposta tardia", () => {
  const e = controllerFixture(), c = e.controller;
  c.select("SINTETICO-001"); let ticket = c.begin(); c.clear();
  assert.equal(c.receive(ticket, { kind: "available", id: ticket.id }).ignored, true);
  c.select("SINTETICO-001"); ticket = c.begin(); e.invalidate();
  assert.equal(c.receive(ticket, { kind: "available", id: ticket.id }).ignored, true);
  assert.equal(e.events.at(-1), "initial"); assert.equal(e.shown.length, 0);
});
for (const kind of ["missing", "unavailable", "invalid"]) {
  test("estado geométrico distinto: " + kind, () => {
    const e = controllerFixture(), c = e.controller;
    c.select("SINTETICO-001"); const ticket = c.begin();
    c.receive(ticket, { kind }); assert.equal(e.events.at(-1), kind);
    assert.equal(e.shown.length, 0);
  });
}
test("resposta atual com identificador divergente é inválida", () => {
  const e = controllerFixture(), c = e.controller;
  c.select("SINTETICO-001"); const ticket = c.begin();
  c.receive(ticket, { kind: "available", id: "SINTETICO-002" });
  assert.equal(e.events.at(-1), "invalid"); assert.equal(e.shown.length, 0);
  c.destroy(); assert.equal(c.select("SINTETICO-003"), false); assert.equal(c.begin(), null);
});
