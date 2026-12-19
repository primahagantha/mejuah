(() => {
  const themeBtn = document.getElementById("theme-toggle");
  const metaScheme = document.querySelector('meta[name="color-scheme"]');

  const syncScheme = (isDark) => {
    document.documentElement.classList.toggle("dark", isDark);
    if (metaScheme) metaScheme.setAttribute("content", isDark ? "dark" : "light");
    if (themeBtn) themeBtn.textContent = isDark ? "L" : "D";
  };

  const stored = localStorage.getItem("mejuah-docs-theme");
  const initialDark =
    stored === "dark" || (!stored && window.matchMedia("(prefers-color-scheme: dark)").matches);
  syncScheme(initialDark);

  themeBtn?.addEventListener("click", () => {
    const nextDark = !document.documentElement.classList.contains("dark");
    localStorage.setItem("mejuah-docs-theme", nextDark ? "dark" : "light");
    syncScheme(nextDark);
  });

  const commands = {
    npm: "npm create mejuah@latest",
    pnpm: "pnpm create mejuah",
    npx: "npx create-mejuah my-app --target node --billing stripe",
  };
  const cmdEl = document.getElementById("cli-command");
  const copyBtn = document.getElementById("cli-copy");
  const tabs = document.querySelectorAll(".cli-tab");

  for (const tab of tabs) {
    tab.addEventListener("click", () => {
      for (const t of tabs) t.setAttribute("aria-selected", "false");
      tab.setAttribute("aria-selected", "true");
      const key = tab.getAttribute("data-pm") || "npm";
      if (cmdEl) cmdEl.textContent = commands[key] || commands.npm;
    });
  }

  copyBtn?.addEventListener("click", async () => {
    const text = cmdEl?.textContent || commands.npm;
    try {
      await navigator.clipboard.writeText(text);
      copyBtn.textContent = "Copied";
      setTimeout(() => {
        copyBtn.textContent = "Copy";
      }, 1600);
    } catch {
      copyBtn.textContent = "Select text";
    }
  });
})();
