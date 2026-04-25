import { login, setSession } from "./auth.js";

const form = document.getElementById("form");
const emailEl = document.getElementById("email_input");
const passwordEl = document.getElementById("password_input");
const errorEl = document.getElementById("error-message");

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  errorEl.textContent = "";

  try {
    const { token, user } = await login({
      email: emailEl.value,
      password: passwordEl.value,
    });
    setSession({ token, user });
    window.location.href = "profile.html";
  } catch (err) {
    errorEl.textContent = err?.message || "Login failed";
  }
});
