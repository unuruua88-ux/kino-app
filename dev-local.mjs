// Аппыг компьютер дээрх үнэгүй Firebase Emulator-той хамт асаана.
//   Асаах:    node dev-local.mjs
//   Унтраах:  Ctrl+C (өгөгдөл emulator-data хавтсанд хадгалагдана)
import { spawn, spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import net from "node:net";
import path from "node:path";

const root = import.meta.dirname;
const tools = path.join(root, "..", "firebase-emulator");
const java = path.join(tools, "java");
const firebase = path.join(tools, "node_modules", "firebase-tools", "lib", "bin", "firebase.js");
const data = path.join(root, "emulator-data");
const hub = "http://127.0.0.1:4400";
// "demo-" гэж эхэлсэн төсөл жинхэнэ Firebase руу хэзээ ч холбогдохгүй.
const project = "demo-kino";

for (const [what, file] of [["Java", java], ["firebase-tools", firebase]]) {
  if (!existsSync(file)) {
    console.error(`${what} олдсонгүй: ${file}`);
    process.exit(1);
  }
}

const portBusy = (port) =>
  new Promise((resolve) => {
    const socket = net.connect(port, "127.0.0.1");
    socket.once("connect", () => { socket.destroy(); resolve(true); });
    socket.once("error", () => resolve(false));
  });
for (const port of [9002, 4000, 4400, 8080, 9099, 9199]) {
  if (await portBusy(port)) {
    console.error(`${port} порт завгүй байна. Апп аль хэдийн ассан бол тэр терминал дээр Ctrl+C дарна уу.`);
    process.exit(1);
  }
}

const children = [];
let stopping = false;
function start(args, env) {
  const child = spawn(process.execPath, args, { cwd: root, stdio: "inherit", env: { ...process.env, ...env } });
  child.on("exit", () => { if (!stopping) stop(); });
  children.push(child);
  return child;
}

const save = () =>
  fetch(`${hub}/_admin/export`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ path: data, initiatedBy: "dev-local" }),
  });

const alive = (child) => child.exitCode === null && child.signalCode === null;
async function stop() {
  if (stopping) return;
  stopping = true;
  clearInterval(autosave);
  // Ctrl+C нь хүүхэд процессуудад шууд очдог. Emulator өгөгдлөө хадгалж дуустал хүлээнэ.
  const [emulator, web] = children;
  for (let i = 0; i < 60 && alive(emulator); i++) await new Promise((r) => setTimeout(r, 500));
  for (const child of [web, emulator])
    if (child && alive(child)) spawnSync("taskkill", ["/F", "/T", "/PID", String(child.pid)], { stdio: "ignore" });
  console.log("\nУнтарлаа.");
  process.exit(0);
}
let autosave;
process.on("SIGINT", stop);

start(
  [firebase, "emulators:start", "--project", project, "--only", "auth,firestore,storage",
    `--export-on-exit=${data}`, ...(existsSync(data) ? [`--import=${data}`] : [])],
  { JAVA_HOME: java, PATH: `${path.join(java, "bin")}${path.delimiter}${process.env.PATH}` },
);

// Гурван emulator, UI бүгд бэлэн болтол хүлээнэ.
for (const port of [9099, 8080, 9199, 4000]) while (!stopping && !(await portBusy(port))) await new Promise((r) => setTimeout(r, 300));

if (!stopping) {
  // Эдгээр утга .env.local-оос давуу тул жинхэнэ Firebase-ийн тохиргоо хөндөгдөхгүй.
  start([path.join(root, "node_modules", "next", "dist", "bin", "next"), "dev", "-p", "9002"], {
    NEXT_PUBLIC_USE_EMULATOR: "true",
    NEXT_PUBLIC_FIREBASE_API_KEY: "demo",
    NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN: `${project}.firebaseapp.com`,
    NEXT_PUBLIC_FIREBASE_PROJECT_ID: project,
    NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET: `${project}.appspot.com`,
    NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID: "1",
    NEXT_PUBLIC_FIREBASE_APP_ID: "1:1:web:1",
  });
  while (!stopping && !(await portBusy(9002))) await new Promise((r) => setTimeout(r, 300));
  // Терминалын цонхыг шууд хаачихвал ч ихдээ 2 минутын ажил л алдагдана.
  autosave = setInterval(() => save().catch(() => {}), 120_000);
  console.log(`
============================================
  Апп:               http://localhost:9002
  Firebase консол:   http://localhost:4000
  Унтраах:           Ctrl+C
============================================
`);
}
