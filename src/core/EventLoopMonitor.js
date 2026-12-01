const TAGS = new Set(["sync", "micro", "macro"]);

const pad = (value, length = 2) => String(value).padStart(length, "0");

// ms desde o carregamento da página (performance.now()) -> "mm:ss.mmm"
function formatTime(ms) {
  const totalMs = Math.floor(ms);
  const minutes = Math.floor(totalMs / 60_000);
  const seconds = Math.floor(totalMs / 1_000) % 60;
  const millis = totalMs % 1_000;

  return `${pad(minutes)}:${pad(seconds)}.${pad(millis, 3)}`;
}

function createSpan(className, text) {
  const span = document.createElement("span");
  span.className = className;
  span.textContent = text;
  return span;
}

export function log(tag, message) {
  if (!TAGS.has(tag)) {
    throw new Error(`[EventLoopMonitor] tag inválida: "${tag}"`);
  }

  const list = document.querySelector(".console-log");
  if (!list) return;

  const item = document.createElement("li");
  item.append(
    createSpan("log-time", formatTime(performance.now())),
    createSpan(`log-tag tag-${tag}`, tag),
    createSpan("log-msg", message),
  );

  list.append(item);
  list.scrollTop = list.scrollHeight;
}
