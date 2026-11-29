(() => {
  const key = "futurepath-theme";
  const apply = theme => {
    document.documentElement.dataset.theme = theme;
    const button = document.querySelector("[data-theme-toggle]");
    if (button) { button.textContent = theme === "dark" ? "☀" : "☾"; button.setAttribute("aria-label", theme === "dark" ? "Switch to light theme" : "Switch to dark theme"); }
  };
  apply(localStorage.getItem(key) || "light");
  document.addEventListener("futurepath:ready", () => {
    apply(localStorage.getItem(key) || "light");
    document.querySelector("[data-theme-toggle]")?.addEventListener("click", () => {
      const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
      localStorage.setItem(key, next);
      apply(next);
    });
  });
})();