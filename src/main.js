const password = document.querySelector(".password");
const length = document.querySelector("#character-length");
const lengthDisplay = document.querySelector(".length-heading span");
const options = [...document.querySelectorAll(".switch")];
const optionsMessage = document.querySelector(".options-message");
const generate = document.querySelector(".generate");
const copy = document.querySelector(".copy");
const feedback = document.querySelector(".feedback");
const strength = document.querySelector(".strength-value");
const strengthLabel = strength.querySelector("span");
const bars = strength.querySelectorAll(".bars span");

const characterSets = {
  lowercase: "abcdefghijklmnopqrstuvwxyz",
  uppercase: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
  numbers: "0123456789",
  symbols: "!@#$%^&*",
};
const strengthLabels = ["Weak", "Medium", "Strong", "Perfect"];
const randomByte = new Uint8Array(1);
let generation = 0;
let copying = false;
let copyNotice;

function randomItem(items) {
  // Discard the incomplete last set of indices to avoid modulo bias.
  const limit = 256 - (256 % items.length);
  do {
    crypto.getRandomValues(randomByte);
  } while (randomByte[0] >= limit);
  return items[randomByte[0] % items.length];
}

function updateLength() {
  lengthDisplay.textContent = length.value;
  length.style.setProperty("--progress", `${((length.valueAsNumber - 1) / 31) * 100}%`);
}

function updateOptions() {
  generate.disabled = options.every((option) => !option.checked);
  optionsMessage.hidden = !generate.disabled;
}

function clearCopyNotice() {
  clearTimeout(copyNotice);
  copy.removeAttribute("data-copied");
  feedback.className = "feedback";
  feedback.textContent = "";
}

function generatePassword() {
  const enabled = options
    .filter((option) => option.checked)
    .map((option) => characterSets[option.name]);
  if (enabled.length === 0) return;

  const size = length.valueAsNumber;
  const used = new Set();
  let value = "";
  for (let index = 0; index < size; index++) {
    const characters = randomItem(enabled);
    used.add(characters);
    value += randomItem(characters);
  }

  let level = 1;
  if (size >= 16 && used.size >= 3) level = 4;
  else if (size >= 16 || (size >= 12 && used.size >= 2)) level = 3;
  else if (size >= 8) level = 2;

  clearCopyNotice();
  generation++;
  password.textContent = value;
  copy.disabled = false;
  strength.dataset.level = level;
  strengthLabel.textContent = strengthLabels[level - 1];
  bars.forEach((bar, index) => bar.classList.toggle("filled", index < level));
}

function copyWithSelection() {
  const selection = window.getSelection();
  const range = document.createRange();
  range.selectNodeContents(password);
  selection.removeAllRanges();
  selection.addRange(range);
  try {
    return document.execCommand("copy");
  } finally {
    selection.removeAllRanges();
  }
}

async function copyPassword() {
  if (copying || copy.hasAttribute("data-copied")) return;
  const copiedGeneration = generation;
  let copied = false;
  copying = true;
  try {
    if (navigator.clipboard) {
      await navigator.clipboard.writeText(password.textContent);
      copied = true;
    } else {
      copied = copyWithSelection();
    }
  } catch {
    // The browser can block clipboard access.
  } finally {
    copying = false;
  }

  if (generation !== copiedGeneration) return;
  clearCopyNotice();
  if (copied) {
    copy.setAttribute("data-copied", "");
    feedback.classList.add("visually-hidden");
    feedback.textContent = "Password copied";
    copyNotice = setTimeout(clearCopyNotice, 1600);
  } else {
    feedback.classList.add("has-feedback");
    feedback.textContent = "Copy failed. Select the password to copy it.";
  }
}

const appearance = document.querySelector(".appearance");
const systemTheme = window.matchMedia("(prefers-color-scheme: dark)");
const root = document.documentElement;
const themeKey = "isDarkTheme";

function syncThemeButton() {
  const dark = root.dataset.theme ? root.dataset.theme === "dark" : systemTheme.matches;
  appearance.setAttribute("aria-pressed", String(dark));
}

try {
  const savedTheme = localStorage.getItem(themeKey);
  if (savedTheme !== null) root.dataset.theme = savedTheme === "true" ? "dark" : "light";
} catch {
  // System appearance still applies when storage is disabled.
}

appearance.addEventListener("click", () => {
  const dark = appearance.getAttribute("aria-pressed") !== "true";
  root.dataset.theme = dark ? "dark" : "light";
  syncThemeButton();
  try {
    localStorage.setItem(themeKey, String(dark));
  } catch {
    // The selected appearance still applies for this page.
  }
});
systemTheme.addEventListener("change", syncThemeButton);
syncThemeButton();
appearance.disabled = false;

length.addEventListener("input", updateLength);
options.forEach((option) => option.addEventListener("change", updateOptions));
generate.addEventListener("click", generatePassword);
copy.addEventListener("click", copyPassword);
updateLength();
updateOptions();
generatePassword();
