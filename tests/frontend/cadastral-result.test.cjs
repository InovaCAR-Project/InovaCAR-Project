"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const CODE = "GO-0000000-" + "A1GZ".repeat(8); // Sintético, sem imóvel real.
const OTHER = CODE.replace("A1GZ", "B2HZ");
function library() {
  const context = vm.createContext({ AbortController, setTimeout, clearTimeout,
    Date: class { constructor() { throw Error("Conversão de fuso proibida neste teste"); } } });
  for (const name of ["cadastral-search.js", "cadastral-result.js"]) {
    vm.runInContext(fs.readFileSync(path.join(__dirname, "../../frontend/assets/js", name), "utf8"), context);
  }
  return { result: vm.runInContext("CarFacilResult", context), search: vm.runInContext("CarFacilSearch", context) };
}
function fixture(extra = {}) {
  return { cod_imovel: CODE, cod_estado: "GO", municipio: "Município sintético de teste",
    ind_status: "AT", des_condic: "Condição sintética sem interpretação ambiental",
    num_area: "1234.567890123456789", mod_fiscal: 0, num_retific: 0, ind_tipo: "IRU",
    dat_criaca: "2020-02-29", dat_atuali: null,
    provenance: { sourceName: "Fonte sintética de testes", baseDate: "2026-12-01",
      obtainedDate: "2026-12-22", nature: "synthetic", areaUnit: "ha", limitations: ["Apenas teste isolado."] }, ...extra };
}
function item(model, label) {
  return model.groups.flatMap(g => g.items).find(i => i.label === label)?.value;
}

for (const [input, expected] of [
  ["2026-12-22", "22/12/2026"], ["2024-02-29", "29/02/2024"],
  ["2000-02-29", "29/02/2000"], ["0001-01-01", "01/01/0001"],
]) test("data civil sem conversão de fuso: " + input, () => {
  assert.equal(library().result.formatDate(input), expected);
});
for (const value of ["2023-02-29", "1900-02-29", "2026-04-31", "0000-01-01", "2026-00-10",
  "2026-13-10", "2026-01-00", "22/12/2026", "2026-12-22T00:00:00Z", 0, false, {}, []]) {
  test("data inválida não é convertida: " + JSON.stringify(value), () => {
    assert.match(library().result.formatDate(value), /não reconhecido/);
  });
}
test("data ausente tem rótulo próprio e não recebe data atual", () => {
  const r = library().result;
  for (const value of [undefined, null, "", "  "]) assert.equal(r.formatDate(value, "Sem atualização"), "Sem atualização");
});
for (const [value, expected] of [[0, "0"], [1234.5, "1.234,5"],
  ["1234.567890123456789", "1.234,567890123456789"], ["1.2300", "1,2300"],
  [1e-8, "0,00000001"], ["1000000000000000000000000.001", "1.000.000.000.000.000.000.000.000,001"],
  [1.2345678901234567, "1,2345678901234567"]]) {
  test("número pt-BR sem arredondamento: " + value, () => assert.equal(library().result.formatNumber(value), expected));
}
for (const value of [true, false, NaN, Infinity, -1, "1,5", "1.234,5", "1e3", "-2", "001", {}, [], 9007199254740992]) {
  test("número incompatível é explícito: " + String(value), () => assert.match(library().result.formatNumber(value), /não reconhecido/));
}
test("zero difere de ausência e contagem não aceita fração não nula", () => {
  const r = library().result;
  assert.equal(r.formatNumber(0), "0");
  assert.equal(r.formatNumber(null), "Não informado pela fonte");
  assert.equal(r.formatNumber("0.000", { integer: true }), "0");
  assert.match(r.formatNumber(0.1, { integer: true }), /não reconhecido/);
});
test("UF é exibida como sigla, com ausência e erro explícitos", () => {
  const r = library().result;
  assert.equal(r.formatUF(" go "), "GO");
  assert.equal(r.formatUF(null), "Não informado pela fonte");
  assert.match(r.formatUF("Goiás"), /não reconhecido/);
});
test("modelo válido apresenta apenas campos permitidos e metadados separados", () => {
  const model = library().result.createPresentation(fixture(), CODE);
  assert.equal(model.groups.length, 5);
  assert.equal(item(model, "Código CAR"), CODE);
  assert.equal(item(model, "Área declarada (hectares)"), "1.234,567890123456789");
  assert.equal(item(model, "Número de módulos fiscais"), "0");
  assert.equal(item(model, "Número de retificações"), "0");
  assert.equal(item(model, "Última atualização deste cadastro"), "Data de atualização não informada");
  assert.equal(item(model, "Referência ou atualização da base"), "01/12/2026");
  assert.equal(item(model, "Obtenção ou consulta dos dados"), "22/12/2026");
  assert.match(model.natureText, /sintéticos/);
});
test("dados pessoais, ID técnico e geometria não são lidos ou apresentados", () => {
  const record = fixture();
  for (const field of ["id", "cpf", "cnpj", "proprietario", "contato", "the_geom"]) {
    Object.defineProperty(record, field, { enumerable: true, get() { throw Error("Campo proibido"); } });
  }
  Object.defineProperty(record.provenance, "url", { get() { throw Error("Link não deve ser lido"); } });
  assert.equal(library().result.createPresentation(record, CODE).code, CODE);
});
for (const record of [null, [], "cadastro", {}, { id: 7 }, { cod_imovel: "inválido" },
  fixture({ cod_imovel: OTHER }), fixture({ cod_estado: "DF" }),
  fixture({ provenance: "fonte" }), fixture({ provenance: [] }), fixture({ provenance: "" })]) {
  test("estrutura ou identidade incompatível não produz modelo: " + typeof record, () => {
    assert.throws(() => library().result.createPresentation(record, CODE));
  });
}
test("não permite apresentação sem código de consulta válido", () => {
  assert.throws(() => library().result.createPresentation(fixture(), undefined));
});
test("campos opcionais ausentes são apresentáveis sem inventar valores", () => {
  const model = library().result.createPresentation({ cod_imovel: CODE }, CODE);
  assert.equal(item(model, "Município"), "Não informado pela fonte");
  assert.equal(item(model, "Situação cadastral"), "Situação não identificada");
  assert.equal(item(model, "Fonte cadastral"), "Fonte não informada");
  assert.match(model.natureText, /não informada ou não confirmada/);
});
for (const [code, label] of [["AT", "Ativo"], ["PE", "Pendente"], ["SU", "Suspenso"], ["CA", "Cancelado"]]) {
  test("domínio conhecido, sem inferir regularidade: " + code, () => {
    const model = library().result.createPresentation(fixture({ ind_status: code }), CODE);
    assert.equal(item(model, "Situação cadastral"), `${label} (${code})`);
    assert.equal(item(model, "Condição no fluxo de análise"), "Condição sintética sem interpretação ambiental");
  });
}
test("status e tipo desconhecidos são neutros e não acessam prototype", () => {
  const model = library().result.createPresentation(fixture({ ind_status: "__proto__", ind_tipo: "ZZ" }), CODE);
  assert.match(item(model, "Situação cadastral"), /Situação não identificada/);
  assert.match(item(model, "Tipo de imóvel"), /Tipo não identificado/);
});
for (const [code, label] of [["IRU", "Imóvel rural"], ["AST", "Assentamento"], ["PCT", "Território tradicional"]]) {
  test("tipo documentado: " + code, () => assert.equal(item(library().result.createPresentation(
    fixture({ ind_tipo: code }), CODE), "Tipo de imóvel"), `${label} (${code})`));
}
test("hectares exigem unidade explícita e área zero permanece zero", () => {
  const r = library().result;
  const record = fixture({ num_area: 0 });
  assert.equal(item(r.createPresentation(record, CODE), "Área declarada (hectares)"), "0");
  delete record.provenance.areaUnit;
  const model = r.createPresentation(record, CODE);
  assert.equal(item(model, "Área informada (unidade não confirmada)"), "0");
  assert.equal(item(model, "Área declarada (hectares)"), undefined);
});
test("origem oficial só é informada como declaração quando metadados mínimos existem", () => {
  const record = fixture();
  record.provenance.nature = "official";
  const r = library().result;
  assert.match(r.createPresentation(record, CODE).natureText, /procedência não autenticada/);
  delete record.provenance.sourceName;
  const incomplete = r.createPresentation(record, CODE);
  assert.match(incomplete.natureText, /não confirmada/);
  assert.ok(incomplete.notes.some(x => x.includes("faltam metadados")));
});
test("campos malformados e limitações inesperadas ficam explícitos", () => {
  const record = fixture({ municipio: {}, dat_atuali: "2026-02-30", num_area: false });
  record.provenance.limitations = "texto em lugar de lista";
  const model = library().result.createPresentation(record, CODE);
  assert.match(item(model, "Município"), /não reconhecido/);
  assert.match(item(model, "Última atualização deste cadastro"), /não reconhecido/);
  assert.ok(model.notes.some(x => x.includes("Alguns valores")));
  assert.ok(model.notes.some(x => x.includes("não puderam ser apresentadas")));
});
test("lista de limitações vazia não declara ausência de limitações", () => {
  const record = fixture(); record.provenance.limitations = [];
  assert.ok(library().result.createPresentation(record, CODE).notes.some(x => x.includes("não informadas")));
});
test("textos não confiáveis são somente strings no modelo permitido", () => {
  const value = '<img src=x onerror="alert(1)">';
  const model = library().result.createPresentation(fixture({ municipio: value }), CODE);
  assert.equal(item(model, "Município"), value); // A segurança de DOM é verificada no navegador.
});
test("falha síncrona do onResult não é falha de comunicação nem sucesso", async () => {
  const events = [];
  const c = library().search.createController({ isOnline: () => true, onState: e => events.push(e.state),
    service: async () => ({ kind: "found", record: fixture() }), onResult: () => { throw Error("private-render-test"); } });
  await c.submit(CODE);
  assert.equal(events.at(-1), "unexpected-response");
  assert.ok(!events.includes("success") && !events.includes("communication-error"));
});
test("consumidor pode recusar modelo sem gerar sucesso", async () => {
  const c = library().search.createController({ isOnline: () => true,
    service: async () => ({ kind: "found", record: fixture() }), onResult: () => false });
  assert.equal((await c.submit(CODE)).state, "unexpected-response");
});
test("consumidor assíncrono fora do contrato não gera rejeição não tratada", async () => {
  const c = library().search.createController({ isOnline: () => true,
    service: async () => ({ kind: "found", record: fixture() }), onResult: async () => { throw Error("private-render-test"); } });
  assert.equal((await c.submit(CODE)).state, "unexpected-response");
  await new Promise(setImmediate);
});
test("cancelamento dentro do consumidor não é sobrescrito por sucesso tardio", async () => {
  const events = [];
  const c = library().search.createController({ isOnline: () => true, onState: e => events.push(e.state),
    service: async () => ({ kind: "found", record: fixture() }), onResult: () => { c.cancel(); return true; } });
  assert.equal((await c.submit(CODE)).ignored, true);
  assert.equal(events.at(-1), "initial");
});
