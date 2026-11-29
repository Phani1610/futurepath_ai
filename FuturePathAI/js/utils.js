window.FuturePath = (() => {
  const jsonCache = new Map();
  async function loadJSON(file) {
    if (!jsonCache.has(file)) {
      const request = fetch(`/data/${file}`).then(response => {
        if (!response.ok) throw new Error(`Could not load ${file} (${response.status})`);
        return response.json();
      });
      jsonCache.set(file, request);
    }
    return jsonCache.get(file);
  }
  function escapeHTML(value = "") {
    return String(value).replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
  }
  function renderEmpty(target, message = "No matching results yet. Try changing your search or filters.") {
    target.innerHTML = `<div class="empty-state">${escapeHTML(message)}</div>`;
  }
  function card(item, type) {
    const path = type === "careers" ? "/pages/careers.html" : "/pages/courses.html";
    const icon = type === "careers" ? "✦" : "▣";
    const extra = type === "careers" ? `<p class="salary-note">${escapeHTML(item.salary || "Explore salary information")}</p>` : `<p class="muted">${escapeHTML(item.duration || "")}</p>`;
    return `<article class="card ${type === "careers" ? "career-card" : ""}"><div class="card-icon">${icon}</div><span class="pill">${escapeHTML(item.category || "Explore")}</span><h3>${escapeHTML(item.name)}</h3><p>${escapeHTML(item.overview || item.description || "")}</p>${extra}<a class="button secondary" href="${path}">Explore details</a></article>`;
  }
  function renderCards(target, items, type) {
    if (!items.length) return renderEmpty(target);
    target.innerHTML = items.map(item => card(item, type)).join("");
  }
  async function inject(selector, url) {
    const target = document.querySelector(selector);
    if (!target) return;
    const response = await fetch(url);
    if (!response.ok) throw new Error(`Could not load component ${url}`);
    target.innerHTML = await response.text();
  }
  function debounce(callback, delay = 180) {
    let timer;
    return (...args) => {
      clearTimeout(timer);
      timer = setTimeout(() => callback(...args), delay);
    };
  }
  return { loadJSON, escapeHTML, renderEmpty, renderCards, inject, debounce };
})();