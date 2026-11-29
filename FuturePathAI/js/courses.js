document.addEventListener("DOMContentLoaded", async () => {
  const results = document.querySelector("[data-course-results]");
  const search = document.querySelector("[data-course-search]");
  const category = document.querySelector("[data-course-category]");
  try {
    const courses = await FuturePath.loadJSON("courses.json");
    [...new Set(courses.map(course => course.category))].sort().forEach(value => category.add(new Option(value, value)));
    function render() {
      const query = search.value.trim().toLowerCase();
      const matches = courses.filter(course => (!category.value || course.category === category.value) && `${course.name} ${course.category} ${course.overview}`.toLowerCase().includes(query));
      results.innerHTML = matches.length ? matches.map(course => `<article class="card"><div class="card-icon">▣</div><span class="pill">${FuturePath.escapeHTML(course.category)}</span><h3>${FuturePath.escapeHTML(course.name)}</h3><p>${FuturePath.escapeHTML(course.overview)}</p><p class="muted">${FuturePath.escapeHTML(course.duration)}</p><button class="button secondary" type="button" data-course="${FuturePath.escapeHTML(course.id)}">View course details</button></article>`).join("") : "";
      if (!matches.length) FuturePath.renderEmpty(results);
      results.querySelectorAll("[data-course]").forEach(button => button.addEventListener("click", () => showDetails(courses.find(item => item.id === button.dataset.course))));
    }
    function showDetails(course) {
      let panel = document.querySelector("[data-course-detail]");
      if (!panel) { panel = document.createElement("section"); panel.className = "card"; panel.dataset.courseDetail = ""; panel.setAttribute("aria-live", "polite"); results.after(panel); }
      const list = (items = []) => items.length ? items.map(item => `<li>${FuturePath.escapeHTML(item)}</li>`).join("") : "<li>Check the relevant official institution or regulator.</li>";
      panel.innerHTML = `<div class="row"><div><span class="eyebrow">Course overview</span><h2>${FuturePath.escapeHTML(course.name)}</h2></div><button class="icon-button" type="button" data-detail-close aria-label="Close course details">×</button></div><p>${FuturePath.escapeHTML(course.overview)}</p><div class="detail-grid"><div class="detail-item"><strong>Eligibility</strong>${FuturePath.escapeHTML(course.eligibility)}</div><div class="detail-item"><strong>Duration</strong>${FuturePath.escapeHTML(course.duration)}</div><div class="detail-item"><strong>Fees</strong>${FuturePath.escapeHTML(course.fees)}</div><div class="detail-item"><strong>Subjects and skills</strong><ul class="check-list">${list(course.skills)}</ul>Review the official syllabus for actual subjects.</div><div class="detail-item"><strong>Entrance exams</strong><ul class="check-list">${list(course.exams)}</ul></div><div class="detail-item"><strong>Career directions</strong><ul class="check-list">${list(course.careers)}</ul></div><div class="detail-item"><strong>Salary and future scope</strong>Compensation depends on location, role, employer and experience. Research current local sources; no salary is guaranteed.</div><div class="detail-item"><strong>Higher studies and jobs</strong>Explore related specializations and roles; government and private eligibility varies.</div><div class="detail-item"><strong>Internships, certifications and projects</strong>Check institution and employer opportunities; build projects aligned with your interests and verify certification value.</div><div class="detail-item"><strong>FAQs</strong>Are fees and admissions the same everywhere? No. Confirm current details with the official institution.</div></div><p class="muted">Fees and eligibility are not estimates; confirm directly with institutions.</p>`;
      panel.querySelector("[data-detail-close]").addEventListener("click", () => panel.remove());
      panel.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    search.addEventListener("input", render);
    category.addEventListener("change", render);
    render();
  } catch (error) { console.error("Course data could not be loaded.", error); FuturePath.renderEmpty(results, "Course data could not be loaded. Please refresh to try again."); }
});