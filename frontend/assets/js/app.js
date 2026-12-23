"use strict";

(() => {
  const connectionStatus = document.getElementById("connection-status");
  const apiStatus = document.getElementById("api-status");
  const offlineStatus = document.getElementById("offline-status");
  const checkButton = document.getElementById("check-api");
  let checkingApi = false;

  function updateConnectionStatus() {
    connectionStatus.textContent = navigator.onLine
      ? "O navegador informa que há uma conexão disponível."
      : "O navegador informa que não há conexão disponível.";
    connectionStatus.dataset.state = navigator.onLine ? "available" : "unavailable";
  }

  async function checkApi() {
    if (checkingApi) return;
    checkingApi = true;
    checkButton.disabled = true;
    checkButton.setAttribute("aria-busy", "true");
    apiStatus.textContent = "Verificando o acesso ao serviço…";
    apiStatus.dataset.state = "checking";
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 5000);

    try {
      const response = await fetch("/api/v1/health", {
        cache: "no-store",
        headers: { Accept: "application/json" },
        signal: controller.signal,
        redirect: "error",
      });
      if (!response.ok || !response.headers.get("content-type")?.includes("application/json")) {
        throw new Error("Resposta inesperada.");
      }
      const payload = await response.json();
      if (
        payload?.status !== "ok" ||
        payload?.service !== "car-facil-api" ||
        typeof payload?.version !== "string" ||
        !/^\d+\.\d+\.\d+$/.test(payload.version)
      ) {
        throw new Error("Formato de resposta inesperado.");
      }
      apiStatus.textContent = `Serviço disponível. Versão ${payload.version}. Isso não verifica o banco de dados.`;
      apiStatus.dataset.state = "available";
    } catch {
      apiStatus.textContent = "Não foi possível confirmar o acesso ao serviço. Verifique a conexão ou tente novamente mais tarde.";
      apiStatus.dataset.state = "unavailable";
    } finally {
      window.clearTimeout(timeout);
      checkButton.disabled = false;
      checkButton.removeAttribute("aria-busy");
      checkingApi = false;
    }
  }

  async function prepareOfflineAccess() {
    if (!("serviceWorker" in navigator) || !window.isSecureContext) {
      offlineStatus.textContent = "O acesso sem internet não está disponível neste navegador ou endereço. O uso online continua possível.";
      return;
    }
    try {
      const registration = await navigator.serviceWorker.register("/service-worker.js", {
        scope: "/",
        updateViaCache: "none",
      });
      const showReady = () => {
        offlineStatus.textContent = "O suporte inicial ao acesso sem internet está ativo neste navegador. Apenas os recursos básicos da interface são salvos.";
      };
      if (registration.active) {
        showReady();
      } else {
        offlineStatus.textContent = "Preparando os recursos básicos para um próximo acesso sem internet…";
        const worker = registration.installing || registration.waiting;
        if (worker) {
          worker.addEventListener("statechange", () => {
            if (worker.state === "activated") showReady();
            if (worker.state === "redundant") {
              offlineStatus.textContent = "Não foi possível preparar o acesso sem internet. Tente recarregar a página quando houver conexão.";
            }
          });
        }
      }
    } catch {
      offlineStatus.textContent = "Não foi possível preparar o acesso sem internet. Você pode continuar usando a página enquanto houver conexão.";
    }
  }

  checkButton.hidden = false;
  checkButton.addEventListener("click", checkApi);
  window.addEventListener("online", () => {
    updateConnectionStatus();
    checkApi();
  });
  window.addEventListener("offline", () => {
    updateConnectionStatus();
    checkApi();
  });
  updateConnectionStatus();
  if (typeof CarFacilSearch !== "undefined") {
    const form = document.getElementById("car-search-form");
    const input = document.getElementById("car-code");
    const view = typeof CarFacilResult !== "undefined" ? CarFacilResult.createView(
      document.getElementById("cadastral-result"), { returnFocus: () => input.focus() },
    ) : null;
    let territorial = null;
    try {
      if (typeof CarFacilMap !== "undefined") {
        territorial = CarFacilMap.createController({
          view: CarFacilMap.createView(document.getElementById("cadastral-map"), {
            returnFocus: () => input.focus(),
          }),
          isCurrent: (id) => !document.getElementById("cadastral-result").hidden &&
            CarFacilSearch.validateCarCode(input.value).code === id,
        });
      }
    } catch { /* Falha do componente de mapa não interrompe formulário ou saúde. */ }
    CarFacilSearch.bindForm(form, {
      onState: ({ state }) => {
        if (state !== "success") {
          view?.clear();
          try { territorial?.clear(); } catch { /* Limitar a falha ao mapa. */ }
        }
      },
      onResult: (record, context) => {
        const current = CarFacilSearch.validateCarCode(input.value);
        if (!view || !current.valid || current.code !== context.code) {
          throw new Error("Resultado não pode ser apresentado para esta consulta.");
        }
        const shown = view.show(record, context);
        try {
          territorial?.select(context.code);
          // Sem requisição geométrica enquanto a #20 estiver indisponível.
          territorial?.unavailable();
        } catch { /* A apresentação cadastral válida permanece utilizável. */ }
        return shown;
      },
    });
  }
  checkApi();
  prepareOfflineAccess();
})();
