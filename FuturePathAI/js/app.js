document.addEventListener("DOMContentLoaded", async () => {
  try {
    const chatbot = document.createElement("div");
    chatbot.dataset.component = "chatbot";
    document.body.append(chatbot);
    await Promise.all([
      window.FuturePath.inject("[data-component='navbar']", "/components/navbar.html"),
      window.FuturePath.inject("[data-component='footer']", "/components/footer.html"),
      window.FuturePath.inject("[data-component='chatbot']", "/components/chatbot.html")
    ]);
    document.querySelectorAll("[data-year]").forEach(node => { node.textContent = new Date().getFullYear(); });
    document.dispatchEvent(new CustomEvent("futurepath:ready"));
  } catch (error) {
    console.error("The shared page components could not be loaded.", error);
  }
});