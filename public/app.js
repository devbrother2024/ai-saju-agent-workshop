const form = document.querySelector("#chat-form");
const questionInput = document.querySelector("#question");
const conversation = document.querySelector("#conversation");
const serverStatus = document.querySelector("#server-status");
const aiState = document.querySelector("#ai-state");
const topics = Array.from(document.querySelectorAll(".topic"));

const questions = {
  결혼운: "올해 결혼을 진지하게 생각해도 좋은 시기인가요?",
  재물운: "올해 재물운의 흐름과 돈을 관리할 때 주의할 점이 궁금해요.",
  자녀운: "앞으로 자녀와의 인연이나 가족운은 어떻게 흘러갈까요?",
  직업운: "지금 이직을 준비하는 게 좋을지 현재 회사에 더 머무는 게 좋을지 궁금해요."
};

let selectedTopic = "결혼운";

function createMessage(role, label, text, state = "") {
  const article = document.createElement("article");
  article.className = ["message", role, state].filter(Boolean).join(" ");

  const meta = document.createElement("small");
  meta.textContent = label;
  const body = document.createElement("p");
  body.textContent = text;
  article.append(meta, body);

  return article;
}

function renderConversation(...messages) {
  conversation.replaceChildren(...messages);
}

topics.forEach((button) => {
  button.addEventListener("click", () => {
    selectedTopic = button.dataset.topic;
    topics.forEach((candidate) => candidate.classList.toggle("active", candidate === button));
    questionInput.value = questions[selectedTopic];
    questionInput.focus();
  });
});

async function checkHealth() {
  try {
    const response = await fetch("/health");
    if (!response.ok) throw new Error("health check failed");
    const health = await response.json();
    serverStatus.textContent = "SERVER · OK";
    serverStatus.classList.add("ready");
    aiState.textContent = health.ai === "ready" ? "CLAUDE READY" : "STARTER";
  } catch {
    serverStatus.textContent = "SERVER · ERROR";
    serverStatus.classList.add("error");
  }
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const question = questionInput.value.trim();
  if (!question) return;

  renderConversation(
    createMessage("user", selectedTopic, question),
    createMessage("assistant", "CLAUDE", "답변을 생성하고 있습니다.", "loading")
  );

  try {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        profileId: "fictional-yuna",
        topic: selectedTopic,
        question
      })
    });
    const payload = await response.json();
    if (!response.ok) throw new Error(payload.message ?? payload.error ?? "요청에 실패했습니다.");

    renderConversation(
      createMessage("user", selectedTopic, question),
      createMessage("assistant", "CLAUDE", payload.answer)
    );
    aiState.textContent = "CLAUDE READY";
  } catch (error) {
    renderConversation(
      createMessage("user", selectedTopic, question),
      createMessage("assistant", "아직 구현 전", error.message, "error")
    );
  }
});

void checkHealth();
