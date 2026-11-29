document.addEventListener("DOMContentLoaded", async () => {
  const root = document.querySelector("[data-quiz-content]");
  let questions;
  const answers = [];
  let index = 0;
  try {
    questions = await FuturePath.loadJSON("quiz-questions.json");
    render();
  } catch (error) {
    console.error("Quiz questions could not be loaded.", error);
    root.textContent = "Quiz questions could not be loaded. Please refresh to try again.";
  }
  function render() {
    const question = questions[index];
    root.innerHTML = `<div class="row"><span class="eyebrow">Question ${index + 1} of ${questions.length}</span><span class="muted">${Math.round(index / questions.length * 100)}% complete</span></div><div class="progress-track"><div class="progress-fill" style="width:${(index + 1) / questions.length * 100}%"></div></div><h2>${FuturePath.escapeHTML(question.question)}</h2><div>${question.options.map((option, optionIndex) => `<button class="quiz-option ${answers[index] === optionIndex ? "selected" : ""}" type="button" data-answer="${optionIndex}" aria-pressed="${answers[index] === optionIndex}"><span aria-hidden="true">${answers[index] === optionIndex ? "◉" : "○"}</span>${FuturePath.escapeHTML(option.label)}</button>`).join("")}</div><div class="quiz-controls"><button class="button secondary" type="button" data-previous ${index === 0 ? "disabled" : ""}>Previous</button><button class="button" type="button" data-next>${index === questions.length - 1 ? "See reflection" : "Next question"}</button></div>`;
    root.querySelectorAll("[data-answer]").forEach(button => button.addEventListener("click", () => { answers[index] = Number(button.dataset.answer); render(); }));
    root.querySelector("[data-previous]").addEventListener("click", () => { if (index > 0) { index--; render(); } });
    root.querySelector("[data-next]").addEventListener("click", () => {
      if (answers[index] === undefined) { root.querySelector("h2").insertAdjacentHTML("afterend", '<p class="notice" role="alert">Choose an answer to continue.</p>'); return; }
      if (index < questions.length - 1) { index++; render(); } else showResults();
    });
  }
  function showResults() {
    const scores = {};
    answers.forEach((answer, questionIndex) => {
      const category = questions[questionIndex].options[answer].category;
      scores[category] = (scores[category] || 0) + 1;
    });
    const ranked = Object.entries(scores).sort((a, b) => b[1] - a[1]);
    const suggestions = { Technology: ["B.Tech Computer Science", "BCA", "Diploma in Computer Engineering"], Healthcare: ["Nursing", "Pharmacy", "Explore approved health-science programs"], Business: ["B.Com", "BBA", "Explore accounting and economics"], Design: ["Explore design programs", "Digital media courses", "Build a visual portfolio"] };
    root.innerHTML = `<span class="eyebrow">Your reflection</span><h2>Categories worth exploring</h2><p class="muted">Your answers leaned toward these interests. This is a simple reflection activity, not a validated assessment or a prediction.</p><div class="grid cards">${ranked.slice(0, 3).map(([category, score]) => `<article class="card"><span class="pill">${score} responses</span><h3>${FuturePath.escapeHTML(category)}</h3><p>Courses to explore: ${FuturePath.escapeHTML((suggestions[category] || []).join(", "))}</p></article>`).join("")}</div><div class="hero-actions"><a class="button" href="/pages/careers.html">Explore related careers</a><button class="button secondary" type="button" data-restart>Start again</button></div><p class="muted">Discuss your ideas with a trusted teacher, counselor or family member before making education decisions.</p>`;
    root.querySelector("[data-restart]").addEventListener("click", () => { answers.length = 0; index = 0; render(); });
  }
});