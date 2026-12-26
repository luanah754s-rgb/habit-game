const modalBackdrop = document.getElementById("modalBackdrop");
const addHabitBtn = document.getElementById("addHabitBtn");
const modalClose = document.getElementById("modalClose");
const saveHabitBtn = document.getElementById("saveHabitBtn");
const habitsList = document.getElementById("habitsList");
const toast = document.getElementById("toast");
const storageKey = `level-habits-v1:${location.pathname.split("/").filter(Boolean)[0] || "root"}`;
const initialState = {
  habits: [
    { id: "water", name: "Beber água", description: "8 copos por dia", progress: "6", goal: "8 copos", icon: "💧", color: "blue", completed: false },
    { id: "read", name: "Ler por 20 minutos", description: "Todos os dias", progress: "20", goal: "20 min", icon: "📖", color: "amber", completed: true },
    { id: "meditate", name: "Meditar", description: "10 minutos", progress: "0", goal: "10 min", icon: "✦", color: "coral", completed: false },
    { id: "exercise", name: "Exercitar", description: "3 vezes por semana", progress: "30", goal: "30 min", icon: "⚡", color: "green", completed: false }
  ],
  xp: 740,
  level: 12,
  streak: 12,
  week: { days: [true, true, true, true, true, false, false], completion: 87, xp: 320 },
  achievement: { title: "Persistente", description: "Complete 7 dias seguidos" }
};

function loadState() {
  const stored = localStorage.getItem(storageKey);
  if (!stored) return structuredClone(initialState);
  try {
    const parsed = JSON.parse(stored);
    if (!Array.isArray(parsed.habits) || !Number.isFinite(parsed.xp) || !Number.isFinite(parsed.level)) {
      throw new TypeError("Formato de dados inválido");
    }
    return parsed;
  } catch (error) {
    console.error("Não foi possível ler os dados salvos:", error);
    showToast("Os dados salvos estão inválidos; começando uma nova jornada.");
    return structuredClone(initialState);
  }
}

let state;
try {
  state = loadState();
} catch (error) {
  console.error("Não foi possível acessar o armazenamento local:", error);
  state = structuredClone(initialState);
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => toast.classList.remove("show"), 2200);
}

function saveState() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(state));
  } catch (error) {
    console.error("Não foi possível salvar os dados:", error);
    showToast("Não foi possível salvar neste aparelho.");
  }
}

function createHabitCard(habit) {
  const article = document.createElement("article");
  article.className = `habit-card${habit.completed ? " completed" : ""}`;
  article.dataset.habit = habit.id;

  const check = document.createElement("button");
  check.className = "habit-check";
  check.setAttribute("aria-label", `${habit.completed ? "Desmarcar" : "Marcar"} ${habit.name}`);
  if (habit.completed) {
    check.innerHTML = '<svg viewBox="0 0 24 24"><path d="m6 12 4 4 8-8"/></svg>';
  }

  const icon = document.createElement("div");
  icon.className = `habit-icon ${habit.color || "green"}`;
  icon.textContent = habit.icon || "★";

  const info = document.createElement("div");
  info.className = "habit-info";
  const name = document.createElement("h3");
  name.textContent = habit.name;
  const description = document.createElement("p");
  description.textContent = habit.description;
  info.append(name, description);

  const progress = document.createElement("div");
  progress.className = "habit-progress";
  const amount = document.createElement("strong");
  amount.textContent = habit.progress;
  const goal = document.createElement("span");
  goal.textContent = `/ ${habit.goal}`;
  progress.append(amount, goal);

  const more = document.createElement("button");
  more.className = "more-button";
  more.setAttribute("aria-label", "Mais opções");
  more.textContent = "•••";
  article.append(check, icon, info, progress, more);
  return article;
}

function renderState() {
  habitsList.replaceChildren(...state.habits.map(createHabitCard));
  document.getElementById("streakCount").textContent = state.streak;
  document.querySelector(".profile-copy span").textContent = `Nível ${state.level}`;
  document.querySelector(".level-number strong").textContent = state.level;
  document.querySelector(".level-card h3").innerHTML = `${state.xp} <span>/ 1.000 XP</span>`;
  document.querySelector(".xp-bar span").style.width = `${state.xp / 10}%`;
  document.querySelector(".level-card p").textContent = `${1000 - state.xp} XP para o próximo nível`;
  document.querySelector(".ring-value").style.strokeDashoffset = String(326.7 * (1 - state.xp / 1000));
  document.querySelectorAll(".week-days i").forEach((day, index) => day.classList.toggle("done", state.week.days[index]));
  document.querySelector(".week-card .card-title span").textContent = `${state.week.days.filter(Boolean).length}/7 hábitos`;
  document.querySelector(".week-stats div:first-child strong").textContent = `${state.week.completion}%`;
  document.querySelector(".week-stats div:last-child strong").textContent = `+${state.week.xp}`;
  document.querySelector(".achievement-card h3").textContent = state.achievement.title;
  document.querySelector(".achievement-card p").textContent = state.achievement.description;
  const now = new Date();
  document.getElementById("todayLabel").textContent = new Intl.DateTimeFormat("pt-BR", {
    weekday: "long", day: "numeric", month: "long"
  }).format(now).toLocaleUpperCase("pt-BR");
}

renderState();

function openModal() {
  modalBackdrop.hidden = false;
  document.getElementById("habitName").focus();
}

function closeModal() {
  modalBackdrop.hidden = true;
  document.getElementById("habitName").value = "";
  document.getElementById("habitGoal").value = "";
}

addHabitBtn.addEventListener("click", openModal);
modalClose.addEventListener("click", closeModal);
modalBackdrop.addEventListener("click", (event) => {
  if (event.target === modalBackdrop) closeModal();
});

saveHabitBtn.addEventListener("click", () => {
  const name = document.getElementById("habitName").value.trim();
  const goal = document.getElementById("habitGoal").value.trim();
  if (!name) {
    showToast("Dê um nome ao seu hábito");
    return;
  }

  const habit = {
    id: `habit-${Date.now()}`,
    name,
    description: "Todos os dias",
    progress: "0",
    goal: goal || "1 meta",
    icon: "★",
    color: "green",
    completed: false
  };
  state.habits.push(habit);
  habitsList.append(createHabitCard(habit));
  saveState();
  closeModal();
  showToast("Novo hábito criado");
});

habitsList.addEventListener("click", (event) => {
  const check = event.target.closest(".habit-check");
  if (!check) return;
  const card = check.closest(".habit-card");
  const habit = state.habits.find((item) => item.id === card.dataset.habit);
  if (!habit) return;
  habit.completed = !habit.completed;
  const isCompleted = card.classList.toggle("completed", habit.completed);
  check.setAttribute("aria-label", `${isCompleted ? "Desmarcar" : "Marcar"} ${habit.name}`);

  if (isCompleted) {
    check.innerHTML = `<svg viewBox="0 0 24 24"><path d="m6 12 4 4 8-8"/></svg>`;
    state.xp += 20;
    state.week.xp += 20;
    const today = (new Date().getDay() + 6) % 7;
    state.week.days[today] = true;
    if (state.xp >= 1000) {
      state.level += 1;
      state.xp -= 1000;
      showToast(`Nível ${state.level}! +20 XP`);
    } else {
      showToast("+20 XP");
    }
  } else {
    check.innerHTML = "";
    state.xp = Math.max(0, state.xp - 20);
    state.week.xp = Math.max(0, state.week.xp - 20);
  }
  renderState();
  saveState();
});

document.querySelectorAll(".nav-item[data-view]").forEach((item) => {
  item.addEventListener("click", () => {
    document.querySelectorAll(".nav-item[data-view]").forEach((nav) => nav.classList.remove("active"));
    item.classList.add("active");
    if (item.dataset.view !== "hoje") showToast(`${item.textContent.trim()} em breve`);
  });
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !modalBackdrop.hidden) closeModal();
});

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./service-worker.js")
      .catch((error) => {
        console.error("Não foi possível instalar o modo offline:", error);
        showToast("O modo offline não pôde ser ativado.");
      });
  });
}
