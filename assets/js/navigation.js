const pageTitles = {
  overview: "Обзор",
  analytics: "Динамика",
  data: "Данные",
  map: "Карта"
};

function pageForPath(pathname) {
  const path = pathname.replace(/\/+$/, "") || "/";
  if (path === "/analytics") return "analytics";
  if (path === "/data") return "data";
  if (path === "/map") return "map";
  return "overview";
}

function activatePage(page) {
  const activePage = pageTitles[page] ? page : "overview";
  document.documentElement.dataset.page = activePage;
  document.querySelectorAll("[data-page-link]").forEach((link) => {
    if (link.dataset.pageLink === activePage) {
      link.setAttribute("aria-current", "page");
    } else {
      link.removeAttribute("aria-current");
    }
  });
  document.title = `${pageTitles[activePage]} | Водоконтроль`;
}

function notifyPageChange() {
  window.dispatchEvent(new Event("waterdashboard:pagechange"));
}

function scrollToTop() {
  const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ? "auto"
    : "smooth";
  window.scrollTo({ top: 0, behavior });
}

document.querySelectorAll(".primary-nav a, .brand").forEach((link) => {
  link.addEventListener("click", (event) => {
    if (
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      link.target === "_blank"
    ) {
      return;
    }

    const destination = new URL(link.href, window.location.href);
    if (destination.origin !== window.location.origin) return;

    event.preventDefault();
    if (destination.pathname !== window.location.pathname) {
      window.history.pushState(null, "", destination.pathname);
      activatePage(pageForPath(destination.pathname));
      notifyPageChange();
    }
    scrollToTop();
  });
});

window.addEventListener("popstate", () => {
  activatePage(pageForPath(window.location.pathname));
  notifyPageChange();
});

activatePage(pageForPath(window.location.pathname));
