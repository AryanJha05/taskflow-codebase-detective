// Headless Chrome CDP smoke test: checks JS execution, not just HTML availability.
import assert from "node:assert/strict";

const debugUrl = "http://127.0.0.1:9222/json";
let targets;
for (let i = 0; i < 100; i++) {
  try {
    targets = await (await fetch(debugUrl)).json();
    if (targets.some((t) => t.type === "page")) break;
  } catch {}
  await new Promise((r) => setTimeout(r, 300));
}
const page = targets?.find((t) => t.type === "page");
assert.ok(page, "Chrome DevTools page is reachable");
const ws = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((resolve, reject) => {
  ws.addEventListener("open", resolve, { once: true });
  ws.addEventListener("error", reject, { once: true });
});
const pending = new Map();
let id = 0;
const errors = [];
ws.addEventListener("message", (event) => {
  const msg = JSON.parse(event.data);
  if (msg.method === "Runtime.exceptionThrown") {
    const d = msg.params.exceptionDetails;
    errors.push("JS EXCEPTION: " + (d.exception?.description || d.text));
  }
  if (msg.method === "Log.entryAdded" && msg.params.entry.level === "error")
    errors.push("LOG: " + msg.params.entry.text);
  if (msg.method === "Network.loadingFailed")
    errors.push("NETWORK: " + msg.params.errorText + " " + (msg.params.blockedReason || ""));
  if (msg.id && pending.has(msg.id)) {
    const callback = pending.get(msg.id);
    pending.delete(msg.id);
    callback(msg);
  }
});
function send(method, params = {}) {
  return new Promise((resolve) => {
    const currentId = ++id;
    pending.set(currentId, resolve);
    ws.send(JSON.stringify({ id: currentId, method, params }));
  });
}
await send("Page.enable");
await send("Runtime.enable");
await send("Log.enable");
await send("Network.enable");
await send("Page.navigate", { url: "http://127.0.0.1:5173/" });
await new Promise((r) => setTimeout(r, 3500));
const result = await send("Runtime.evaluate", {
  expression: "({text:document.getElementById('root')?.innerText,html:document.getElementById('root')?.innerHTML,ready:document.readyState})",
  returnByValue: true
});
console.log("Rendered DOM:", JSON.stringify(result.result?.result?.value).slice(0, 1500));
console.log("Browser diagnostics:", errors.join("\n").slice(0, 6000) || "(no JS exceptions recorded)");
const text = result.result?.result?.value?.text || "";
ws.close();
assert.match(text, /Welcome to TaskFlow/, "Login screen must render in Chrome");
console.log("React login screen rendered successfully.");
