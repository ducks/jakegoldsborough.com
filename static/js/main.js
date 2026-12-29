let choice;
try {
  const saved =
    localStorage.getItem("manual-theme") || localStorage.getItem("jg-theme");
  if (saved === "dark" || saved === "light") choice = saved;
} catch {}
const os = matchMedia("(prefers-color-scheme: dark)");
function setTheme(mode) {
  document.documentElement.dataset.theme = mode;
  const btn = document.querySelector("#theme-toggle");
  if (btn) {
    btn.setAttribute("aria-pressed", mode === "dark");
    btn.title =
      mode === "dark" ? "Switch to light mode" : "Switch to dark mode";
  }
}
setTheme(choice || (os.matches ? "dark" : "light"));
os.addEventListener("change", () => {
  if (!choice) setTheme(os.matches ? "dark" : "light");
});
document.addEventListener("DOMContentLoaded", () => {
  setTheme(document.documentElement.dataset.theme);
  document.querySelector("#theme-toggle").onclick = () => {
    choice =
      document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    setTheme(choice);
    try {
      localStorage.setItem("manual-theme", choice);
    } catch {}
  };
});
