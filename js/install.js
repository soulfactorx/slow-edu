// 홈 화면에 설치하기. 다른 페이지 안에 끼워져 있을 때는 아무것도 하지 않는다.
let ready = null;
const listeners = new Set(), top = window.self === window.top;
const notify = () => listeners.forEach(f => f());
export const installed = () => ['fullscreen', 'standalone'].some(m => matchMedia(`(display-mode: ${m})`).matches);
// 가로 고정으로 설치된 예전 앱도 다시 설치하지 않고 돌아가게 한다.
export const allowTurning = () => { if (installed()) try { screen.orientation?.lock?.('any').catch(() => {}); } catch { /* 지원하지 않는 브라우저 */ } };
export const canInstall = () => !!ready && !installed();
export const onInstallChange = f => listeners.add(f);

if (top) {
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); ready = e; notify(); });
  addEventListener('appinstalled', () => { ready = null; notify(); });
  if (isSecureContext) navigator.serviceWorker?.register('sw.js').catch(() => { /* 설치만 안 될 뿐 놀이는 된다 */ });
}
export async function install() {
  const e = ready;
  ready = null; notify();
  await e?.prompt();
}
/** 저장 공간이 모자랄 때 브라우저가 영상을 먼저 지우지 않게 부탁한다. */
export const keepStorage = () => navigator.storage?.persist?.().catch(() => {});
