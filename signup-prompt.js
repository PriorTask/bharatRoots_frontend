(function () {
  var TOKEN_KEY = "token";
  var DISMISS_KEY = "bharatroots_signup_prompt_dismissed";

  function hasToken() {
    try {
      return !!localStorage.getItem(TOKEN_KEY);
    } catch {
      return false;
    }
  }

  function wasDismissed() {
    try {
      return localStorage.getItem(DISMISS_KEY) === "1";
    } catch {
      return false;
    }
  }

  var root = document.getElementById("signup-prompt");
  var laterBtn = document.getElementById("signup-prompt-later");
  if (!root || !laterBtn) return;

  function openPrompt() {
    root.hidden = false;
  }

  function closePrompt() {
    root.hidden = true;
    try {
      localStorage.setItem(DISMISS_KEY, "1");
    } catch {}
  }

  laterBtn.addEventListener("click", closePrompt);

  root.addEventListener("click", function (e) {
    if (e.target === root) closePrompt();
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && !root.hidden) closePrompt();
  });

  if (hasToken() || wasDismissed()) return;

  // Let the page render, then invite signup without blocking browsing.
  window.setTimeout(openPrompt, 1200);
})();
