import {
  clearSession,
  getStoredUser,
  getToken,
  me,
  updateStoredUser,
} from "./auth.js";

const PROFILE_EXTRAS_KEY = "bharatroots_profile_extras";
const DEFAULT_BIO = "Explorer of culture & code ✨";

const wishlistBtn = document.getElementById("wishlistBtn");
const modal = document.getElementById("wishlistModal");
const modalClose = document.getElementById("modalClose");
const openTravel = document.getElementById("openTravelWishlist");
const openProduct = document.getElementById("openProductWishlist");
const travelCountEl = document.getElementById("travelCount");
const productCountEl = document.getElementById("productCount");

const syncAccountBtn = document.getElementById("syncAccountBtn");
const editProfileBtn = document.getElementById("editProfile");
const editProfileModal = document.getElementById("editProfileModal");
const editProfileModalClose = document.getElementById("editProfileModalClose");
const profileBioInput = document.getElementById("profileBioInput");
const editProfileSave = document.getElementById("editProfileSave");
const editProfileCancel = document.getElementById("editProfileCancel");

function getProfileExtras() {
  try {
    return JSON.parse(localStorage.getItem(PROFILE_EXTRAS_KEY) || "{}");
  } catch {
    return {};
  }
}

function setProfileExtras(extras) {
  localStorage.setItem(PROFILE_EXTRAS_KEY, JSON.stringify(extras));
}

function formatMemberSince(createdAt) {
  const d = new Date(createdAt);
  return d.toLocaleDateString(undefined, { year: "numeric", month: "long" });
}

function renderProfileFromCache() {
  const token = getToken();
  if (!token) {
    window.location.href = "login.html";
    return;
  }

  const user = getStoredUser();
  const extras = getProfileExtras();
  const nameEl = document.getElementById("profile-name");
  const emailEl = document.getElementById("profile-email");
  const memberEl = document.getElementById("member-since");
  const bioEl = document.querySelector(".profile-meta .bio");

  if (user) {
    nameEl.textContent = user.name;
    emailEl.textContent = user.email || "";
    memberEl.textContent = user.createdAt
      ? `Member since: ${formatMemberSince(user.createdAt)}`
      : "Member since: —";
  } else {
    nameEl.textContent = "Your account";
    emailEl.textContent = "Tap “Sync account” to load your name and email.";
    memberEl.textContent = "Member since: —";
  }

  if (bioEl) {
    bioEl.textContent =
      typeof extras.bio === "string" && extras.bio.trim() !== ""
        ? extras.bio.trim()
        : DEFAULT_BIO;
  }
}

/** Server refresh only when the user explicitly asks. */
async function syncAccountFromServer() {
  const token = getToken();
  if (!token) {
    window.location.href = "login.html";
    return;
  }

  syncAccountBtn.disabled = true;
  try {
    const { user } = await me();
    updateStoredUser(user);
    renderProfileFromCache();
  } catch {
    clearSession();
    window.location.href = "login.html";
  } finally {
    syncAccountBtn.disabled = false;
  }
}

wishlistBtn.addEventListener("click", async () => {
  modal.style.display = "flex";
  const [tCount, pCount] = await Promise.all([
    getTravelCount(),
    getProductCount(),
  ]);
  travelCountEl.textContent = `(${tCount})`;
  productCountEl.textContent = `(${pCount})`;
});

modalClose.addEventListener("click", () => (modal.style.display = "none"));
window.addEventListener("click", (e) => {
  if (e.target === modal) modal.style.display = "none";
});

openTravel.addEventListener("click", () => {
  window.location.href = "wishlist-travel.html";
});
openProduct.addEventListener("click", () => {
  window.location.href = "wishlist-shop.html";
});

async function getTravelCount() {
  try {
    const res = await fetch("/api/wishlist/travel");
    if (!res.ok) throw new Error("no backend");
    const arr = await res.json();
    return arr.length;
  } catch {
    const arr = JSON.parse(localStorage.getItem("travelWishlist") || "[]");
    return arr.length;
  }
}

async function getProductCount() {
  try {
    const res = await fetch("/api/wishlist/shop");
    if (!res.ok) throw new Error("no backend");
    const arr = await res.json();
    return arr.length;
  } catch {
    const arr = JSON.parse(localStorage.getItem("productWishlist") || "[]");
    return arr.length;
  }
}

syncAccountBtn.addEventListener("click", () => {
  syncAccountFromServer();
});

function openEditModal() {
  const extras = getProfileExtras();
  const bioEl = document.querySelector(".profile-meta .bio");
  const current =
    typeof extras.bio === "string" && extras.bio.trim() !== ""
      ? extras.bio.trim()
      : bioEl && bioEl.textContent !== DEFAULT_BIO
        ? bioEl.textContent.trim()
        : "";
  profileBioInput.value = current;
  editProfileModal.style.display = "flex";
}

function closeEditModal() {
  editProfileModal.style.display = "none";
}

editProfileBtn.addEventListener("click", openEditModal);
editProfileModalClose.addEventListener("click", closeEditModal);
editProfileCancel.addEventListener("click", closeEditModal);
window.addEventListener("click", (e) => {
  if (e.target === editProfileModal) closeEditModal();
});

editProfileSave.addEventListener("click", () => {
  const bio = profileBioInput.value.trim();
  const extras = getProfileExtras();
  extras.bio = bio;
  setProfileExtras(extras);
  renderProfileFromCache();
  closeEditModal();
});

renderProfileFromCache();

const logoutBtn = document.createElement("button");
logoutBtn.textContent = "Logout";
logoutBtn.classList.add("secondary");
logoutBtn.addEventListener("click", () => {
  clearSession();
  window.location.href = "login.html";
});
document.querySelector(".profile-actions").appendChild(logoutBtn);
