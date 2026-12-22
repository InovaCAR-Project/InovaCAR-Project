"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const source = fs.readFileSync(path.join(__dirname, "../../frontend/assets/js/cadastral-search.js"), "utf8");
const CODE = "GO-0000000-" + "A1GZ".repeat(8); // Estritamente sintético; não é cadastro.
const DOTTED = "GO-0000000-" + Array(8).fill("A1GZ").join(".");

function library() {
  const context = vm.createContext({ AbortController, setTimeout, clearTimeout });
  vm.runInContext(source, context);
  return vm.runInContext("CarFacilSearch", context);
}
function setup(options = {}) {
  const events = [], records = [];
  const controller = library().createController({ isOnline: () => true,
    onState: (event) => events.push(event), onResult: (record) => records.push(record), ...options });
  return { controller, events, records, last: () => events.at(-1) };
}

for (const [name, value] of [
  ["sem pontos", CODE], ["com pontos", DOTTED], ["minúsculas", CODE.toLowerCase()],
  ["espaços nas bordas", " \n" + DOTTED.toLowerCase() + "\t "],
]) {
  test("normaliza código " + name, () => {
    const result = library().validateCarCode(value);
    assert.equal(result.valid, true);
    assert.equal(result.code, CODE);
  });
}
test("aceita todas as UFs, sem limitar a DF ou validar cobertura", () => {
  for (const uf of "AC AL AM AP BA CE DF ES GO MA MG MS MT PA PB PE PI PR RJ RN RO RR RS SC SE SP TO".split(" ")) {
    assert.equal(library().validateCarCode(CODE.replace("GO", uf)).valid, true);
  }
});
for (const [name, value] of [
  ["vazio", ""], ["somente espaços", " \t"], ["tipo ausente", undefined], ["número", 42],
  ["UF desconhecida", CODE.replace("GO", "ZZ")], ["município curto", CODE.replace("0000000", "000000")],
  ["município com letra", CODE.replace("0000000", "000000A")],
  ["sufixo curto", CODE.slice(0, -1)], ["sufixo longo", CODE + "A"],
  ["hífen Unicode", CODE.replace("-", "–")], ["espaço interno", CODE.replace("-", "- ")],
  ["ponto deslocado", DOTTED.replace("A1GZ.", "A1.GZ")],
  ["pontuação arbitrária", CODE + "/"], ["HTML", "<script>alert(1)</script>"],
  ["letra não ASCII", CODE.replace("A", "Á")], ["expansão Unicode", CODE.replace("A1", "ß")],
  ["muito longo", "A".repeat(10000)], ["limite bruto", " ".repeat(129) + CODE],
  ["quebra interna", CODE.replace("-", "-\n")],
]) {
  test("recusa entrada " + name, () => {
    const result = library().validateCarCode(value);
    assert.equal(result.valid, false);
    assert.equal(typeof result.message, "string");
    assert.ok(result.message.length);
  });
}
test("normalização isolada é determinística e não avalia existência", () => {
  assert.equal(library().normalizeCarCode(" go-abc "), "GO-ABC");
  assert.equal(library().normalizeCarCode(" " + DOTTED.toLowerCase() + " "), CODE);
  assert.equal(library().normalizeCarCode(null), "");
});
test("serviço padrão informa indisponibilidade sem fetch ou cadastro simulado", async () => {
  const s = setup();
  await s.controller.submit(CODE);
  assert.deepEqual(s.events.map(e => e.state), ["initial", "validating", "loading", "unavailable"]);
  assert.equal(s.records.length, 0);
  assert.match(s.last().message, /Nenhum cadastro foi consultado/);
});
test("entrada inválida não chama serviço", async () => {
  let calls = 0;
  const s = setup({ service: () => { calls += 1; } });
  await s.controller.submit("");
  assert.equal(s.last().state, "invalid");
  assert.equal(calls, 0);
});
test("sem conexão não chama serviço e não produz não encontrado", async () => {
  let calls = 0;
  const s = setup({ isOnline: () => false, service: () => { calls += 1; } });
  await s.controller.submit(CODE);
  assert.equal(s.last().state, "offline");
  assert.equal(calls, 0);
});
test("resposta encontrada entrega conteúdo opaco somente ao consumidor futuro", async () => {
  const record = { syntheticTestOnly: true };
  let request;
  const s = setup({ service: async (r) => { request = r; return { kind: "found", record }; } });
  await s.controller.submit(DOTTED.toLowerCase());
  assert.equal(request.code, CODE);
  assert.ok(request.signal instanceof AbortSignal);
  assert.equal(s.last().state, "success");
  assert.equal(s.records[0], record);
  assert.ok(!s.last().message.includes(CODE));
});
test("não encontrado é diferente de indisponibilidade e erro", async () => {
  const s = setup({ service: async () => ({ kind: "not-found" }) });
  await s.controller.submit(CODE);
  assert.equal(s.last().state, "not-found");
  assert.match(s.last().message, /base consultada/);
});
for (const [name, response] of [
  ["nula", null], ["indefinida", undefined], ["texto", "erro privado"],
  ["sem discriminador", {}], ["tipo desconhecido", { kind: "anything" }],
  ["registro ausente", { kind: "found" }], ["registro nulo", { kind: "found", record: null }],
  ["registro array", { kind: "found", record: [] }], ["registro texto", { kind: "found", record: "<img>" }],
]) {
  test("resposta inesperada " + name + " não vira sucesso", async () => {
    const s = setup({ service: async () => response });
    await s.controller.submit(CODE);
    assert.equal(s.last().state, "unexpected-response");
    assert.equal(s.records.length, 0);
  });
}
test("exceção de comunicação não expõe detalhes internos", async () => {
  const s = setup({ service: () => { throw Error("private-test-detail"); } });
  await s.controller.submit(CODE);
  assert.equal(s.last().state, "communication-error");
  assert.ok(!JSON.stringify(s.events).includes("private-test-detail"));
});
test("perda de conexão durante requisição produz aviso offline", async () => {
  let online = true;
  const s = setup({ isOnline: () => online, service: async () => { online = false; throw Error(); } });
  await s.controller.submit(CODE);
  assert.equal(s.last().state, "offline");
});
test("envios concorrentes são ignorados e apenas um resultado é entregue", async () => {
  let resolve, calls = 0;
  const s = setup({ service: () => { calls += 1; return new Promise(r => { resolve = r; }); } });
  const first = s.controller.submit(CODE);
  await Promise.resolve();
  assert.equal(s.last().state, "loading");
  assert.equal((await s.controller.submit(CODE)).ignored, true);
  resolve({ kind: "found", record: { syntheticTestOnly: true } });
  await first;
  assert.equal(calls, 1);
  assert.equal(s.records.length, 1);
});
test("timeout aborta e resposta atrasada não substitui o estado", async () => {
  let resolve, signal;
  const s = setup({ timeoutMs: 15, service: (r) => {
    signal = r.signal; return new Promise(done => { resolve = done; });
  } });
  await s.controller.submit(CODE);
  assert.equal(s.last().state, "timeout");
  assert.equal(signal.aborted, true);
  resolve({ kind: "found", record: {} });
  await new Promise(setImmediate);
  assert.equal(s.last().state, "timeout");
  assert.equal(s.records.length, 0);
});
test("cancelamento permite nova consulta e ignora resultado antigo fora de ordem", async () => {
  let oldResolve, calls = 0;
  const s = setup({ service: () => {
    calls += 1;
    return calls === 1 ? new Promise(r => { oldResolve = r; }) : Promise.resolve({ kind: "not-found" });
  } });
  const old = s.controller.submit(CODE);
  await Promise.resolve();
  s.controller.cancel();
  await s.controller.submit(CODE);
  oldResolve({ kind: "found", record: {} });
  await old;
  assert.equal(s.last().state, "not-found");
  assert.equal(s.records.length, 0);
});
test("cancelamento anterior à chamada assíncrona não aciona o adaptador", async () => {
  let calls = 0;
  const s = setup({ service: () => { calls += 1; return { kind: "unavailable" }; } });
  const pending = s.controller.submit(CODE);
  s.controller.cancel();
  await pending;
  assert.equal(calls, 0);
  assert.equal(s.last().state, "initial");
});
