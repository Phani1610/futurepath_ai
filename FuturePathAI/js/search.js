document.addEventListener("futurepath:ready", async () => {
  const input = document.querySelector("[data-global-search]");
  const results = document.querySelector("[data-search-results]");
  if (!input || !results) return;
  try {
    const [courses, careers, exams, scholarships, skills, paths, levels, collegeDirectory] = await Promise.all([
      FuturePath.loadJSON("courses.json"), FuturePath.loadJSON("careers.json"), FuturePath.loadJSON("entrance-exams.json"),
      FuturePath.loadJSON("scholarships.json"), FuturePath.loadJSON("skills.json"), FuturePath.loadJSON("education-paths.json"),
      FuturePath.loadJSON("education-levels.json"), FuturePath.loadJSON("colleges.json")
    ]);
    const all = [
      ...courses.map(item => ({ ...item, type: "Course", href: "/pages/courses.html" })),
      ...careers.map(item => ({ ...item, type: "Career", href: "/pages/careers.html" })),
      ...exams.map(item => ({ ...item, type: "Exam", href: "/pages/exams.html" })),
      ...scholarships.map(item => ({ ...item, type: "Scholarship", href: "/pages/scholarships.html" })),
      ...skills.map(item => ({ ...item, name: item.name, type: "Skill", overview: item.description, href: "/pages/careers.html" })),
      ...levels.map(item => ({ name: item, category: "Education pathway", overview: "Education level", type: "Pathway", href: `/pages/education.html?level=${encodeURIComponent(item)}` })),
      ...Object.entries(paths).flatMap(([level, options]) => options.map(option => ({ name: option, category: "Education pathway", overview: `Possible next steps after ${level}`, type: "Pathway", href: `/pages/education.html?level=${encodeURIComponent(level)}` }))),
      ...(collegeDirectory.records || []).map(item => ({ ...item, type: "College", overview: item.district, href: "/pages/colleges.html" }))
    ];
    let selectedType = "";
    function renderSuggestions() {
      const query = input.value.trim().toLowerCase();
      const queryMatches = query ? all.filter(item => `${item.name} ${item.category || ""} ${item.overview || ""}`.toLowerCase().includes(query)) : [];
      const types = [...new Set(queryMatches.map(item => item.type))].sort();
      const matches = queryMatches.filter(item => !selectedType || item.type === selectedType).slice(0, 7);
      results.hidden = !query;
      if (!query) return;
      const filters = [`<button class="filter-chip ${selectedType === "" ? "active" : ""}" type="button" data-search-type="" aria-pressed="${selectedType === ""}">All</button>`, ...types.map(type => `<button class="filter-chip ${selectedType === type ? "active" : ""}" type="button" data-search-type="${FuturePath.escapeHTML(type)}" aria-pressed="${selectedType === type}">${FuturePath.escapeHTML(type)}</button>`)].join("");
      const links = matches.map(item => `<a href="${item.href}"><strong>${FuturePath.escapeHTML(item.name)}</strong><small> · ${FuturePath.escapeHTML(item.type)}</small></a>`).join("");
      results.innerHTML = `<div class="filter-chips" aria-label="Filter search suggestions">${filters}</div>${links || '<div class="empty-state">No matching results. Try another search.</div>'}`;
    }
    input.addEventListener("input", FuturePath.debounce(() => {
      selectedType = "";
      renderSuggestions();
    }));
    results.addEventListener("click", event => {
      const filter = event.target.closest("[data-search-type]");
      if (!filter) return;
      selectedType = filter.dataset.searchType;
      renderSuggestions();
    });
    document.addEventListener("click", event => { if (!results.contains(event.target) && event.target !== input) results.hidden = true; });
  } catch (error) { console.error("Global search could not load its data.", error); }
});