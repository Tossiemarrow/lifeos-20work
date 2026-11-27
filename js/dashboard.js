// LIFEOS dashboard: tasks and habits are stored in this browser using LocalStorage.
const PROFILES_KEY = "lifeos-profiles-v1";
const ACTIVE_PROFILE_KEY = "lifeos-active-profile-v1";
let profiles = JSON.parse(localStorage.getItem(PROFILES_KEY) || "[]");
let activeProfile = profiles.find((profile) => profile.id === localStorage.getItem(ACTIVE_PROFILE_KEY)) || null;
let STORAGE_KEY = activeProfile ? `lifeos-data-${activeProfile.id}` : "lifeos-data-unassigned";

const defaultData = {
  tasks: [
    { id: 1, title: "Plan the week ahead", priority: "high", completed: false },
    { id: 2, title: "Read for 20 minutes", priority: "low", completed: false },
    { id: 3, title: "Prepare project notes", priority: "medium", completed: true }
  ],
  habits: [
    { id: 1, name: "Drink 8 glasses of water", symbol: "◉", completed: false },
    { id: 2, name: "Read for 20 minutes", symbol: "▤", completed: false },
    { id: 3, name: "Morning movement", symbol: "↗", completed: true },
    { id: 4, name: "Plan tomorrow", symbol: "✦", completed: false }
  ],
  events: [], notes: [], transactions: [], journal: []
};

function loadData() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    const loaded = saved ? JSON.parse(saved) : structuredClone(defaultData);
    // Add new LIFEOS modules safely for profiles created with an older version.
    for (const key of ["tasks", "habits", "events", "notes", "transactions", "journal"]) {
      if (!Array.isArray(loaded[key])) loaded[key] = structuredClone(defaultData[key] || []);
    }
    return loaded;
  } catch (error) {
    console.warn("Could not read saved LIFEOS data. Loading sample data.", error);
    return structuredClone(defaultData);
  }
}

let data = loadData();
const $ = (selector) => document.querySelector(selector);

function saveData() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

function saveProfiles() {
  localStorage.setItem(PROFILES_KEY, JSON.stringify(profiles));
}

function showProfilePicker() {
  const picker = $("#profile-screen");
  const app = $("#app-layout");
  picker.hidden = false;
  app.hidden = true;
  const list = $("#profile-list");
  list.innerHTML = "";
  profiles.forEach((profile) => {
    const button = document.createElement("button");
    button.className = "profile-card";
    const avatar = document.createElement("span");
    avatar.className = "profile-avatar";
    avatar.style.setProperty("--avatar-color", profile.color || "#9168ed");
    if (profile.photo) {
      const image = document.createElement("img"); image.src = profile.photo; image.alt = ""; avatar.append(image);
    } else { avatar.textContent = profile.avatar || profile.name.trim().charAt(0).toUpperCase(); }
    const label = document.createElement("span");
    label.className = "profile-card-name";
    label.textContent = profile.name;
    const hint = document.createElement("small");
    hint.textContent = "Open workspace";
    const deleteButton = document.createElement("button");
    deleteButton.className = "profile-card-delete";
    deleteButton.type = "button";
    deleteButton.textContent = "Delete";
    deleteButton.setAttribute("aria-label", `Delete ${profile.name} profile`);
    deleteButton.addEventListener("click", (event) => {
      event.stopPropagation();
      deleteProfile(profile);
    });
    button.append(avatar, label, hint, deleteButton);
    button.addEventListener("click", () => activateProfile(profile));
    list.append(button);
  });
}

function activateProfile(profile) {
  activeProfile = profile;
  localStorage.setItem(ACTIVE_PROFILE_KEY, profile.id);
  STORAGE_KEY = `lifeos-data-${profile.id}`;
  data = loadData();
  $("#profile-screen").hidden = true;
  $("#app-layout").hidden = false;
  updateProfileUI();
  renderAll();
}

function updateProfileUI() {
  const name = activeProfile?.name || "Guest";
  document.querySelectorAll(".profile-name").forEach((el) => el.textContent = name);
  document.querySelectorAll(".profile-initial").forEach((el) => {
    el.textContent = activeProfile?.photo ? "" : (activeProfile?.avatar || name.trim().charAt(0).toUpperCase());
    el.style.background = activeProfile?.color ? `linear-gradient(135deg, ${activeProfile.color}, #5488ed)` : "";
    el.style.backgroundImage = activeProfile?.photo ? `url("${activeProfile.photo}")` : "";
    el.classList.toggle("has-profile-photo", Boolean(activeProfile?.photo));
  });
  document.documentElement.style.setProperty("--profile-accent", activeProfile?.color || "#9168ed");
  const greeting = $("#welcome-name");
  if (greeting) greeting.textContent = name;
  const theme = activeProfile?.theme || "dark";
  document.body.classList.toggle("light-theme", theme === "light");
  localStorage.setItem("lifeos-theme", theme);
}

$("#create-profile-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const input = $("#new-profile-name");
  const name = input.value.trim();
  if (!name) return;
  if (profiles.some((profile) => profile.name.toLowerCase() === name.toLowerCase())) {
    $("#profile-error").textContent = "That profile name already exists on this browser.";
    return;
  }
  const photoFile = $("#new-profile-photo").files[0];
  const finishCreate = (photo = "") => {
    const profile = { id: `p-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, name, avatar: $("#new-profile-avatar").value, color: $("#new-profile-color").value, theme: "dark", photo };
    profiles.push(profile); saveProfiles(); input.value = ""; $("#new-profile-photo").value = ""; $("#profile-error").textContent = ""; activateProfile(profile);
  };
  if (photoFile) {
    if (photoFile.size > 1024 * 1024) { $("#profile-error").textContent = "Please choose an image smaller than 1 MB."; return; }
    const reader = new FileReader(); reader.onload = () => finishCreate(reader.result); reader.readAsDataURL(photoFile);
  } else finishCreate();
});

$("#switch-profile").addEventListener("click", showProfilePicker);
$("#profile-change-top").addEventListener("click", showProfilePicker);
function openProfileSettings() {
  if (!activeProfile) return;
  $("#edit-profile-name").value = activeProfile.name;
  $("#edit-profile-avatar").value = activeProfile.avatar || "🙂";
  $("#edit-profile-color").value = activeProfile.color || "#9168ed";
  $("#edit-profile-theme").value = activeProfile.theme || "dark";
  $("#edit-profile-photo").value = "";
  $("#settings-error").textContent = "";
  $("#profile-modal").hidden = false;
}
$("#edit-profile").addEventListener("click", openProfileSettings);
$("#close-profile-modal").addEventListener("click", () => $("#profile-modal").hidden = true);
$("#profile-modal").addEventListener("click", (event) => { if (event.target.id === "profile-modal") $("#profile-modal").hidden = true; });
$("#profile-settings-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const name = $("#edit-profile-name").value.trim();
  if (!name) return;
  if (profiles.some((p) => p.id !== activeProfile.id && p.name.toLowerCase() === name.toLowerCase())) {
    $("#settings-error").textContent = "Another profile already uses that name."; return;
  }
  const file = $("#edit-profile-photo").files[0];
  const apply = (photo) => {
    activeProfile.name = name; activeProfile.avatar = $("#edit-profile-avatar").value; activeProfile.color = $("#edit-profile-color").value; activeProfile.theme = $("#edit-profile-theme").value;
    if (photo !== undefined) activeProfile.photo = photo;
    saveProfiles(); updateProfileUI(); showProfilePicker(); activateProfile(activeProfile); $("#profile-modal").hidden = true; showToast("Profile settings saved.");
  };
  if (file) {
    if (file.size > 1024 * 1024) { $("#settings-error").textContent = "Please choose an image smaller than 1 MB."; return; }
    const reader = new FileReader(); reader.onload = () => apply(reader.result); reader.readAsDataURL(file);
  } else apply(undefined);
});
$("#remove-profile-photo").addEventListener("click", () => {
  activeProfile.photo = ""; saveProfiles(); updateProfileUI(); $("#profile-modal").hidden = true; showToast("Profile picture removed.");
});
$("#delete-current-profile").addEventListener("click", () => {
  if (activeProfile) deleteProfile(activeProfile);
  $("#profile-modal").hidden = true;
});

function deleteProfile(profile) {
  const confirmed = window.confirm(`Delete the profile "${profile.name}" and all of its tasks and habits from this browser? This cannot be undone.`);
  if (!confirmed) return;

  localStorage.removeItem(`lifeos-data-${profile.id}`);
  profiles = profiles.filter((item) => item.id !== profile.id);
  saveProfiles();

  if (activeProfile?.id === profile.id) {
    activeProfile = null;
    localStorage.removeItem(ACTIVE_PROFILE_KEY);
    STORAGE_KEY = "lifeos-data-unassigned";
    data = structuredClone(defaultData);
  }

  showProfilePicker();
}

function showToast(message) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.classList.add("show");
  window.clearTimeout(showToast.timeout);
  showToast.timeout = window.setTimeout(() => toast.classList.remove("show"), 2300);
}

function renderTasks(containerSelector, emptySelector, todayOnly = false) {
  const container = $(containerSelector);
  if (!container) return;
  container.innerHTML = "";
  const today = getLocalDateString();
  const visibleTasks = todayOnly
    ? data.tasks.filter((task) => !task.dueDate || task.dueDate === today)
    : data.tasks;

  visibleTasks.forEach((task) => {
    const row = document.createElement("div");
    row.className = `task-item ${task.completed ? "completed" : ""}`;

    const check = document.createElement("button");
    check.className = `task-check ${task.completed ? "done" : ""}`;
    check.type = "button";
    check.textContent = task.completed ? "✓" : "";
    check.setAttribute("aria-label", task.completed ? "Mark task incomplete" : "Mark task complete");
    check.addEventListener("click", () => {
      task.completed = !task.completed;
      saveData();
      renderAll();
      showToast(task.completed ? "Task completed. Nice work!" : "Task moved back to your list.");
    });

    const name = document.createElement("span");
    name.className = "task-name";
    name.textContent = task.title;

    const priority = document.createElement("span");
    priority.className = `priority ${task.priority}`;
    priority.textContent = task.priority;

    const remove = document.createElement("button");
    remove.className = "delete-task";
    remove.type = "button";
    remove.textContent = "×";
    remove.setAttribute("aria-label", `Delete ${task.title}`);
    remove.addEventListener("click", () => {
      data.tasks = data.tasks.filter((item) => item.id !== task.id);
      saveData();
      renderAll();
      showToast("Task deleted.");
    });

    if (task.dueDate) {
      const date = document.createElement("small");
      date.className = "task-deadline";
      date.textContent = task.dueDate === today ? "Today" : task.dueDate;
      row.append(check, name, date, priority, remove);
    } else {
      row.append(check, name, priority, remove);
    }
    container.append(row);
  });

  if (emptySelector) {
    const empty = $(emptySelector);
    if (empty) empty.hidden = visibleTasks.length !== 0;
  }
}

function renderHabits(containerSelector) {
  const container = $(containerSelector);
  if (!container) return;
  container.innerHTML = "";

  data.habits.forEach((habit) => {
    const row = document.createElement("div");
    row.className = "habit-item";

    const symbol = document.createElement("span");
    symbol.className = "habit-symbol";
    symbol.textContent = habit.symbol;

    const name = document.createElement("span");
    name.className = "habit-name";
    name.textContent = habit.name;

    const check = document.createElement("button");
    check.className = `habit-check ${habit.completed ? "checked" : ""}`;
    check.type = "button";
    check.textContent = "✓";
    check.setAttribute("aria-label", `${habit.completed ? "Uncheck" : "Complete"} ${habit.name}`);
    check.addEventListener("click", () => {
      habit.completed = !habit.completed;
      saveData();
      renderAll();
      showToast(habit.completed ? "Habit checked off. Keep it up!" : "Habit check-in undone.");
    });

    row.append(symbol, name, check);
    container.append(row);
  });
}

function renderStats() {
  const total = data.tasks.length;
  const completed = data.tasks.filter((task) => task.completed).length;
  const percent = total ? Math.round((completed / total) * 100) : 0;
  const activeHabits = data.habits.length;
  const completedHabits = data.habits.filter((habit) => habit.completed).length;

  $("#completed-count").textContent = completed;
  $("#task-total").textContent = `/ ${total} total`;
  $("#task-progress").style.width = `${percent}%`;
  $("#focus-percent").textContent = `${percent}%`;
  $("#focus-message").textContent = total === 0 ? "Add a task to get started" : percent === 100 ? "Everything on your list is done!" : "One step at a time";
  $("#habit-count").textContent = activeHabits;
  $("#habit-completion").textContent = `${completedHabits} / ${activeHabits}`;
  $("#habits-page-count").textContent = `${completedHabits} completed`;
  $("#nav-task-count").textContent = total;
  $("#habit-dots").innerHTML = Array.from({ length: 7 }, (_, index) =>
    `<i class="${index < completedHabits ? "filled" : ""}"></i>`
  ).join("");
}

function renderAll() {
  renderTasks("#task-list", "#task-empty", true);
  renderTasks("#all-task-list");
  renderHabits("#habit-list");
  renderHabits("#habits-page-list");
  renderStats();
  renderEvents(); renderNotes(); renderMoney(); renderJournal();
}

function getLocalDateString(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function addTask(inputSelector, prioritySelector, dueDate = "") {
  const input = $(inputSelector);
  const title = input.value.trim();
  if (!title) return;

  data.tasks.unshift({
    id: Date.now(),
    title,
    priority: $(prioritySelector).value,
    dueDate,
    completed: false
  });

  input.value = "";
  saveData();
  renderAll();
  showToast(dueDate === getLocalDateString() ? "Added to today's tasks." : "Your new task has been added.");
}

$("#task-form").addEventListener("submit", (event) => {

    event.preventDefault();

    addTask("#task-input", "#task-priority", getLocalDateString());

});
$("#add-task-open").addEventListener("click", () => {
  $("#task-input").focus();
  $("#task-input").scrollIntoView({ behavior: "smooth", block: "center" });
});
$("#all-task-form").addEventListener("submit", (event) => {
  event.preventDefault();
  addTask("#all-task-input", "#all-task-priority");
});

// Switch between the dashboard's Overview, Tasks and Habits views.
const viewIds = ["overview", "tasks", "habits", "calendar", "notes", "money", "journal"];
function setView(viewName) {
  viewIds.forEach((name) => {
    const section = $(`#${name}-view`);
    if (section) section.hidden = name !== viewName;
  });
  document.querySelectorAll("[data-view]").forEach((link) => {
    link.classList.toggle("active", link.dataset.view === viewName);
  });
  $("#breadcrumb-title").textContent = viewName[0].toUpperCase() + viewName.slice(1);
  $("#sidebar").classList.remove("open");
}
document.querySelectorAll("[data-view]").forEach((link) => {
  link.addEventListener("click", (event) => {
    event.preventDefault();
    setView(link.dataset.view);
  });
});

// Date labels use the visitor's local date and time.
const now = new Date();
$("#top-date").textContent = now.toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" });
$("#day-name").textContent = now.toLocaleDateString(undefined, { weekday: "long" }).toUpperCase();
$("#day-number").textContent = now.getDate();
$("#month-name").textContent = now.toLocaleDateString(undefined, { month: "long", year: "numeric" }).toUpperCase();
const hour = now.getHours();
const greetingText = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
$("#welcome-greeting").textContent = greetingText;
$("#welcome-message").textContent = hour < 12 ? "A fresh day is a fresh opportunity. Let's make it count." : hour < 18 ? "Take a breath, focus on what matters, and keep moving forward." : "Reflect on today's wins and give yourself credit for the progress you made.";
$("#money-date").value = getLocalDateString();
$("#event-date").value = getLocalDateString();

// Theme preference is also remembered in LocalStorage.
const savedTheme = localStorage.getItem("lifeos-theme");
if (savedTheme === "light") document.body.classList.add("light-theme");
$("#theme-toggle").addEventListener("click", () => {
  document.body.classList.toggle("light-theme");
  const theme = document.body.classList.contains("light-theme") ? "light" : "dark";
  localStorage.setItem("lifeos-theme", theme);
  if (activeProfile) { activeProfile.theme = theme; saveProfiles(); }
});

$("#menu-toggle").addEventListener("click", () => $("#sidebar").classList.toggle("open"));

// SMART CALENDAR: events belong to the currently selected local profile.
function renderEvents() {
  const list = $("#event-list"); list.innerHTML = "";
  const events = [...data.events].sort((a,b) => `${a.date} ${a.time || ""}`.localeCompare(`${b.date} ${b.time || ""}`));
  events.forEach(event => {
    const row = document.createElement("article"); row.className = "record-item";
    const content = document.createElement("div"); content.className = "record-content";
    const title = document.createElement("strong"); title.textContent = event.title;
    const meta = document.createElement("small"); meta.textContent = `${event.date}${event.time ? ` · ${event.time}` : ""}${event.location ? ` · ${event.location}` : ""}`;
    content.append(title, meta); if (event.details) { const detail=document.createElement("p"); detail.textContent=event.details; content.append(detail); }
    const del = makeDeleteButton("Delete event", () => { data.events=data.events.filter(x=>x.id!==event.id); saveData(); renderEvents(); }); row.append(content,del); list.append(row);
  });
  $("#event-empty").hidden = events.length > 0;
}
$("#event-form").addEventListener("submit", e => { e.preventDefault(); data.events.push({id:Date.now(),title:$("#event-title").value.trim(),date:$("#event-date").value,time:$("#event-time").value,location:$("#event-location").value.trim(),details:$("#event-details").value.trim()}); saveData(); e.target.reset(); $("#event-date").value=getLocalDateString(); renderEvents(); showToast("Event added to your calendar."); });

// PERSONAL NOTES
function renderNotes() {
  const list=$("#notes-list"); list.innerHTML="";
  [...data.notes].sort((a,b)=>b.createdAt-a.createdAt).forEach(note=>{
    const card=document.createElement("article"); card.className="note-card";
    const title=document.createElement("h3"); title.textContent=note.title;
    const body=document.createElement("p"); body.textContent=note.body;
    const footer=document.createElement("div"); footer.className="note-footer"; const date=document.createElement("small"); date.textContent=new Date(note.createdAt).toLocaleDateString();
    const del=makeDeleteButton("Delete note",()=>{data.notes=data.notes.filter(n=>n.id!==note.id);saveData();renderNotes();}); footer.append(date,del); card.append(title,body,footer); list.append(card);
  });
  $("#notes-empty").hidden=data.notes.length>0;
}
$("#note-form").addEventListener("submit",e=>{e.preventDefault();data.notes.unshift({id:Date.now(),title:$("#note-title").value.trim(),body:$("#note-body").value.trim(),createdAt:Date.now()});saveData();e.target.reset();renderNotes();showToast("Note saved.");});

// MONEY MANAGER
function money(value){return new Intl.NumberFormat(undefined,{style:"currency",currency:"USD"}).format(value||0);}
function renderMoney(){
  const income=data.transactions.filter(t=>t.type==="income").reduce((sum,t)=>sum+t.amount,0);
  const expenses=data.transactions.filter(t=>t.type==="expense").reduce((sum,t)=>sum+t.amount,0);
  $("#money-income").textContent=money(income);$("#money-expenses").textContent=money(expenses);$("#money-balance").textContent=money(income-expenses);
  const list=$("#money-list");list.innerHTML="";
  [...data.transactions].sort((a,b)=>b.createdAt-a.createdAt).forEach(t=>{const row=document.createElement("article");row.className="record-item";const content=document.createElement("div");content.className="record-content";const title=document.createElement("strong");title.textContent=t.description;const meta=document.createElement("small");meta.textContent=`${t.category} · ${t.date} · ${t.type}`;content.append(title,meta);const amount=document.createElement("b");amount.className=t.type==="income"?"money-positive":"money-negative";amount.textContent=`${t.type==="income"?"+":"−"}${money(t.amount)}`;const del=makeDeleteButton("Delete transaction",()=>{data.transactions=data.transactions.filter(x=>x.id!==t.id);saveData();renderMoney();});row.append(content,amount,del);list.append(row);});
  $("#money-empty").hidden=data.transactions.length>0;
}
$("#money-form").addEventListener("submit",e=>{e.preventDefault();const amount=Number($("#money-amount").value);if(!Number.isFinite(amount)||amount<=0)return;data.transactions.unshift({id:Date.now(),description:$("#money-description").value.trim(),amount,type:$("#money-type").value,category:$("#money-category").value,date:$("#money-date").value,createdAt:Date.now()});saveData();e.target.reset();$("#money-date").value=getLocalDateString();renderMoney();showToast("Transaction saved.");});

// MOOD AND JOURNAL
function renderJournal(){const list=$("#journal-list");list.innerHTML="";[...data.journal].sort((a,b)=>b.createdAt-a.createdAt).forEach(entry=>{const row=document.createElement("article");row.className="record-item journal-item";const content=document.createElement("div");content.className="record-content";const title=document.createElement("strong");title.textContent=`${entry.mood} · ${entry.date}`;const body=document.createElement("p");body.textContent=entry.text;content.append(title,body);const del=makeDeleteButton("Delete reflection",()=>{data.journal=data.journal.filter(x=>x.id!==entry.id);saveData();renderJournal();});row.append(content,del);list.append(row);});$("#journal-empty").hidden=data.journal.length>0;}
$("#journal-form").addEventListener("submit",e=>{e.preventDefault();data.journal.unshift({id:Date.now(),mood:$("#journal-mood").value,text:$("#journal-entry").value.trim(),date:getLocalDateString(),createdAt:Date.now()});saveData();e.target.reset();renderJournal();showToast("Your reflection has been saved.");});

function makeDeleteButton(label, action){const button=document.createElement("button");button.type="button";button.className="record-delete";button.textContent="×";button.setAttribute("aria-label",label);button.addEventListener("click",action);return button;}

if (activeProfile) {
  $("#profile-screen").hidden = true;
  $("#app-layout").hidden = false;
  updateProfileUI();
  renderAll();
} else {
  showProfilePicker();
}
