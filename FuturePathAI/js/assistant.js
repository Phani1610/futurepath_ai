document.addEventListener("DOMContentLoaded", () => {
  const form = document.querySelector("[data-chat-form]");
  const input = document.querySelector("#chat-message");
  const log = document.querySelector("[data-chat-log]");
  const modeNotice = document.querySelector("[data-ai-mode]");
  const suggestions = document.querySelector(".suggestions");
  let demoMode = false;
  const addBubble = (text, role, label = "") => {
    const bubble = document.createElement("div");
    bubble.className = `chat-bubble ${role}`;
    bubble.textContent = label ? `${label}\n\n${text}` : text;
    log.append(bubble);
    log.scrollTop = log.scrollHeight;
    return bubble;
  };
  const demoReply = question => {
    const normalized = question.toLowerCase();
    let subject = "your interests and current education level";
    let options = "Start with a few subjects or activities you enjoy, then compare related courses and roles.";
    let steps = "1. List subjects and activities you enjoy.\n2. Compare relevant courses and their entry requirements.\n3. Check official institution and exam notices.\n4. Talk through your shortlist with a teacher or counselor.";
    let skills = "Build the subject knowledge and practical skills used in your chosen program; entrance exams depend on the route.";
    let careers = "Career opportunities depend on your education, location and experience.";
    let alternatives = "Consider a related course, a vocational route or a later bridge program if your first choice does not fit.";
    if (normalized.includes("10th") || normalized.includes("class 10")) {
      subject = "options after Class 10";
      options = "Intermediate streams (MPC, BiPC, MEC, CEC or HEC), diploma/polytechnic, ITI and vocational routes may be worth comparing.";
      steps = "1. Compare intermediate streams such as MPC, BiPC, MEC, CEC or HEC.\n2. Explore diploma, polytechnic, ITI and vocational routes.\n3. Compare subjects, learning style, costs and local eligibility.\n4. Verify admission details with official institutions.";
      skills = "Choose subjects that support your goals. Entrance requirements and exams differ by program and state.";
      careers = "These choices can lead to different degree, skilled-trade, apprenticeship and further-study opportunities.";
      alternatives = "Diploma, ITI and vocational pathways can be alternatives to Intermediate, subject to local availability and eligibility.";
    } else if (normalized.includes("ai") || normalized.includes("machine learning")) {
      subject = "building toward an AI career";
      options = "Computer science, engineering, BCA or relevant science study may each provide a foundation, depending on eligibility and your goals.";
      steps = "1. Build mathematics, programming and data foundations.\n2. Explore computer science, engineering, BCA or relevant science study routes.\n3. Create small, responsible Python and data projects.\n4. Find supervised experience and keep learning.\nA diploma route may support further study where local lateral-entry rules allow it.";
      skills = "Start with mathematics, Python, data fundamentals and communication. Check admissions and exam rules with each institution.";
      careers = "Related roles can include software development, data analysis and AI-focused work; job requirements vary.";
      alternatives = "A diploma-to-degree, BCA-to-higher-study or science-to-specialization route may be possible where rules allow.";
    } else if (normalized.includes("bipc") || normalized.includes("biology")) {
      subject = "options after BiPC";
      options = "Explore medicine, dentistry, pharmacy, nursing, physiotherapy, veterinary, agriculture and life-science programs.";
      steps = "1. Explore medicine, dentistry, pharmacy, nursing, physiotherapy, veterinary, agriculture and life sciences.\n2. Compare program requirements and entrance routes.\n3. Confirm current eligibility with official authorities.\n4. Consider allied-health and science alternatives based on your interests.";
      skills = "Biology and chemistry are useful foundations; regulated programs have specific entrance and eligibility rules.";
      careers = "Possible directions depend on the qualification and may include clinical, allied-health, research or agriculture roles.";
      alternatives = "Compare allied-health and life-science courses as well as regulated medical programs.";
    }
    return `Demo answer — this is a sample response, not a live AI answer.\n\nFriendly introduction: It is normal to have several options to consider.\n\nDirect answer: For ${subject}, compare routes before deciding.\n\nOptions: ${options}\n\nStep-by-step pathway:\n${steps}\n\nSkills and exams: ${skills}\n\nCareer opportunities: ${careers}\n\nAlternative routes: ${alternatives}\n\nEligibility note: Requirements, costs, exams and dates vary. Verify current details with official authorities; admission, jobs and salaries are not guaranteed.\n\nFollow-up: Which subjects do you enjoy most, and where do you plan to study?`;
  };
  async function sendQuestion(question) {
    addBubble(question, "user");
    const pending = addBubble("Thinking", "assistant");
    pending.classList.add("typing");
    try {
      const response = await fetch("/.netlify/functions/ai-assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: question })
      });
      if ([404, 405, 501].includes(response.status)) {
        demoMode = true;
        modeNotice.textContent = "Demo mode — the Netlify Function is unavailable here. Answers are samples, not live AI responses.";
        pending.classList.remove("typing");
        pending.textContent = demoReply(question);
        return;
      }
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || `Assistant request failed (${response.status}).`);
      pending.classList.remove("typing");
      pending.textContent = result.mode === "demo" ? result.reply : result.reply;
      if (result.mode === "demo") {
        demoMode = true;
        modeNotice.textContent = "Demo mode — sample answers only. Configure GEMINI_API_KEY and deploy the Netlify Function for live AI responses.";
      } else {
        demoMode = false;
        modeNotice.textContent = "Live AI mode — please verify eligibility and other important details with official sources.";
      }
    } catch (error) {
      if (error instanceof TypeError) {
        demoMode = true;
        modeNotice.textContent = "Demo mode — the Netlify Function could not be reached. Answers are samples, not live AI responses.";
        pending.classList.remove("typing");
        pending.textContent = demoReply(question);
      } else {
        pending.remove();
        addBubble(`${error.message} Please try again later.`, "assistant", "Assistant unavailable");
        console.error("AI assistant request failed.", error);
      }
    }
  }
  form.addEventListener("submit", event => {
    event.preventDefault();
    const question = input.value.trim();
    if (!question) return;
    input.value = "";
    if (demoMode) { addBubble(question, "user"); addBubble(demoReply(question), "assistant"); }
    else void sendQuestion(question);
  });
  input.addEventListener("keydown", event => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      form.requestSubmit();
    }
  });
  suggestions.addEventListener("click", event => {
    const button = event.target.closest("button");
    if (!button) return;
    input.value = button.textContent;
    input.focus();
  });
  document.querySelector("[data-chat-clear]").addEventListener("click", () => {
    log.innerHTML = "";
    addBubble("Conversation cleared. What would you like to explore?", "assistant");
  });
  modeNotice.textContent = "Assistant ready. Live AI responses require the Netlify Function; if unavailable, you can still explore sample answers.";
});