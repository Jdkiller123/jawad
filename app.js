const form = document.querySelector("#routine-form");
const routineList = document.querySelector("#routine-list");
const routineTemplate = document.querySelector("#routine-card");
const routineCount = document.querySelector("#routine-count");
const focusCount = document.querySelector("#focus-count");
const clearAllButton = document.querySelector("#clear-all");

const STORAGE_KEY = "fitness-routines";

const state = {
  routines: [],
  editId: null,
};

const loadRoutines = () => {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (!stored) {
    return [];
  }

  try {
    const parsed = JSON.parse(stored);
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    return [];
  }
};

const saveRoutines = () => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state.routines));
};

const updateSummary = () => {
  routineCount.textContent = state.routines.length.toString();

  const focusSet = new Set(state.routines.map((routine) => routine.focus.toLowerCase()));
  focusCount.textContent = focusSet.size.toString();
};

const buildDetailRow = (label, value) => {
  const row = document.createElement("p");
  const title = document.createElement("span");
  title.textContent = `${label}: `;
  row.append(title, document.createTextNode(value));
  return row;
};

const renderRoutines = () => {
  routineList.innerHTML = "";

  if (state.routines.length === 0) {
    const emptyState = document.createElement("p");
    emptyState.textContent = "Start by adding your first routine.";
    emptyState.classList.add("empty-state");
    routineList.appendChild(emptyState);
    updateSummary();
    return;
  }

  state.routines
    .sort((a, b) => a.dayIndex - b.dayIndex)
    .forEach((routine) => {
      const card = routineTemplate.content.cloneNode(true);
      card.querySelector(".routine-card__day").textContent = routine.day;
      card.querySelector(".routine-card__focus").textContent = routine.focus;
      card.querySelector(
        ".routine-card__meta"
      ).textContent = `${routine.duration} min · ${routine.energy}`;

      const detail = card.querySelector(".routine-card__detail");
      detail.append(
        buildDetailRow("Warmup", routine.warmup),
        buildDetailRow("Workout", routine.workout),
        buildDetailRow("Cooldown", routine.cooldown)
      );

      const editButton = card.querySelector('[data-action="edit"]');
      const deleteButton = card.querySelector('[data-action="delete"]');
      editButton.addEventListener("click", () => startEdit(routine.id));
      deleteButton.addEventListener("click", () => deleteRoutine(routine.id));

      routineList.appendChild(card);
    });

  updateSummary();
};

const resetForm = () => {
  form.reset();
  form.querySelector("#duration").value = "45";
  state.editId = null;
  form.querySelector("button[type='submit']").textContent = "Add routine";
};

const populateForm = (routine) => {
  form.day.value = routine.day;
  form.focus.value = routine.focus;
  form.warmup.value = routine.warmup;
  form.workout.value = routine.workout;
  form.cooldown.value = routine.cooldown;
  form.duration.value = routine.duration;
  form.energy.value = routine.energy;
};

const startEdit = (id) => {
  const routine = state.routines.find((item) => item.id === id);
  if (!routine) {
    return;
  }

  state.editId = id;
  populateForm(routine);
  form.querySelector("button[type='submit']").textContent = "Update routine";
  form.scrollIntoView({ behavior: "smooth", block: "start" });
};

const deleteRoutine = (id) => {
  state.routines = state.routines.filter((routine) => routine.id !== id);
  saveRoutines();
  renderRoutines();

  if (state.editId === id) {
    resetForm();
  }
};

const getDayIndex = (day) => {
  const days = [
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
    "Sunday",
  ];
  return days.indexOf(day);
};

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const formData = new FormData(form);
  const routine = {
    id: state.editId ?? crypto.randomUUID(),
    day: formData.get("day"),
    dayIndex: getDayIndex(formData.get("day")),
    focus: formData.get("focus").trim(),
    warmup: formData.get("warmup").trim(),
    workout: formData.get("workout").trim(),
    cooldown: formData.get("cooldown").trim(),
    duration: formData.get("duration"),
    energy: formData.get("energy"),
  };

  if (state.editId) {
    state.routines = state.routines.map((item) => (item.id === routine.id ? routine : item));
  } else {
    state.routines.push(routine);
  }

  saveRoutines();
  renderRoutines();
  resetForm();
});

clearAllButton.addEventListener("click", () => {
  state.routines = [];
  saveRoutines();
  renderRoutines();
  resetForm();
});

state.routines = loadRoutines();
renderRoutines();
