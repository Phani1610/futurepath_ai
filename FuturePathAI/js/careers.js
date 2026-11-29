document.addEventListener("DOMContentLoaded", async () => {
  const results = document.querySelector("[data-career-results]");
  const search = document.querySelector("[data-career-search]");
  const category = document.querySelector("[data-career-category]");
  try {
    const careers = await FuturePath.loadJSON("careers.json");
    [...new Set(careers.map(career => career.category))].sort().forEach(value => category.add(new Option(value, value)));
    function render() {
      const query = search.value.trim().toLowerCase();
      const matches = careers.filter(career => (!category.value || career.category === category.value) && `${career.name} ${career.category} ${career.overview}`.toLowerCase().includes(query));
      results.innerHTML = matches.map(career => `<article class="card career-card"><div class="card-icon">✦</div><span class="pill">${FuturePath.escapeHTML(career.category)}</span><h3>${FuturePath.escapeHTML(career.name)}</h3><p>${FuturePath.escapeHTML(career.overview)}</p><p class="salary-note">${FuturePath.escapeHTML(career.salary)}</p><button class="button secondary" type="button" data-career="${FuturePath.escapeHTML(career.id)}">Explore this career</button></article>`).join("");
      if (!matches.length) FuturePath.renderEmpty(results);
      results.querySelectorAll("[data-career]").forEach(button => button.addEventListener("click", () => showDetails(careers.find(item => item.id === button.dataset.career))));
    }
    function showDetails(career) {
      let panel = document.querySelector("[data-career-detail]");
      if (!panel) { panel = document.createElement("section"); panel.className = "card"; panel.dataset.careerDetail = ""; panel.setAttribute("aria-live", "polite"); results.after(panel); }
      const list = (items = []) => items.map(item => `<li>${FuturePath.escapeHTML(item)}</li>`).join("");
      const responsibilities = {
        "AI Engineer": "Develop, evaluate and integrate AI-enabled software; work with data and software teams; document limitations and test responsible behavior.",
        "Software Engineer": "Design, implement, test, review and maintain software with a team.",
        "Doctor": "Assess patients, make clinical decisions and coordinate care within professional training and local scope of practice.",
        "Registered Nurse": "Provide and document patient care, monitor changes and coordinate with the healthcare team within regulated scope.",
        "Data Analyst": "Prepare and analyze data, identify patterns and communicate findings with appropriate context.",
        "Cybersecurity Analyst": "Monitor security signals, document risks and support defensive incident response under organizational procedures.",
        "Civil Engineer": "Support planning, design, coordination and safety review of infrastructure projects.",
        "Teacher": "Plan learning activities, teach a subject, support learners and assess progress.",
        "Graphic Designer": "Create and refine visual communication for a client, product or audience.",
        "Agricultural Scientist": "Conduct or apply research on crops, soil, food systems or sustainable agriculture.",
        "Chartered Accountant": "Support accounting, audit, tax or financial advisory work under applicable professional rules.",
        "Defence Officer": "Lead and serve in a role defined by the relevant service, training and official assignment."
      };
      panel.innerHTML = `<div class="row"><div><span class="eyebrow">${FuturePath.escapeHTML(career.category)}</span><h2>${FuturePath.escapeHTML(career.name)}</h2></div><button class="icon-button" type="button" data-detail-close aria-label="Close career details">×</button></div><p>${FuturePath.escapeHTML(career.overview)}</p><p class="salary-note">${FuturePath.escapeHTML(career.salary)}</p><div class="detail-grid"><div class="detail-item"><strong>Typical responsibilities</strong>${FuturePath.escapeHTML(responsibilities[career.name] || "Responsibilities depend on the specific role and employer; review current job descriptions.")}</div><div class="detail-item"><strong>Education to explore</strong><ul>${list(career.education)}</ul></div><div class="detail-item"><strong>Skills</strong><ul>${list(career.skills)}</ul></div><div class="detail-item"><strong>Example roadmap</strong><ul>${list(career.pathway)}</ul></div><div class="detail-item"><strong>Exams and certifications</strong>Requirements vary by role, country and employer. Verify current official rules.</div><div class="detail-item"><strong>Government and private opportunities</strong>Vacancies and eligibility depend on location and role. Check official recruitment notices and employer career pages.</div><div class="detail-item"><strong>Higher studies and projects</strong>Explore role-specific specializations, build responsible portfolio work and seek supervised experience.</div><div class="detail-item"><strong>Recruiters and AI impact</strong>No recruiter directory is verified here. AI tools may change workflows; assess current role descriptions and learn responsible, adaptable practices.</div><div class="detail-item"><strong>Future scope</strong>${FuturePath.escapeHTML(career.future)}</div><div class="detail-item"><strong>Common question</strong>Do I need one specific degree? Not always; requirements vary by role, employer and regulation, so check the current route for your goal.</div></div><p class="muted">Salary, admission and employment outcomes are not guaranteed. Verify role-specific requirements.</p><a class="button" href="/pages/career-gps.html">See example routes</a>`;
      panel.querySelector("[data-detail-close]").addEventListener("click", () => panel.remove());
      panel.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    search.addEventListener("input", render);
    category.addEventListener("change", render);
    render();
  } catch (error) { console.error("Career data could not be loaded.", error); FuturePath.renderEmpty(results, "Career data could not be loaded. Please refresh to try again."); }
});