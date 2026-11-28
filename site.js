(() => {
  const themeKey = "theme";
  const themeButtons = document.querySelectorAll("[data-theme]");
  const toast = document.querySelector(".toast");
  let toastTimer;

  function applyTheme(theme) {
    document.documentElement.dataset.theme = theme;
    for (const button of themeButtons) button.setAttribute("aria-pressed", String(theme === "dark"));
  }

  const systemTheme = window.matchMedia("(prefers-color-scheme: dark)");
  function readTheme() {
    try { return localStorage.getItem(themeKey); } catch { return null; }
  }

  applyTheme(readTheme() || (systemTheme.matches ? "dark" : "light"));
  systemTheme.addEventListener("change", event => {
    if (!readTheme()) applyTheme(event.matches ? "dark" : "light");
  });
  for (const button of themeButtons) {
    button.addEventListener("click", () => {
      const theme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
      applyTheme(theme);
      try { localStorage.setItem(themeKey, theme); } catch { /* Тема уже применена на странице. */ }
    });
  }

  function showMessage(message) {
    clearTimeout(toastTimer);
    toast.textContent = message;
    toastTimer = setTimeout(() => { toast.textContent = ""; }, 4200);
  }

  for (const button of document.querySelectorAll("[data-share]")) {
    button.addEventListener("click", async () => {
      const url = location.href;
      if (navigator.share) {
        try {
          await navigator.share({ title: document.title, url });
          return;
        } catch (error) {
          if (error.name === "AbortError") return;
        }
      }
      try {
        await navigator.clipboard.writeText(url);
        showMessage("Ссылка скопирована");
      } catch {
        showMessage("Скопируйте ссылку из адресной строки");
      }
    });
  }

  if (["kmmdev.ru", "www.kmmdev.ru"].includes(location.hostname)) {
    window.ym = window.ym || function () { (window.ym.a = window.ym.a || []).push(arguments); };
    window.ym.l = Date.now();
    const counter = document.createElement("script");
    counter.src = "https://mc.yandex.ru/metrika/tag.js";
    counter.async = true;
    document.head.append(counter);
    window.ym(110285950, "init", {
      clickmap: true, trackLinks: true, accurateTrackBounce: true, webvisor: true,
    });
  }
})();
