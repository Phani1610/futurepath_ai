document.addEventListener("futurepath:ready", () => {
  const current = location.pathname;
  document.querySelectorAll(".nav-links a").forEach(link => {
    if (new URL(link.href).pathname === current) link.setAttribute("aria-current", "page");
  });
  const toggle = document.querySelector("[data-menu-toggle]");
  const links = document.querySelector("#primary-navigation");
  toggle?.addEventListener("click", () => {
    const open = links.classList.toggle("open");
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
  });
});