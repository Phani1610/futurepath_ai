document.addEventListener("DOMContentLoaded", async () => {
  const select = document.querySelector("[data-route-select]");
  const tabs = document.querySelector("[data-route-tabs]");
  const roadmap = document.querySelector("[data-roadmap]");
  try {
    const [routes, careers] = await Promise.all([FuturePath.loadJSON("career-paths.json"), FuturePath.loadJSON("careers.json")]);
    routes.forEach(route => select.add(new Option(route.title, route.id)));
    function render() {
      const route = routes.find(item => item.id === select.value) || routes[0];
      if (!route) { FuturePath.renderEmpty(roadmap, "No roadmaps are available yet."); return; }
      select.value = route.id;
      document.querySelector("[data-route-title]").textContent = route.title;
      document.querySelector("[data-route-duration]").textContent = `Estimated time: ${route.duration}`;
      tabs.innerHTML = routes.filter(item => item.careerId === route.careerId).map(item => `<button class="filter-chip ${item.id === route.id ? "active" : ""}" type="button" data-route-tab="${item.id}">${FuturePath.escapeHTML(item.title)}</button>`).join("");
      roadmap.innerHTML = route.steps.map((step, index) => `<button class="roadmap-node" type="button" data-node="${index}"><small>STEP ${index + 1}</small><strong>${FuturePath.escapeHTML(step)}</strong></button>`).join("");
      roadmap.querySelectorAll("[data-node]").forEach(button => button.addEventListener("click", () => {
        const step = route.steps[Number(button.dataset.node)];
        button.insertAdjacentHTML("beforeend", `<p class="muted">Explore this step with a trusted advisor and verify local requirements.</p>`);
        button.disabled = true;
      }));
      tabs.querySelectorAll("[data-route-tab]").forEach(button => button.addEventListener("click", () => { select.value = button.dataset.routeTab; render(); }));
      const career = careers.find(item => item.id === route.careerId);
      const details = document.querySelector("[data-route-details]");
      details.innerHTML = `<article class="card"><h3>Skills to explore</h3><p>${FuturePath.escapeHTML(career?.skills.join(", ") || "Relevant skills depend on your goal.")}</p></article><article class="card"><h3>Alternative routes</h3><ul>${route.alternatives.map(item => `<li>${FuturePath.escapeHTML(item)}</li>`).join("")}</ul></article>`;
    }
    select.addEventListener("change", render);
    render();
  } catch (error) { console.error("Career GPS data could not be loaded.", error); FuturePath.renderEmpty(roadmap, "Roadmaps could not be loaded. Please refresh to try again."); }
});