"use strict";

// Interface interna, sem URL/contrato HTTP de consulta cadastral nesta etapa.
const CarFacilSearch = (() => {
  const UFS = new Set("AC AL AM AP BA CE DF ES GO MA MG MS MT PA PB PE PI PR RJ RN RO RR RS SC SE SP TO".split(" "));
  const MESSAGES = Object.freeze({
    initial: "Preencha o código para conferir o formato. A consulta de imóveis ainda não está disponível.",
    validating: "Conferindo o formato do código…",
    loading: "Consultando. Aguarde um momento…",
    unavailable: "O formato foi aceito, mas o serviço de consulta de imóveis ainda não está disponível. Nenhum cadastro foi consultado.",
    offline: "O navegador informa que está sem conexão. Nenhuma consulta foi realizada. Tente novamente quando houver conexão.",
    "communication-error": "Não foi possível comunicar com o serviço. Tente novamente mais tarde.",
    timeout: "O serviço demorou mais que o esperado. Tente novamente mais tarde.",
    "unexpected-response": "Não foi possível compreender a resposta do serviço. Tente novamente mais tarde.",
    "not-found": "O serviço não encontrou um cadastro para este código na base consultada. Confira o código; isso não comprova ausência de inscrição no SICAR.",
    success: "Consulta concluída. As informações cadastrais estão disponíveis na área de resultados.",
  });

  function normalizeCarCode(value) {
    return typeof value === "string" ? value.trim().toUpperCase().replace(/\./g, "") : "";
  }

  function validateCarCode(value) {
    const invalid = (message) => ({ valid: false, message });
    if (typeof value !== "string" || !value.trim()) {
      return invalid("Informe o código CAR que consta no Recibo de Inscrição.");
    }
    if (value.length > 128 || value.trim().length > 50) {
      return invalid("O código está muito longo. Copie somente o número de registro no CAR do recibo.");
    }
    // Validar antes de converter caixa evita aceitar letras Unicode por expansão.
    if (!/^[a-zA-Z0-9.-]+$/.test(value.trim())) {
      return invalid("Use letras sem acentos, números e os separadores do recibo. Não coloque espaços no meio do código.");
    }
    const code = value.trim().toUpperCase();
    const match = /^([A-Z]{2})-(\d{7})-([A-Z0-9]{32}|[A-Z0-9]{4}(?:\.[A-Z0-9]{4}){7})$/.exec(code);
    if (!match || !UFS.has(match[1])) {
      return invalid("Confira o formato: sigla da UF, hífen, sete números, hífen e 32 letras ou números. Os pontos são aceitos em oito grupos de quatro caracteres.");
    }
    return { valid: true, code: normalizeCarCode(value) };
  }

  async function unavailableService() {
    return { kind: "unavailable" };
  }

  function createController({ service = unavailableService, isOnline = () => navigator.onLine,
    onState = () => {}, onResult = () => {}, timeoutMs = 10000 } = {}) {
    let active = null;
    let sequence = 0;
    function emit(state, message = MESSAGES[state]) {
      onState({ state, message });
    }
    function cancel() {
      const previous = active;
      active = null;
      sequence += 1;
      if (previous) {
        previous.cancel();
        previous.abort.abort();
        clearTimeout(previous.timer);
      }
      emit("initial");
    }
    async function submit(value) {
      if (active) return { ignored: true };
      emit("validating");
      const checked = validateCarCode(value);
      if (!checked.valid) {
        emit("invalid", checked.message);
        return { state: "invalid" };
      }
      if (!isOnline()) {
        emit("offline");
        return { state: "offline" };
      }
      const operation = { id: ++sequence, abort: new AbortController(), timer: null };
      active = operation;
      emit("loading");
      let timedOut = false;
      const cancelled = new Promise((resolve) => { operation.cancel = () => resolve({ kind: "cancelled" }); });
      const deadline = new Promise((resolve) => {
        operation.timer = setTimeout(() => {
          timedOut = true;
          resolve({ kind: "timeout" });
          operation.abort.abort();
        }, timeoutMs);
      });
      let state;
      try {
        const result = await Promise.race([
          Promise.resolve().then(() => operation.abort.signal.aborted ? { kind: "cancelled" } :
            service({ code: checked.code, signal: operation.abort.signal })),
          deadline, cancelled,
        ]);
        if (active !== operation) return { ignored: true };
        if (timedOut) state = "timeout";
        else if (result?.kind === "unavailable") state = "unavailable";
        else if (result?.kind === "not-found") state = "not-found";
        else if (result?.kind === "found" && result.record !== null &&
          typeof result.record === "object" && !Array.isArray(result.record)) {
          // Falha do consumidor/da apresentação não é falha de comunicação.
          try {
            const accepted = onResult(result.record, { code: checked.code });
            if (accepted && typeof accepted.then === "function") {
              // O consumidor de apresentação é síncrono; não deixar rejeição sem tratamento.
              Promise.resolve(accepted).catch(() => {});
              state = "unexpected-response";
            } else state = accepted === false ? "unexpected-response" : "success";
          } catch {
            state = "unexpected-response";
          }
        } else state = "unexpected-response";
      } catch {
        if (active !== operation) return { ignored: true };
        state = timedOut ? "timeout" : (!isOnline() ? "offline" : "communication-error");
      } finally {
        clearTimeout(operation.timer);
        if (active === operation) active = null;
      }
      if (sequence !== operation.id) return { ignored: true };
      emit(state);
      return { state };
    }
    emit("initial");
    return Object.freeze({ submit, cancel });
  }

  function bindForm(form, options = {}) {
    if (!form) return null;
    const input = form.querySelector("#car-code");
    const button = form.querySelector("button[type=submit]");
    const error = form.querySelector("#car-code-error");
    const status = form.querySelector("#search-status");
    const controller = createController({
      ...options,
      onResult: (record, context) => {
        const accepted = options.onResult?.(record, context);
        if (accepted && typeof accepted.then === "function") return accepted;
        return accepted === true;
      },
      onState({ state, message }) {
        const busy = state === "loading";
        const invalid = state === "invalid";
        form.dataset.state = state;
        button.disabled = busy;
        input.readOnly = busy;
        button.textContent = busy ? "Consultando…" : "Consultar CAR";
        if (busy) button.setAttribute("aria-busy", "true");
        else button.removeAttribute("aria-busy");
        input.setAttribute("aria-invalid", String(invalid));
        error.hidden = !invalid;
        error.textContent = invalid ? message : "";
        // Erro é anunciado nesta região; o texto associado ao campo explica a correção.
        status.textContent = message;
        status.className = "search-status alert";
        if (["unavailable", "offline"].includes(state)) status.classList.add("alert--warning");
        if (["invalid", "communication-error", "timeout", "unexpected-response"].includes(state)) status.classList.add("alert--error");
        if (state === "success") status.classList.add("alert--success");
        if (invalid) input.focus();
        if (typeof options.onState === "function") options.onState({ state, message });
      },
    });
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      void controller.submit(input.value);
    });
    input.addEventListener("input", () => {
      if (!input.readOnly) controller.cancel();
    });
    // Não preservar o código em uma página mantida no histórico do navegador.
    window.addEventListener("pagehide", () => {
      controller.cancel();
      input.value = "";
    });
    form.noValidate = true;
    input.disabled = false;
    button.disabled = false;
    return controller;
  }

  return Object.freeze({ normalizeCarCode, validateCarCode, createController, bindForm });
})();
