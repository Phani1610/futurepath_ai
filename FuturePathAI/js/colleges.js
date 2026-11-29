document.addEventListener("DOMContentLoaded", async () => {
  const results = document.querySelector("[data-college-results]");
  const search = document.querySelector("[data-college-search]");
  const filters = {
    state: document.querySelector("[data-college-state]"),
    district: document.querySelector("[data-college-district]"),
    course: document.querySelector("[data-college-course]"),
    branch: document.querySelector("[data-college-branch]"),
    type: document.querySelector("[data-college-type]"),
    fees: document.querySelector("[data-college-fees]")
  };
  try {
    const directory = await FuturePath.loadJSON("colleges.json");
    const colleges = directory.records || [];
    Object.entries(filters).forEach(([key, select]) => {
      [...new Set(colleges.map(item => item[key]).filter(Boolean))].forEach(value => select.add(new Option(value, value)));
    });
    function render() {
      const query = search.value.trim().toLowerCase();
      const matches = colleges.filter(item => Object.entries(filters).every(([key, select]) => !select.value || item[key] === select.value) && `${item.name} ${item.district} ${(item.courses || []).join(" ")} ${(item.branches || []).join(" ")}`.toLowerCase().includes(query));
      if (!matches.length) {
        FuturePath.renderEmpty(results, `${directory.notice} Add verified institution records to data/colleges.json to populate this explorer.`);
        return;
      }
      results.innerHTML = matches.map(item => `<article class="card"><h2 style="font-size:1.3rem">${FuturePath.escapeHTML(item.name)}</h2><p>${FuturePath.escapeHTML(item.district)}, ${FuturePath.escapeHTML(item.state)}</p><a href="${FuturePath.escapeHTML(item.website)}" target="_blank" rel="noopener noreferrer">Official website ↗</a></article>`).join("");
    }
    search.addEventListener("input", render);
    Object.values(filters).forEach(select => select.addEventListener("change", render));
    render();
  } catch (error) { console.error("College data could not be loaded.", error); FuturePath.renderEmpty(results, "College data could not be loaded. Please refresh to try again."); }
});