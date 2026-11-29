document.addEventListener("DOMContentLoaded", async () => {
  const results = document.querySelector("[data-exam-results]");
  const search = document.querySelector("[data-exam-search]");
  const category = document.querySelector("[data-exam-category]");
  try {
    const exams = await FuturePath.loadJSON("entrance-exams.json");
    [...new Set(exams.map(exam => exam.category))].sort().forEach(value => category.add(new Option(value, value)));
    function render() {
      const query = search.value.trim().toLowerCase();
      const matches = exams.filter(exam => (!category.value || exam.category === category.value) && `${exam.name} ${exam.category}`.toLowerCase().includes(query));
      results.innerHTML = matches.map(exam => `<article class="card result-card"><div><span class="pill">${FuturePath.escapeHTML(exam.category)}</span><h2 style="font-size:1.35rem;margin-top:12px">${FuturePath.escapeHTML(exam.name)}</h2><p>${FuturePath.escapeHTML(exam.overview)}</p><details><summary>What to verify and how to prepare</summary><div class="detail-grid" style="margin-top:12px"><div class="detail-item"><strong>Eligibility</strong>Check the latest official examination notification for your specific category and qualification.</div><div class="detail-item"><strong>Syllabus and pattern</strong>Use the current official bulletin; subjects, stages and format may change.</div><div class="detail-item"><strong>Preparation</strong>Start from the official syllabus, make a realistic study plan, practice permitted sample papers and review updates from the exam authority.</div></div></details><p class="muted">${FuturePath.escapeHTML(exam.guidance)}</p></div>${exam.officialUrl ? `<a class="button secondary" href="${FuturePath.escapeHTML(exam.officialUrl)}" target="_blank" rel="noopener noreferrer">Official source ↗</a>` : '<span class="notice">Find your state commission’s official website for current information.</span>'}</article>`).join("");
      if (!matches.length) FuturePath.renderEmpty(results);
    }
    search.addEventListener("input", render);
    category.addEventListener("change", render);
    render();
  } catch (error) { console.error("Exam data could not be loaded.", error); FuturePath.renderEmpty(results, "Exam data could not be loaded. Please refresh to try again."); }
});