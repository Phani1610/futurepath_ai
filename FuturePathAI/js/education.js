document.addEventListener("DOMContentLoaded", async () => {
  const select = document.querySelector("#education-level");
  const content = document.querySelector("[data-path-content]");
  const crumbsNode = document.querySelector("[data-path-crumbs]");
  let paths;
  let crumbs = [];
  try {
    const [levels, nextPaths] = await Promise.all([FuturePath.loadJSON("education-levels.json"), FuturePath.loadJSON("education-paths.json")]);
    paths = nextPaths;
    levels.forEach(level => select.add(new Option(level, level)));
    const requested = new URLSearchParams(location.search).get("level");
    if (levels.includes(requested)) { select.value = requested; showLevel(requested); }
  } catch (error) {
    console.error("Education pathways could not be loaded.", error);
    content.textContent = "Education pathways could not be loaded. Please refresh to try again.";
  }
  function drawCrumbs() {
    crumbsNode.innerHTML = crumbs.map((item, index) => `<button class="pill" type="button" data-crumb="${index}">${FuturePath.escapeHTML(item)}</button>`).join("");
    crumbsNode.querySelectorAll("[data-crumb]").forEach(button => button.addEventListener("click", () => {
      crumbs = crumbs.slice(0, Number(button.dataset.crumb) + 1);
      renderCurrent();
    }));
  }
  function showLevel(level) { crumbs = [level]; renderCurrent(); }
  function renderCurrent() {
    drawCrumbs();
    const current = crumbs[crumbs.length - 1];
    const options = paths[current];
    if (!options) {
      content.innerHTML = `<h2>${FuturePath.escapeHTML(current)}</h2><p class="muted">Explore related courses, skills and career roles, and confirm specific entry requirements with the relevant institution.</p><div class="hero-actions"><a class="button" href="/pages/courses.html">Browse courses</a><a class="button secondary" href="/pages/careers.html">Browse careers</a></div>`;
      return;
    }
    content.innerHTML = `<h2>Possible next steps after ${FuturePath.escapeHTML(current)}</h2><p class="muted">Choose one option to explore its next step. Availability and eligibility vary.</p><div class="path-steps">${options.map((option, index) => `<button class="path-option" type="button" data-option="${index}"><span aria-hidden="true">→</span><span>${FuturePath.escapeHTML(option)}</span></button>`).join("")}</div>`;
    content.querySelectorAll("[data-option]").forEach(button => button.addEventListener("click", () => {
      crumbs.push(options[Number(button.dataset.option)]);
      renderCurrent();
    }));
  }
  select.addEventListener("change", () => {
    if (select.value) showLevel(select.value);
    else { crumbs = []; crumbsNode.innerHTML = ""; content.innerHTML = "<h2>Where are you starting?</h2><p class='muted'>Select your current education level to see options to explore next.</p>"; }
  });
  document.querySelector("[data-path-reset]").addEventListener("click", () => { select.value = ""; select.dispatchEvent(new Event("change")); });
});