import { log } from "../core/EventLoopMonitor.js";

const MOCK_TASKS = [
  {
    id: 1,
    title: "Create EventBus.js",
    status: "todo",
    meta: "core · Observer Pattern",
  },
  {
    id: 2,
    title: "Code TaskService fake",
    status: "todo",
    meta: "services · Event Loop",
  },
  {
    id: 3,
    title: "Config debounce search",
    status: "todo",
    meta: "components · Event Loop",
  },
  {
    id: 4,
    title: "Static board",
    status: "doing",
    meta: "ui · Step 1",
  },
  {
    id: 5,
    title: "Build Execution Console",
    status: "doing",
    meta: "ui · Event Loop",
  },
  {
    id: 6,
    title: "Create repo and publish the skeleton",
    status: "done",
    meta: "setup · Step 0",
  },
  {
    id: 7,
    title: "Choose arch",
    status: "done",
    meta: "setup · Step 0",
  },
];

const FAKE_LATENCY_MS = 800;

let tasks = MOCK_TASKS.map((task) => ({ ...task }));
let nextId = Math.max(...tasks.map((task) => task.id)) + 1;

export function addTask({ title, meta = "new · Step 2", status = "todo" }) {
  const task = { id: nextId++, title, status, meta };
  tasks.push(task);
  console.log("[TaskService] addTask()", task);
  return Promise.resolve(task);
}

export function getTasks() {
  log("sync", "getTasks() chamada — Promise criada, setTimeout agendado");
  console.log(
    "[TaskService] getTasks() Call — this is sync. run before any .then()",
  );

  return new Promise((resolve) => {
    setTimeout(() => {
      log("macro", `getTasks() setTimeout disparou — resolve(${tasks.length} tasks)`);
      console.log(
        "[TaskService] setTimeout call — solving with Promise",
        tasks.length,
        "tasks",
      );
      resolve([...tasks]);
    }, FAKE_LATENCY_MS);
  });
}
