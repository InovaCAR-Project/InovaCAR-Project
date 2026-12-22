"use strict";

// Modelo de apresentação local, sujeito ao contrato futuro da #19.
const CarFacilResult = (() => {
  const MISSING = "Não informado pela fonte";
  const INVALID = "Informação indisponível: valor não reconhecido";
  const STATUS = Object.freeze({ AT: "Ativo", PE: "Pendente", SU: "Suspenso", CA: "Cancelado" });
  const TYPES = Object.freeze({ IRU: "Imóvel rural", AST: "Assentamento", PCT: "Território tradicional" });
  const object = (value) => value !== null && typeof value === "object" && !Array.isArray(value);
  const absent = (value) => value === null || value === undefined ||
    (typeof value === "string" && !value.trim());
  const text = (value) => absent(value) ? null :
    (typeof value === "string" && value.length <= 1000 ? value.trim() : undefined);

  function formatText(value, missing = MISSING) {
    const result = text(value);
    return result === null ? missing : (result === undefined ? INVALID : result);
  }

  function validDate(value) {
    if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const [year, month, day] = value.split("-").map(Number);
    const leap = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
    const days = [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
    return year >= 1 && month >= 1 && month <= 12 && day >= 1 && day <= days[month - 1];
  }

  function formatDate(value, missing = "Data não informada pela fonte") {
    if (absent(value)) return missing;
    if (!validDate(value)) return "Data indisponível: valor não reconhecido";
    const [year, month, day] = value.split("-");
    return `${day}/${month}/${year}`; // Datas civis; nenhuma conversão de fuso.
  }

  function decimal(value) {
    if (typeof value === "string") {
      const s = value.trim();
      return s.length <= 128 && /^(0|[1-9]\d*)(?:\.\d+)?$/.test(s) ? s : null;
    }
    if (typeof value !== "number" || !Number.isFinite(value) || value < 0 ||
      (Number.isInteger(value) && !Number.isSafeInteger(value))) return null;
    const s = String(value);
    if (!s.includes("e")) return s;
    const [mantissa, exponent] = s.split("e");
    const [integer, fraction = ""] = mantissa.split(".");
    const digits = integer + fraction;
    const point = integer.length + Number(exponent);
    if (point <= 0) return "0." + "0".repeat(-point) + digits;
    if (point >= digits.length) return digits + "0".repeat(point - digits.length);
    return digits.slice(0, point) + "." + digits.slice(point);
  }

  function formatNumber(value, { integer = false, missing = MISSING } = {}) {
    if (absent(value)) return missing;
    const s = decimal(value);
    if (s === null || (integer && s.includes(".") && /[1-9]/.test(s.split(".")[1]))) return INVALID;
    const [whole, fraction] = s.split(".");
    const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
    return integer || fraction === undefined ? grouped : `${grouped},${fraction}`;
  }

  function formatDomain(value, domain, unknown = "Código não identificado") {
    if (absent(value)) return MISSING;
    const raw = text(value);
    if (raw === undefined) return INVALID;
    const key = raw.toUpperCase();
    return Object.hasOwn(domain, key) ? `${domain[key]} (${key})` : `${unknown}: ${raw}`;
  }

  function formatUF(value) {
    if (absent(value)) return MISSING;
    const raw = text(value);
    return typeof raw === "string" && /^[A-Za-z]{2}$/.test(raw) ? raw.toUpperCase() : INVALID;
  }

  function createPresentation(record, expectedCode) {
    if (!object(record) || (record.provenance != null && !object(record.provenance))) {
      throw new Error("Estrutura de resultado incompatível.");
    }
    const requested = CarFacilSearch.validateCarCode(expectedCode);
    const received = CarFacilSearch.validateCarCode(record.cod_imovel);
    if (!requested.valid || !received.valid || requested.code !== received.code) {
      throw new Error("Identificação do resultado incompatível com a consulta.");
    }
    const uf = formatUF(record.cod_estado);
    if (/^[A-Z]{2}$/.test(uf) && uf !== received.code.slice(0, 2)) {
      throw new Error("UF incompatível com a identificação recebida.");
    }
    const provenance = record.provenance || {};
    const sourceName = text(provenance.sourceName);
    const nature = provenance.nature;
    let natureText = "Natureza dos dados não informada ou não confirmada";
    if (nature === "synthetic") natureText = "Dados sintéticos — não são registros oficiais";
    if (nature === "official" && sourceName && validDate(provenance.baseDate)) {
      natureText = "Informados como oficiais pelo serviço; procedência não autenticada pelo CAR Fácil";
    }
    const notes = [];
    if (nature === "official" && !(sourceName && validDate(provenance.baseDate))) {
      notes.push("O serviço indicou natureza oficial, mas faltam metadados de origem ou referência para confirmá-la na apresentação.");
    }
    if (!sourceName) notes.push("A origem não foi identificada suficientemente pelo serviço.");
    if (provenance.areaUnit !== "ha") notes.push("A unidade da área não foi confirmada como hectares pelo serviço.");
    if (absent(provenance.limitations) || (Array.isArray(provenance.limitations) && !provenance.limitations.length)) {
      notes.push("Limitações específicas não informadas pela fonte.");
    }
    else if (Array.isArray(provenance.limitations) && provenance.limitations.length <= 20 &&
      provenance.limitations.every((note) => typeof note === "string" && note.trim() && note.length <= 1000)) {
      notes.push(...provenance.limitations.map((note) => note.trim()));
    } else notes.push("As limitações recebidas não puderam ser apresentadas.");

    const area = formatNumber(record.num_area);
    const groups = [
      { title: "Identificação do imóvel", items: [
        { label: "Código CAR", value: received.code },
        { label: "Tipo de imóvel", value: formatDomain(record.ind_tipo, TYPES, "Tipo não identificado") },
      ] },
      { title: "Informações territoriais básicas", items: [
        { label: "Unidade federativa", value: uf },
        { label: "Município", value: formatText(record.municipio) },
        { label: provenance.areaUnit === "ha" ? "Área declarada (hectares)" : "Área informada (unidade não confirmada)", value: area },
        { label: "Número de módulos fiscais", value: formatNumber(record.mod_fiscal) },
      ] },
      { title: "Situação e condição cadastral", items: [
        { label: "Situação cadastral", value: absent(record.ind_status) ? "Situação não identificada" :
          formatDomain(record.ind_status, STATUS, "Situação não identificada; código recebido") },
        { label: "Condição no fluxo de análise", value: formatText(record.des_condic) },
        { label: "Número de retificações", value: formatNumber(record.num_retific, { integer: true }) },
      ] },
      { title: "Datas do cadastro", items: [
        { label: "Submissão cadastral", value: formatDate(record.dat_criaca) },
        { label: "Última atualização deste cadastro", value: formatDate(record.dat_atuali, "Data de atualização não informada") },
      ] },
      { title: "Origem e referência das informações", items: [
        { label: "Fonte cadastral", value: formatText(provenance.sourceName, "Fonte não informada") },
        { label: "Referência ou atualização da base", value: formatDate(provenance.baseDate) },
        { label: "Obtenção ou consulta dos dados", value: formatDate(provenance.obtainedDate) },
      ] },
    ];
    if (groups.some((group) => group.items.some((item) => item.value.includes("valor não reconhecido")))) {
      notes.unshift("Alguns valores recebidos não foram reconhecidos. Esses campos estão indicados como indisponíveis.");
    }
    // Retornar somente campos permitidos e formatados; nunca dados pessoais ou geometria.
    return { code: received.code, natureText, groups, notes };
  }

  function createView(section, { returnFocus = () => {} } = {}) {
    if (!section) throw new Error("Área de resultados indisponível.");
    const content = section.querySelector("[data-result-content]");
    const title = section.querySelector("#result-title");
    const doc = section.ownerDocument;
    function clear() {
      const restoreFocus = section.contains(doc.activeElement);
      section.hidden = true;
      content.replaceChildren();
      if (restoreFocus) returnFocus();
    }
    function node(tag, value, className) {
      const element = doc.createElement(tag);
      if (value !== undefined) element.textContent = value;
      if (className) element.className = className;
      return element;
    }
    function show(record, { code } = {}) {
      clear();
      try {
        const model = createPresentation(record, code);
        const fragment = doc.createDocumentFragment();
        fragment.append(node("p", model.natureText, "alert result-nature"));
        const grid = node("div", undefined, "result-grid");
        for (const group of model.groups) {
          const card = node("section", undefined, "card result-card");
          card.append(node("h3", group.title));
          const list = node("dl", undefined, "result-list");
          for (const item of group.items) {
            const pair = node("div");
            pair.append(node("dt", item.label), node("dd", item.value));
            list.append(pair);
          }
          card.append(list);
          grid.append(card);
        }
        fragment.append(grid);
        const limits = node("div", undefined, "result-limitations");
        limits.append(node("h3", "Limitações informadas"));
        const list = node("ul");
        model.notes.forEach((note) => list.append(node("li", note)));
        limits.append(list);
        fragment.append(limits);
        content.replaceChildren(fragment);
        section.hidden = false;
        title.focus();
        return true;
      } catch (error) {
        clear();
        throw error;
      }
    }
    clear();
    return Object.freeze({ show, clear });
  }

  return Object.freeze({ formatText, formatDate, formatNumber, formatUF, createPresentation, createView });
})();
