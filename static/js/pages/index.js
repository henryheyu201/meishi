import { plumLogoHTML } from "../brand.js";
import { applySavedCopy, enableCopyEditMode } from "../copy-edit.js";
import { classifyQuestionRisk, getQuestionRiskMessage } from "../lib/question-safety.js";

const landingGate = document.getElementById("landing-gate");
const questionShell = document.getElementById("question-shell");
const enterButton = document.getElementById("enter-button");
const transitionScreen = document.getElementById("enter-transition");
const transitionVideo = transitionScreen.querySelector(".transition-video");
const params = new URLSearchParams(window.location.search);
const editMode = params.has("edit");

function showQuestionShell() {
  landingGate.classList.add("is-done");
  landingGate.setAttribute("hidden", "");
  questionShell.hidden = false;
  questionShell.classList.remove("is-hidden");
  sessionStorage.setItem("meishi_entered", "true");
  const brandCenter = questionShell.querySelector("[data-brand-center]");
  if (brandCenter) brandCenter.innerHTML = plumLogoHTML();
  applySavedCopy(questionShell);
  if (editMode) enableCopyEditMode();
  const video = landingGate.querySelector(".landing-video");
  if (video) {
    video.pause();
    video.removeAttribute("src");
    video.load();
  }
}

function enterExperience() {
  if (transitionScreen.classList.contains("is-playing")) return;
  if (window.MeishiBgm && typeof window.MeishiBgm.unlock === "function") {
    window.MeishiBgm.unlock();
  }
  let done = false;
  const finish = () => {
    if (done) return;
    done = true;
    transitionScreen.classList.remove("is-playing");
    transitionScreen.setAttribute("aria-hidden", "true");
    showQuestionShell();
  };

  transitionScreen.classList.add("is-playing");
  transitionScreen.setAttribute("aria-hidden", "false");
  transitionVideo.currentTime = 0;
  transitionVideo.play().catch(() => finish());
  transitionVideo.addEventListener("ended", finish, { once: true });
  transitionVideo.addEventListener("error", finish, { once: true });
  window.setTimeout(finish, 8000);
}

const forceLanding = params.has("landing");
if (forceLanding) sessionStorage.removeItem("meishi_entered");

// 编辑模式 / 同会话返回：直接进入问事，跳过落地视频
if (editMode || (!forceLanding && sessionStorage.getItem("meishi_entered") === "true")) {
  showQuestionShell();
} else {
  enterButton.addEventListener("click", enterExperience);
}

const questionEl = document.getElementById("question");
const agreeEl = document.getElementById("agree");
const submitEl = document.getElementById("submit-question");
const countEl = document.getElementById("question-count");
const errorBox = document.getElementById("question-error");
const errorText = errorBox.querySelector("p");

function sync() {
  const question = questionEl.value;
  countEl.textContent = `${question.length} / 200`;
  submitEl.disabled = !(question.trim() && agreeEl.checked);
}

function showError(message) {
  if (!message) {
    errorBox.classList.add("hidden");
    questionEl.removeAttribute("aria-describedby");
    return;
  }
  errorText.textContent = message;
  errorBox.classList.remove("hidden");
  questionEl.setAttribute("aria-describedby", "question-error");
}

questionEl.addEventListener("input", () => {
  showError("");
  sync();
});
agreeEl.addEventListener("change", sync);

submitEl.addEventListener("click", () => {
  const question = questionEl.value.trim();
  if (!question || !agreeEl.checked) return;
  const risk = classifyQuestionRisk(question);
  if (risk) {
    showError(getQuestionRiskMessage(risk));
    return;
  }
  sessionStorage.setItem("meishi_current_question", question);
  window.location.href = "numbers.html";
});

sync();
