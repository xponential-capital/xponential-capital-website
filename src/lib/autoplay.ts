// Plays a scroll stage by itself, like a short film, the first time someone
// visits. Corner controls:
//   while playing      Skip
//   afterwards         Replay  +  Skip (to the end of the film)
//   past the film      Replay  +  Back to Top (without playing it again)

type Lenis = {
  scrollTo: (target: number | string | HTMLElement, o?: Record<string, unknown>) => void;
};

/** skipTo: a selector to land on afterwards, or "end" to stop at the end of the stage. */
export type AutoplayOptions = { key: string; seconds: number; skipTo: string };

const ICONS = {
  skip: '<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor"><path d="M5 5l9 7-9 7zM16 5h3v14h-3z"/></svg>',
  replay:
    '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12a8 8 0 1 0 2.4-5.7"/><path d="M4 4v4.5h4.5"/></svg>',
  up: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M6 11l6-6 6 6"/></svg>',
};

const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

export function setupAutoplay(track: HTMLElement, opts: AutoplayOptions) {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const lenis = () => (window as unknown as { __lenis?: Lenis }).__lenis;
  let seen = false;
  try {
    seen = localStorage.getItem(opts.key) === "1";
  } catch {}

  const bar = document.createElement("div");
  bar.className = "autoplay-bar";
  const replayBtn = document.createElement("button");
  const moveBtn = document.createElement("button");
  replayBtn.type = moveBtn.type = "button";
  replayBtn.className = "autoplay-btn";
  moveBtn.className = "autoplay-btn";
  bar.append(replayBtn, moveBtn);
  document.body.appendChild(bar);

  let playing = false;
  let raf = 0;
  let timer = 0;
  let mode: "skip" | "top" | "" = "";

  const set = (btn: HTMLButtonElement, text: string, icon: keyof typeof ICONS) => {
    btn.innerHTML = `<span>${text}</span><span class="autoplay-icon" aria-hidden="true">${ICONS[icon]}</span>`;
    btn.setAttribute("aria-label", text);
  };
  set(replayBtn, "Replay", "replay");

  const trackEnd = () => track.offsetTop + track.offsetHeight - window.innerHeight;
  const dest = () => (opts.skipTo === "end" ? null : document.querySelector<HTMLElement>(opts.skipTo));
  const afterFilm = () => {
    const d = dest();
    return d ? d.getBoundingClientRect().top + window.scrollY - 90 : trackEnd();
  };

  const remember = () => {
    try {
      localStorage.setItem(opts.key, "1");
    } catch {}
  };

  const goTo = (y: number | HTMLElement, seconds: number, done?: () => void) => {
    const l = lenis();
    if (l) {
      l.scrollTo(y, { duration: seconds, easing: ease, lock: true, force: true, offset: typeof y === "number" ? 0 : -90, onComplete: done });
      return;
    }
    // Without smooth scrolling, step the page ourselves.
    const from = window.scrollY;
    const to = typeof y === "number" ? y : y.getBoundingClientRect().top + window.scrollY - 90;
    const t0 = performance.now();
    cancelAnimationFrame(raf);
    const step = (now: number) => {
      const t = Math.min(1, (now - t0) / (seconds * 1000));
      window.scrollTo(0, from + (to - from) * ease(t));
      if (t < 1) raf = requestAnimationFrame(step);
      else done?.();
    };
    raf = requestAnimationFrame(step);
  };

  // Keep the right-hand button in step with where the visitor is
  const refresh = () => {
    if (playing) return;
    const past = window.scrollY >= afterFilm() - 12;
    const next = past ? "top" : "skip";
    if (next !== mode) {
      mode = next;
      if (past) set(moveBtn, "Back to Top", "up");
      else set(moveBtn, "Skip", "skip");
    }
    bar.classList.add("show");
    replayBtn.hidden = false;
  };

  const finish = () => {
    playing = false;
    document.documentElement.classList.remove("autoplaying");
    remember();
    mode = "";
    refresh();
  };

  const play = () => {
    playing = true;
    document.documentElement.classList.add("autoplaying");
    replayBtn.hidden = true;
    set(moveBtn, "Skip", "skip");
    mode = "";
    bar.classList.add("show");
    const l = lenis();
    if (l) l.scrollTo(0, { immediate: true, force: true });
    else window.scrollTo(0, 0);
    goTo(trackEnd(), opts.seconds, () => {
      const d = dest();
      if (d) goTo(d, 1.4, finish);
      else finish();
    });
  };

  const skip = () => {
    const d = dest();
    goTo(d ?? trackEnd(), playing ? 0.9 : 1.2, finish);
  };

  const toTop = () => {
    const l = lenis();
    if (l) l.scrollTo(0, { duration: 1.4, easing: ease, force: true });
    else window.scrollTo({ top: 0, behavior: "smooth" });
  };

  replayBtn.addEventListener("click", play);
  moveBtn.addEventListener("click", () => {
    if (playing || mode === "skip") skip();
    else toTop();
  });
  const onKey = (e: KeyboardEvent) => {
    if (playing && e.key === "Escape") skip();
  };
  window.addEventListener("keydown", onKey);
  window.addEventListener("scroll", refresh, { passive: true });

  if (!seen && !reduced && window.scrollY < 50 && !location.hash) {
    replayBtn.hidden = true;
    set(moveBtn, "Skip", "skip");
    bar.classList.add("show");
    timer = window.setTimeout(play, 700);
  } else {
    refresh();
  }

  return () => {
    clearTimeout(timer);
    cancelAnimationFrame(raf);
    window.removeEventListener("keydown", onKey);
    window.removeEventListener("scroll", refresh);
    document.documentElement.classList.remove("autoplaying");
    bar.remove();
  };
}
