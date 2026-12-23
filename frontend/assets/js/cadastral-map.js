"use strict";

// Apresentação local; obtenção de geometria e contrato HTTP pertencem à #20.
const CarFacilMap = (() => {
  const LIMITS = Object.freeze({ positions: 20000, rings: 512, polygons: 128, latitude: 85 });
  const STYLE = Object.freeze({ color: "#235b3b", weight: 3, fillColor: "#487a4d", fillOpacity: 0.18 });
  const MESSAGES = Object.freeze({
    initial: "Nenhum imóvel consultado.",
    "not-requested": "A geometria deste imóvel ainda não foi solicitada.",
    loading: "Carregando o limite territorial…",
    available: "Limite territorial disponível. A representação não valida os limites do imóvel.",
    missing: "A fonte não forneceu uma geometria para este imóvel. As informações cadastrais continuam disponíveis.",
    invalid: "A geometria recebida é inválida ou não é suportada nesta visualização.",
    unavailable: "O serviço de geometria ainda não está disponível. As informações cadastrais continuam disponíveis.",
    "library-unavailable": "Não foi possível carregar a biblioteca do mapa. As informações cadastrais continuam disponíveis.",
    "render-error": "Não foi possível desenhar o limite territorial. As informações cadastrais continuam disponíveis.",
  });
  const owners = new WeakMap();
  const object = (v) => v !== null && typeof v === "object" && !Array.isArray(v);
  const identifier = (v) => typeof v === "string" && v.length > 0 && v.length <= 128 && v.trim() === v;
  const text = (v, missing) => typeof v === "string" && v.trim() && v.length <= 1000 ? v.trim() : missing;

  function validateGeometry(input) {
    function reject(reason) { throw new Error(reason); }
    try {
      if (!object(input) || input.crs != null) reject("structure");
      const geometry = input.type === "Feature" ? input.geometry : input;
      if (!object(geometry) || geometry.crs != null) reject("structure");
      if (!["Polygon", "MultiPolygon"].includes(geometry.type)) reject("type");
      const polygons = geometry.type === "Polygon" ? [geometry.coordinates] : geometry.coordinates;
      if (!Array.isArray(polygons) || !polygons.length) reject("empty");
      if (polygons.length > LIMITS.polygons) reject("complexity");
      let positions = 0, rings = 0;
      let west = Infinity, south = Infinity, east = -Infinity, north = -Infinity;
      const coordinates = Array.from(polygons, (polygon) => {
        if (!Array.isArray(polygon) || !polygon.length) reject("empty");
        rings += polygon.length;
        if (rings > LIMITS.rings) reject("complexity");
        return Array.from(polygon, (ring) => {
          if (!Array.isArray(ring) || ring.length < 4) reject("ring");
          positions += ring.length;
          if (positions > LIMITS.positions) reject("complexity");
          const clean = Array.from(ring, (position, index) => {
            if (!Array.isArray(position) || position.length !== 2 ||
              !Array.from(position).every((v) => typeof v === "number" && Number.isFinite(v))) reject("coordinate");
            const [lon, lat] = position;
            if (lon < -180 || lon > 180 || lat < -90 || lat > 90) reject("coordinate");
            // Recorte conservador para o Web Mercator, sem reprojetar ou recortar polígonos.
            if (Math.abs(lat) > LIMITS.latitude) reject("latitude");
            if (index && Math.abs(lon - ring[index - 1][0]) > 180) reject("antimeridian");
            west = Math.min(west, lon); east = Math.max(east, lon);
            south = Math.min(south, lat); north = Math.max(north, lat);
            return [lon, lat];
          });
          const first = clean[0], last = clean.at(-1);
          if (first[0] !== last[0] || first[1] !== last[1]) reject("ring");
          if (new Set(clean.map((p) => p.join(","))).size < 3) reject("ring");
          return clean;
        });
      });
      if (east - west > 180) reject("antimeridian");
      if (west === east || south === north) reject("extent");
      return { valid: true, geometry: { type: geometry.type,
        coordinates: geometry.type === "Polygon" ? coordinates[0] : coordinates },
      bounds: { west, south, east, north }, positions, rings };
    } catch (error) {
      return { valid: false, reason: error.message };
    }
  }

  function date(value) {
    if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return "Data não informada ou não reconhecida";
    const [year, month, day] = value.split("-").map(Number);
    const leap = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
    const days = [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
    if (year < 1 || month < 1 || month > 12 || day < 1 || day > days[month - 1]) return "Data não informada ou não reconhecida";
    return value.split("-").reverse().join("/");
  }

  function createPresentation(packet, expectedId) {
    if (!object(packet) || !identifier(expectedId) || packet.id !== expectedId ||
      !object(packet.provenance) || !["EPSG:4326", "OGC:CRS84"].includes(packet.provenance.crs)) {
      throw new Error("Identificação ou referência espacial incompatível.");
    }
    const feature = packet.geojson;
    if (feature?.type === "Feature" && feature.id !== undefined && feature.id !== expectedId) {
      throw new Error("Identificação da Feature incompatível.");
    }
    const checked = validateGeometry(feature);
    if (!checked.valid) throw new Error("Geometria não suportada.");
    const p = packet.provenance;
    const source = text(p.sourceName, "");
    const referenced = !date(p.referenceDate).startsWith("Data não");
    const nature = p.nature === "synthetic" ? "Dados sintéticos; não representam imóvel real." :
      p.nature === "official" && source && referenced ? "Informados como oficiais pelo serviço; procedência não autenticada pelo CAR Fácil." :
        "Natureza dos dados não informada ou não confirmada.";
    return { geometry: checked.geometry, bounds: checked.bounds,
      description: `Identificação: ${expectedId}. ${nature} Fonte: ${text(p.sourceName, "Não informada")} ` +
        `Referência da base: ${date(p.referenceDate)}. Obtenção: ${date(p.obtainedDate)}. ` +
        `Referência espacial informada: ${p.crs}, longitude/latitude.`,
    };
  }

  function createView(section, { leaflet = () => globalThis.L, observe = globalThis.ResizeObserver,
    returnFocus = () => {} } = {}) {
    if (!section) throw new Error("Seção do mapa ausente.");
    owners.get(section)?.destroy();
    const viewport = section.querySelector("[data-map-viewport]");
    const display = section.querySelector("[data-map-display]");
    const status = section.querySelector("[data-map-status]");
    const origin = section.querySelector("[data-map-origin]");
    const refitButton = section.querySelector("[data-map-refit]");
    const inButton = section.querySelector("[data-map-zoom-in]");
    const outButton = section.querySelector("[data-map-zoom-out]");
    if ([viewport, display, status, origin, refitButton, inButton, outButton].some((v) => !v)) {
      throw new Error("Estrutura do mapa incompleta.");
    }
    const win = section.ownerDocument.defaultView;
    let map = null, layerGroup = null, bounds = null, observer = null, destroyed = false;
    function release() {
      const focused = display.contains(section.ownerDocument.activeElement);
      observer?.disconnect(); observer = null;
      win.removeEventListener("resize", resize);
      display.hidden = true;
      origin.textContent = "";
      refitButton.disabled = true; inButton.disabled = true; outButton.disabled = true;
      try { map?.remove(); } catch { /* Manter a falha isolada da apresentação cadastral. */ }
      finally { map = null; layerGroup = null; bounds = null; viewport.replaceChildren(); }
      if (focused) returnFocus();
    }
    function setState(state) {
      if (destroyed) return false;
      release();
      section.hidden = state === "initial";
      status.dataset.state = state;
      status.textContent = MESSAGES[state] || MESSAGES.invalid;
      return true;
    }
    function fail() { setState("render-error"); }
    function updateZoom() {
      if (!map) return;
      inButton.disabled = map.getZoom() >= map.getMaxZoom();
      outButton.disabled = map.getZoom() <= map.getMinZoom();
    }
    function resize() {
      if (!map) return;
      // Reenquadrar após mudanças de layout evita cortar o limite em telas estreitas.
      refit();
    }
    function refit() {
      if (!map || !bounds) return false;
      try {
        map.invalidateSize({ pan: false, animate: false });
        map.fitBounds(bounds, { padding: [24, 24], maxZoom: 16, animate: false });
        updateZoom();
        return true;
      } catch { fail(); return false; }
    }
    function zoomIn() { try { map?.zoomIn(1, { animate: false }); } catch { fail(); } }
    function zoomOut() { try { map?.zoomOut(1, { animate: false }); } catch { fail(); } }
    function show(packet, { id } = {}) {
      if (destroyed) return false;
      setState("not-requested");
      let model;
      try { model = createPresentation(packet, id); } catch { setState("invalid"); return false; }
      let L;
      try { L = leaflet(); } catch { setState("library-unavailable"); return false; }
      if (L?.version !== "1.9.4") { setState("library-unavailable"); return false; }
      try {
        section.hidden = false; display.hidden = false;
        map = L.map(viewport, { minZoom: 0, maxZoom: 18, zoomControl: false, attributionControl: false,
          keyboard: true, scrollWheelZoom: false, dragging: !L.Browser.mobile, touchZoom: true,
          doubleClickZoom: false, boxZoom: false, inertia: false, zoomAnimation: false,
          fadeAnimation: false, markerZoomAnimation: false, maxBoundsViscosity: 1,
          maxBounds: [[-85, -180], [85, 180]],
        });
        // Grupo reservado ao imóvel consultado; outras camadas não são implementadas nesta etapa.
        layerGroup = L.featureGroup().addTo(map);
        const layer = L.geoJSON(model.geometry, { style: { ...STYLE }, interactive: false });
        bounds = layer.getBounds();
        if (!bounds.isValid()) throw new Error("Extensão indisponível.");
        layerGroup.addLayer(layer);
        L.control.scale({ metric: true, imperial: false, maxWidth: 100 }).addTo(map);
        map.on("zoomend", updateZoom);
        if (!refit()) return false;
        origin.textContent = model.description;
        refitButton.disabled = false;
        status.dataset.state = "available"; status.textContent = MESSAGES.available;
        win.addEventListener("resize", resize);
        if (observe) { observer = new observe(resize); observer.observe(viewport); }
        return true;
      } catch { fail(); return false; }
    }
    function clear() { return setState("initial"); }
    function destroy() {
      if (destroyed) return;
      clear(); destroyed = true;
      refitButton.removeEventListener("click", refit);
      inButton.removeEventListener("click", zoomIn); outButton.removeEventListener("click", zoomOut);
      if (owners.get(section) === api) owners.delete(section);
    }
    const api = Object.freeze({ show, clear, setState, refit, destroy });
    refitButton.addEventListener("click", refit);
    inButton.addEventListener("click", zoomIn); outButton.addEventListener("click", zoomOut);
    clear(); owners.set(section, api);
    return api;
  }

  function createController({ view, isCurrent = () => true }) {
    let current = null, active = null, destroyed = false;
    function clear() { active = null; current = null; view.clear(); }
    function select(id) {
      if (destroyed) return false;
      clear();
      if (!identifier(id)) return false;
      current = id; view.setState("not-requested");
      return true;
    }
    function begin() {
      if (destroyed || !current) return null;
      if (!isCurrent(current)) { clear(); return null; }
      active = Object.freeze({ id: current });
      view.setState("loading");
      return active;
    }
    function receive(ticket, response) {
      if (destroyed || !ticket || ticket !== active) return { ignored: true };
      if (!isCurrent(current)) { clear(); return { ignored: true }; }
      active = null;
      if (response?.id !== undefined && response.id !== current) {
        view.setState("invalid"); return { state: "invalid" };
      }
      if (response?.kind === "missing") { view.setState("missing"); return { state: "missing" }; }
      if (response?.kind === "unavailable") { view.setState("unavailable"); return { state: "unavailable" }; }
      if (response?.kind !== "available" || response.id !== current) {
        view.setState("invalid"); return { state: "invalid" };
      }
      return { shown: view.show(response, { id: current }) };
    }
    function unavailable() {
      if (destroyed || !current) return;
      active = null; view.setState("unavailable");
    }
    function destroy() { if (!destroyed) { clear(); view.destroy(); destroyed = true; } }
    return Object.freeze({ select, begin, receive, unavailable, clear, destroy });
  }

  return Object.freeze({ LIMITS, validateGeometry, createPresentation, createView, createController });
})();
