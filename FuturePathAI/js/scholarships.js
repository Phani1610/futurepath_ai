document.addEventListener("DOMContentLoaded", async () => {
  const results = document.querySelector("[data-scholarship-results]");
  const filters = {
    state: document.querySelector("[data-scholarship-state]"),
    income: document.querySelector("[data-scholarship-income]"),
    education: document.querySelector("[data-scholarship-level]"),
    course: document.querySelector("[data-scholarship-course]"),
    merit: document.querySelector("[data-scholarship-merit]"),
    category: document.querySelector("[data-scholarship-category]")
  };
  try {
    const scholarships = await FuturePath.loadJSON("scholarships.json");
    Object.entries(filters).forEach(([key, select]) => {
      const property = key === "education" ? "education" : key;
      [...new Set(scholarships.map(item => item[property]).filter(Boolean))].forEach(value => select.add(new Option(value, value)));
    });
    function render() {
      const matches = scholarships.filter(item => Object.entries(filters).every(([key, select]) => !select.value || item[key === "education" ? "education" : key] === select.value));
      results.innerHTML = matches.map(item => `<article class="card result-card"><div><span class="pill">${FuturePath.escapeHTML(item.category)}</span><h2 style="font-size:1.35rem;margin-top:12px">${FuturePath.escapeHTML(item.name)}</h2><p><strong>Education:</strong> ${FuturePath.escapeHTML(item.education)}</p><p><strong>Eligibility:</strong> ${FuturePath.escapeHTML(item.eligibility)}</p><p><strong>Benefits:</strong> ${FuturePath.escapeHTML(item.benefits)}</p><p><strong>Documents:</strong> ${item.documents.map(FuturePath.escapeHTML).join(", ")}</p><p><strong>How to apply:</strong> Review the current scheme guidelines, prepare the listed documents, submit through the official portal and track the application using its instructions.</p><p class="muted">Deadline: confirm in current official notice.</p></div><a class="button secondary" href="${FuturePath.escapeHTML(item.officialUrl)}" target="_blank" rel="noopener noreferrer">Official portal ↗</a></article>`).join("");
      if (!matches.length) FuturePath.renderEmpty(results);
    }
    Object.values(filters).forEach(select => select.addEventListener("change", render));
    render();
  } catch (error) { console.error("Scholarship data could not be loaded.", error); FuturePath.renderEmpty(results, "Scholarship information could not be loaded. Please refresh to try again."); }
});