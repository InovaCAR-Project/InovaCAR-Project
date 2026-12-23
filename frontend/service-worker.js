"use strict";

const CACHE_PREFIX = "car-facil-shell-";
// Revisão visual independente da versão 0.1.0 da API.
const CACHE_NAME = `${CACHE_PREFIX}v0.1.0-ui.4`;
const ESSENTIAL_PATHS = [
  "/",
  "/offline.html",
  "/assets/css/main.css",
  "/assets/js/app.js",
  "/assets/js/cadastral-search.js",
  "/assets/js/cadastral-result.js",
  "/assets/js/cadastral-map.js",
  "/assets/vendor/leaflet/leaflet.js",
  "/assets/vendor/leaflet/leaflet.css",
  "/assets/vendor/leaflet/images/layers.png",
  "/assets/vendor/leaflet/images/layers-2x.png",
  "/assets/vendor/leaflet/images/marker-icon.png",
  "/assets/vendor/leaflet/images/marker-icon-2x.png",
  "/assets/vendor/leaflet/images/marker-shadow.png",
  "/manifest.webmanifest",
  "/assets/icons/icon.svg",
  "/assets/icons/icon-192.png",
  "/assets/icons/icon-512.png",
];
const essentialPaths = new Set(ESSENTIAL_PATHS);

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      cache.addAll(ESSENTIAL_PATHS.map((path) => new Request(path, {
        cache: "reload",
        credentials: "same-origin",
        redirect: "error",
      })))
    )
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names
      .filter((name) => name.startsWith(CACHE_PREFIX) && name !== CACHE_NAME)
      .map((name) => caches.delete(name)));
    await self.clients.claim();
  })());
});

function canCache(response) {
  return response.ok && response.type === "basic" && !response.redirected;
}

async function readCached(path) {
  try {
    return await (await caches.open(CACHE_NAME)).match(path);
  } catch {
    return undefined;
  }
}

async function saveResponse(path, response) {
  try {
    await (await caches.open(CACHE_NAME)).put(path, response.clone());
  } catch {
    // Falta de espaço ou bloqueio do cache não deve interromper o acesso online.
  }
}

async function navigate(request, url) {
  try {
    const response = await fetch(request, { redirect: "error" });
    if (url.pathname === "/" && !url.search && canCache(response)) {
      await saveResponse("/", response);
    }
    return response;
  } catch {
    const savedPage = url.pathname === "/" && !url.search
      ? await readCached("/")
      : null;
    return savedPage || await readCached("/offline.html") || Response.error();
  }
}

async function loadAsset(request) {
  const savedAsset = await readCached(request);
  if (savedAsset) return savedAsset;
  try {
    const response = await fetch(request, { redirect: "error" });
    if (canCache(response)) await saveResponse(request, response);
    return response;
  } catch {
    return Response.error();
  }
}

self.addEventListener("fetch", (event) => {
  const request = event.request;
  const url = new URL(request.url);
  if (
    request.method !== "GET" ||
    url.origin !== self.location.origin ||
    url.pathname === "/api" || url.pathname.startsWith("/api/")
  ) return;

  if (request.mode === "navigate") {
    event.respondWith(navigate(request, url));
  } else if (!url.search && essentialPaths.has(url.pathname)) {
    event.respondWith(loadAsset(request));
  }
});
