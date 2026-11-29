document.addEventListener("DOMContentLoaded", async () => {
  try {
    const [levels, careers, courses] = await Promise.all([
      FuturePath.loadJSON("education-levels.json"), FuturePath.loadJSON("careers.json"), FuturePath.loadJSON("courses.json")
    ]);
    const select = document.querySelector("#home-level");
    levels.forEach(level => select.add(new Option(level, level)));
    document.querySelector("[data-home-level-form]").addEventListener("submit", event => {
      event.preventDefault();
      if (select.value) location.href = `/pages/education.html?level=${encodeURIComponent(select.value)}`;
    });
    FuturePath.renderCards(document.querySelector("[data-home-careers]"), careers.slice(0, 4), "careers");
    FuturePath.renderCards(document.querySelector("[data-home-courses]"), courses.slice(0, 4), "courses");
  } catch (error) {
    console.error("Homepage recommendations could not be loaded.", error);
    document.querySelectorAll("[data-home-careers],[data-home-courses]").forEach(target => FuturePath.renderEmpty(target, "Recommendations could not be loaded. Please refresh to try again."));
  }
});