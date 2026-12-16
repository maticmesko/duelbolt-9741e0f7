// Lite mode for weak phones (target: Galaxy A50 / iPhone XR class).
// Adds `bb-lite` to <html>; main.css then drops the full-screen grain, blur and looping
// decorative animations. Better phones keep the full look. Why: on those phones the GPU,
// not the game logic, was the bottleneck (screen-wide blend layer, blurred sheets, shimmer loops).
// Override for testing: localStorage 'bb-lite' = '1' (force on) or '0' (force off).
const KEY = "bb-lite";

function on() {
  document.documentElement.classList.add("bb-lite");
}

export function initLite() {
  if (typeof window === "undefined" || typeof document === "undefined") return;
  let forced: string | null = null;
  try { forced = localStorage.getItem(KEY); } catch { /* private mode */ }
  if (forced === "1") return on();
  if (forced === "0") return;
  try { if (sessionStorage.getItem(KEY) === "1") return on(); } catch { /* ignore */ }
  const nav: any = navigator;
  const lowMem = typeof nav.deviceMemory === "number" && nav.deviceMemory <= 4;
  const fewCores = typeof nav.hardwareConcurrency === "number" && nav.hardwareConcurrency <= 4;
  const saveData = !!(nav.connection && nav.connection.saveData);
  if (lowMem || fewCores || saveData) return on();
  // Otherwise measure: if more than a quarter of 90 frames take over 24 ms, go lite for this session.
  let n = 0, slow = 0, last = 0;
  const tick = (t: number) => {
    if (document.visibilityState !== "visible") { last = 0; requestAnimationFrame(tick); return; }
    if (last) { n++; if (t - last > 24) slow++; }
    last = t;
    if (n < 90) { requestAnimationFrame(tick); return; }
    if (slow / n > 0.25) { on(); try { sessionStorage.setItem(KEY, "1"); } catch { /* ignore */ } }
  };
  setTimeout(() => requestAnimationFrame(tick), 2000);
}

initLite();
