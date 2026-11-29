const headers = {
  "Content-Type": "application/json",
  "Cache-Control": "no-store"
};

function response(statusCode, body) {
  return { statusCode, headers, body: JSON.stringify(body) };
}

function demoAnswer(message) {
  const text = message.toLowerCase();
  let subject = "your interests and current education level";
  let options = "Start with a few subjects or activities you enjoy, then compare related courses and roles.";
  let guidance = "1. Note the subjects and activities you enjoy.\n2. Compare relevant courses and entry requirements.\n3. Confirm current information with official institutions.\n4. Discuss your options with a trusted teacher or counselor.";
  let skills = "Build relevant subject knowledge and practical skills; entrance exams depend on the chosen route.";
  let careers = "Opportunities depend on your education, location and experience.";
  let alternatives = "Consider related courses, vocational routes or a bridge program if your first choice does not fit.";
  if (text.includes("10th") || text.includes("class 10")) {
    subject = "options after Class 10";
    options = "Intermediate streams (MPC, BiPC, MEC, CEC or HEC), diploma/polytechnic, ITI and vocational routes may be worth comparing.";
    guidance = "1. Compare Intermediate streams such as MPC, BiPC, MEC, CEC and HEC.\n2. Explore diploma, polytechnic, ITI and vocational routes.\n3. Consider your interests, learning style and local options.\n4. Confirm admission requirements with official institutions.";
    skills = "Choose subjects that support your goals. Entrance requirements and exams differ by program and state.";
    careers = "These choices can lead to different degree, skilled-trade, apprenticeship and further-study opportunities.";
    alternatives = "Diploma, ITI and vocational pathways can be alternatives to Intermediate, subject to local availability and eligibility.";
  } else if (text.includes("ai") || text.includes("machine learning")) {
    subject = "building toward an AI career";
    options = "Computer science, engineering, BCA or relevant science study may each provide a foundation, depending on eligibility and your goals.";
    guidance = "1. Build mathematics, programming and data foundations.\n2. Explore computer science, engineering, BCA or relevant science routes.\n3. Create small, responsible programming projects.\n4. Seek supervised experience and keep learning.\nA diploma route may allow lateral entry only where current local rules permit.";
    skills = "Start with mathematics, programming, data fundamentals and communication. Check admissions and exam rules with each institution.";
    careers = "Related roles can include software development, data analysis and AI-focused work; job requirements vary.";
    alternatives = "A diploma-to-degree, BCA-to-higher-study or science-to-specialization route may be possible where rules allow.";
  } else if (text.includes("bipc") || text.includes("biology")) {
    subject = "options after BiPC";
    options = "Explore medicine, dentistry, pharmacy, nursing, physiotherapy, veterinary, agriculture and life-science programs.";
    guidance = "1. Explore medicine, dentistry, pharmacy, nursing, physiotherapy, veterinary, agriculture and life sciences.\n2. Compare program requirements and entrance routes.\n3. Confirm current eligibility with official authorities.\n4. Consider allied health and science alternatives based on your interests.";
    skills = "Biology and chemistry are useful foundations; regulated programs have specific entrance and eligibility rules.";
    careers = "Possible directions depend on qualification and may include clinical, allied-health, research or agriculture roles.";
    alternatives = "Compare allied-health and life-science courses as well as regulated medical programs.";
  }
  return `Demo answer — this is a sample response, not a live AI answer.\n\nFriendly introduction: It is normal to have several options to consider.\n\nDirect answer: For ${subject}, compare routes before deciding.\n\nOptions: ${options}\n\nStep-by-step pathway:\n${guidance}\n\nSkills and exams: ${skills}\n\nCareer opportunities: ${careers}\n\nAlternative routes: ${alternatives}\n\nEligibility note: Requirements, costs, exams and dates vary. Verify current details with official authorities; admission, jobs and salaries are not guaranteed.\n\nFollow-up: Which subjects do you enjoy most, and where do you plan to study?`;
}

exports.handler = async event => {
  if (event.httpMethod !== "POST") {
    return response(405, { error: "Use POST to ask a question." });
  }
  let payload;
  try {
    payload = JSON.parse(event.body || "{}");
  } catch {
    return response(400, { error: "Request body must be valid JSON." });
  }
  const message = typeof payload.message === "string" ? payload.message.trim() : "";
  if (!message || message.length > 1600) {
    return response(400, { error: "Enter a question up to 1,600 characters." });
  }
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return response(200, { mode: "demo", reply: demoAnswer(message) });
  }
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 25000);
  try {
    const apiResponse = await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash:generateContent", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
      signal: controller.signal,
      body: JSON.stringify({
        system_instruction: { parts: [{ text: "You are FuturePath AI, a careful education and career guidance assistant. Use simple English and explain technical terms. Structure every answer with: friendly introduction; direct answer; available options; step-by-step pathway; required skills and exams; career opportunities; alternative routes; eligibility notes; one useful follow-up question. Never guarantee admission, scholarships, jobs, or salaries. Do not invent current dates, fees, eligibility rules, official facts, or source links. Encourage users to check official authorities. Make clear when information depends on location or institution." }] },
        contents: [{ role: "user", parts: [{ text: message }] }],
        generationConfig: { temperature: 0.45, maxOutputTokens: 900 }
      })
    });
    const result = await apiResponse.json().catch(() => ({}));
    if (!apiResponse.ok) {
      console.error("Gemini request failed with status", apiResponse.status);
      return response(502, { error: "The AI provider could not complete this request. Please try again later." });
    }
    const reply = result.candidates?.[0]?.content?.parts?.map(part => part.text || "").join("").trim();
    if (!reply) return response(502, { error: "The AI provider returned an empty answer. Please try again." });
    return response(200, { mode: "live", reply });
  } catch (error) {
    console.error("Gemini request failed.", error.name === "AbortError" ? "Request timed out." : error.message);
    return response(502, { error: "The AI assistant is temporarily unavailable. Please try again later." });
  } finally {
    clearTimeout(timeout);
  }
};