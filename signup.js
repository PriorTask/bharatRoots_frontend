import { setSession, signup } from "./auth.js";

const form = document.getElementById("form");
const nameEl = document.getElementById("name_input");
const emailEl = document.getElementById("email_input");
const passwordEl = document.getElementById("password_input");
const repeatPasswordEl = document.getElementById("repeat_password_input");
const errorEl = document.getElementById("error-message");

function setIncorrect(el, on) {
  if (!el?.parentElement) return;
  el.parentElement.classList.toggle("incorrect", on);
}

function validate() {
  const errors = [];
  const name = nameEl.value.trim();
  const email = emailEl.value.trim();
  const password = passwordEl.value;
  const repeatPassword = repeatPasswordEl.value;

  setIncorrect(nameEl, false);
  setIncorrect(emailEl, false);
  setIncorrect(passwordEl, false);
  setIncorrect(repeatPasswordEl, false);

  if (!name) {
    errors.push("Name is required");
    setIncorrect(nameEl, true);
  }
  if (!email) {
    errors.push("Email is required");
    setIncorrect(emailEl, true);
  }
  if (!password) {
    errors.push("Password is required");
    setIncorrect(passwordEl, true);
  } else if (password.length < 8) {
    errors.push("Password must have at least 8 characters");
    setIncorrect(passwordEl, true);
  }
  if (password !== repeatPassword) {
    errors.push("Password does not match repeated password");
    setIncorrect(passwordEl, true);
    setIncorrect(repeatPasswordEl, true);
  }

  return { errors, name, email, password };
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  errorEl.textContent = "";

  const { errors, name, email, password } = validate();
  if (errors.length) {
    errorEl.textContent = errors.join(". ");
    return;
  }

  try {
    const { token, user } = await signup({ name, email, password });
    setSession({ token, user });
    window.location.href = "profile.html";
  } catch (err) {
    errorEl.textContent = err?.message || "Signup failed";
  }
});

[nameEl, emailEl, passwordEl, repeatPasswordEl].forEach((el) => {
  el.addEventListener("input", () => {
    setIncorrect(el, false);
    errorEl.textContent = "";
  });
});
