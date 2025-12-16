let board = JSON.parse(localStorage.getItem("board")) || {
  todo: [],
  pending: [],
  complete: [],
};
let dragged = null;
let editRef = null;

function persist() {
  localStorage.setItem("board", JSON.stringify(board));
}

function openModal(edit = null) {
  editRef = edit;
  document.getElementById("modalTitle").innerText = edit
    ? "Edit Task"
    : "Add Task";
  if (edit) {
    const t = board[edit.type][edit.index];
    titleInput.value = t.title;
    descInput.value = t.desc;
  } else {
    titleInput.value = "";
    descInput.value = "";
  }
  modal.classList.remove("hidden");
  modal.classList.add("flex");
  gsap.from("#modal div", { scale: 0.8, opacity: 0, duration: 0.3 });
}

function closeModal() {
  modal.classList.add("hidden");
}

function saveTask() {
  const title = titleInput.value.trim();
  const desc = descInput.value.trim();
  if (!title || !desc) return;
  const time = new Date().toLocaleString();
  if (editRef) {
    board[editRef.type][editRef.index] = {
      ...board[editRef.type][editRef.index],
      title,
      desc,
    };
  } else {
    board.todo.push({ title, desc, time });
  }
  editRef = null;
  closeModal();
  persist();
  render();
}

function render() {
  ["todo", "pending", "complete"].forEach((type) => {
    const box = document.getElementById(type);
    box.innerHTML = "";
    board[type].forEach((task, i) => {
      const card = document.createElement("div");
      card.draggable = true;
      card.ondragstart = () => (dragged = { type, index: i });
      card.className = "bg-white/20 rounded-xl p-3 space-y-1 cursor-move";
      card.innerHTML = `
        <h4 class="font-semibold text-sm">${task.title}</h4>
        <p class="text-xs text-white/80">${task.desc}</p>
        <p class="text-[10px] text-white/60">${task.time}</p>
        <div class="flex justify-end gap-2 mt-1">
          <button onclick="openModal({type:'${type}',index:${i}})" class="text-sky-400"><i class="ri-edit-2-line"></i></button>
          <button onclick="del('${type}',${i})" class="text-red-400"><i class="ri-delete-bin-6-line"></i></button>
        </div>`;
      box.appendChild(card);
      gsap.from(card, { y: 20, opacity: 0, duration: 0.3 });
    });
  });
}

function del(type, i) {
  board[type].splice(i, 1);
  persist();
  render();
}
function allowDrop(e) {
  e.preventDefault();
}
function dropTask(e, target) {
  const { type, index } = dragged;
  const task = board[type][index];
  board[type].splice(index, 1);
  board[target].push(task);
  persist();
  render();
}

render();
