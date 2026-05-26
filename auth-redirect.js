const REDIRECT_STORAGE_KEY = "odyviaPostLoginRedirect";
const AUTH_PAGES = new Set(["login.html", "signup.html", "forgot.html"]);

function basename(pathname) {
  const value = String(pathname || "").split("/").pop();
  return value || "index.html";
}

function normalizeRoute(route) {
  if (!route) return null;

  try {
    const url = new URL(route, window.location.origin);
    if (url.origin !== window.location.origin) return null;

    const file = basename(url.pathname).toLowerCase();
    if (!file.endsWith(".html")) return null;
    if (AUTH_PAGES.has(file)) return null;

    return `${file}${url.search}${url.hash}`;
  } catch (error) {
    return null;
  }
}

function getCurrentRoute() {
  return normalizeRoute(`${window.location.pathname}${window.location.search}${window.location.hash}`) || "index.html";
}

function storePostLoginRoute(route = getCurrentRoute()) {
  const normalized = normalizeRoute(route);
  if (!normalized) {
    sessionStorage.removeItem(REDIRECT_STORAGE_KEY);
    return null;
  }

  sessionStorage.setItem(REDIRECT_STORAGE_KEY, normalized);
  return normalized;
}

function peekPostLoginRoute() {
  return normalizeRoute(sessionStorage.getItem(REDIRECT_STORAGE_KEY));
}

function consumePostLoginRoute(fallback = "profile.html") {
  const storedRoute = sessionStorage.getItem(REDIRECT_STORAGE_KEY);
  sessionStorage.removeItem(REDIRECT_STORAGE_KEY);
  return normalizeRoute(storedRoute) || normalizeRoute(fallback) || "profile.html";
}

function redirectToLogin(route = getCurrentRoute()) {
  storePostLoginRoute(route);
  window.location.replace("login.html");
}

export {
  consumePostLoginRoute,
  getCurrentRoute,
  peekPostLoginRoute,
  redirectToLogin,
  storePostLoginRoute,
};
