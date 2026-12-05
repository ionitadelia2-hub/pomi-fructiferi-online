(() => {
  "use strict";
  const PRODUCT_PATH = "/pomi-fructiferi/";
  const SEEN_KEY = "pfo-radacina-ambalata-2026-v1";
  const excluded = /^\/(admin-comenzi|checkout|cos|comanda-trimisa)(\/|$)/;
  if (excluded.test(location.pathname)) return;
  if (document.getElementById("rootpack-announcement")) return;
  try { if (sessionStorage.getItem(SEEN_KEY)) return; } catch (_) { /* storage optional */ }

  const style = document.createElement("style");
  style.textContent = `
    #rootpack-announcement{border:0;padding:0;border-radius:22px;width:min(860px,calc(100% - 32px));max-height:calc(100dvh - 32px);overflow:auto;color:#24372c;background:#fffdf9;box-shadow:0 22px 90px #15251c55;font-family:inherit}
    #rootpack-announcement:not([open]){display:none}
    #rootpack-announcement::backdrop{background:rgba(19,34,25,.62)}
    #rootpack-announcement *{box-sizing:border-box}
    #rootpack-announcement .rootpack-layout{display:grid;grid-template-columns:1fr 1fr;position:relative}
    #rootpack-announcement .rootpack-photo{width:100%;height:100%;min-height:420px;object-fit:cover;display:block}
    #rootpack-announcement .rootpack-copy{padding:48px 36px 32px;display:flex;flex-direction:column;align-items:flex-start;justify-content:center}
    #rootpack-announcement .rootpack-tag{color:#287e3f;letter-spacing:.13em;font-size:12px;font-weight:800;text-transform:uppercase;margin:0 0 16px}
    #rootpack-announcement h2{font-size:clamp(28px,4vw,38px);line-height:1.1;letter-spacing:-.025em;margin:0 0 14px;color:#24372c}
    #rootpack-announcement .rootpack-name{font-size:16px;line-height:1.5;color:#48634f;margin:0 0 18px;font-style:italic}
    #rootpack-announcement .rootpack-intro{font-size:16px;line-height:1.55;margin:0 0 18px}
    #rootpack-announcement .rootpack-price{font-size:28px;font-weight:800;line-height:1.2;margin:0 0 22px}
    #rootpack-announcement .rootpack-price span{font-size:15px;font-weight:500}
    #rootpack-announcement .rootpack-cta{background:#376f3d;color:white;text-decoration:none;border-radius:10px;padding:14px 24px;min-height:48px;display:inline-flex;align-items:center;justify-content:center;font-size:16px;font-weight:700;width:100%}
    #rootpack-announcement .rootpack-cta:hover{background:#28582d}
    #rootpack-announcement .rootpack-note{font-size:12px;line-height:1.5;color:#68706a;margin:14px 0 0}
    #rootpack-announcement .rootpack-close{position:absolute;right:12px;top:12px;display:grid;place-items:center;width:44px;height:44px;padding:0;line-height:1;appearance:none;border:1px solid #dedbd4;border-radius:50%;background:#fff;color:#263d2b;font-size:26px;cursor:pointer;z-index:1}
    #rootpack-announcement :focus-visible{outline:3px solid #287e3f;outline-offset:3px}
    @media(max-width:620px){
      #rootpack-announcement{width:calc(100% - 24px);max-height:calc(100dvh - 24px);border-radius:18px}
      #rootpack-announcement .rootpack-layout{grid-template-columns:1fr}
      #rootpack-announcement .rootpack-photo{min-height:0;height:clamp(130px,25dvh,210px);object-position:center 78%}
      #rootpack-announcement .rootpack-copy{padding:24px}
      #rootpack-announcement .rootpack-tag{margin-bottom:10px}
      #rootpack-announcement h2{font-size:29px;margin-bottom:10px}
      #rootpack-announcement .rootpack-name{font-size:14px;margin-bottom:12px}
      #rootpack-announcement .rootpack-intro{font-size:15px;margin-bottom:12px}
      #rootpack-announcement .rootpack-price{font-size:25px;margin-bottom:16px}
    }`;

  const modal = document.createElement("dialog");
  modal.id = "rootpack-announcement";
  modal.setAttribute("aria-labelledby", "rootpack-title");
  modal.setAttribute("aria-describedby", "rootpack-intro");
  modal.innerHTML = `<div class="rootpack-layout">
    <button type="button" class="rootpack-close" aria-label="Închide anunțul despre pomii ambalați" autofocus><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true" focusable="false" style="display:block"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
    <img class="rootpack-photo" src="/images/anunturi/pomi-radacina-ambalata.jpg" width="1120" height="1400" alt="Imagine ilustrativă cu pomi tineri și rădăcinile ambalate individual" decoding="async">
    <div class="rootpack-copy">
      <p class="rootpack-tag">O nouă opțiune pentru pomii tăi</p>
      <h2 id="rootpack-title">Alege pomi cu rădăcina ambalată!</h2>
      <p class="rootpack-name">Disponibil pentru pomii fructiferi clasici și columnari.</p>
      <p class="rootpack-intro" id="rootpack-intro">Alege soiul și vârsta, apoi selectează „Rădăcină ambalată” pe pagina pomului. Prețul se actualizează automat.</p>
      <p class="rootpack-price">+2 lei <span>/ pom, pentru ambalarea rădăcinii</span></p>
      <a class="rootpack-cta" href="${PRODUCT_PATH}">Alege pomii pentru grădina ta</a>
      <p class="rootpack-note">Poți alege în continuare rădăcină nudă, la prețul afișat. Imagine ilustrativă; ambalajul poate diferi.</p>
    </div>
  </div>`;
  let previousFocus;
  let previousOverflow;
  let timeout;
  const remember = () => { try { sessionStorage.setItem(SEEN_KEY, "1"); } catch (_) {} };
  const cleanup = () => {
    document.documentElement.style.overflow = previousOverflow;
    if (previousFocus?.isConnected) previousFocus.focus({ preventScroll: true });
  };
  modal.addEventListener("close", cleanup);
  modal.querySelector(".rootpack-close").addEventListener("click", () => modal.close());
  modal.addEventListener("click", (event) => {
    if (event.target !== modal) return;
    const rect = modal.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) modal.close();
  });
  function openWhenReady(attempt = 0) {
    if (document.hidden) {
      document.addEventListener("visibilitychange", function resume() {
        if (!document.hidden) { document.removeEventListener("visibilitychange", resume); openWhenReady(attempt); }
      });
      return;
    }
    const cookieBanner = document.getElementById("pomi-cookie-banner");
    const cookieVisible = cookieBanner && !cookieBanner.hidden && getComputedStyle(cookieBanner).display !== "none";
    if (cookieVisible || document.querySelector("dialog[open]")) {
      // Let visitors finish another dialog or choose their cookie preferences first.
      if (attempt < 120) timeout = setTimeout(() => openWhenReady(attempt + 1), 1000);
      return;
    }
    if (typeof modal.showModal !== "function") return;
    document.head.append(style);
    document.body.append(modal);
    previousFocus = document.activeElement;
    previousOverflow = document.documentElement.style.overflow;
    modal.showModal();
    document.documentElement.style.overflow = "hidden";
    remember();
  }
  function init() { timeout = setTimeout(() => openWhenReady(), 1800); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init, { once: true });
  else init();
  window.addEventListener("pagehide", () => clearTimeout(timeout), { once: true });
})();
