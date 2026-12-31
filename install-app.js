let installPrompt = null;

const installButton = document.getElementById("installApp");
const installStatus = document.getElementById("installStatus");

window.addEventListener("beforeinstallprompt", event => {
  event.preventDefault();
  installPrompt = event;
  installButton.hidden = false;
  installStatus.textContent = "الموقع جاهز للتثبيت على جهازك.";
});

installButton.addEventListener("click", async () => {
  if (!installPrompt) return;

  installPrompt.prompt();
  const result = await installPrompt.userChoice;

  if (result.outcome === "accepted") {
    installStatus.textContent = "تم طلب تثبيت مواعيد صلاتي ❤️";
    installButton.hidden = true;
  }

  installPrompt = null;
});

window.addEventListener("appinstalled", () => {
  installButton.hidden = true;
  installStatus.textContent = "مواعيد صلاتي مثبت على جهازك ❤️";
});
