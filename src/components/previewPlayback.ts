// Shared playback for the grid previews. Previews within half a screen of the visible area load, visible ones
// play, and previews far away are unloaded so the browser never runs dozens of players at
// once. A watchdog checks the visible previews every second and restarts any that stopped
// or froze, since some browsers silently drop play() calls or stall a decoder.

type Preview = {
  video: HTMLVideoElement;
  src: string;
  visible: boolean;
  lastTime: number;
  frozenChecks: number;
};

const CHECK_INTERVAL_MS = 1000;
// A preview that has data but shows the same frame this many checks in a row is reloaded.
const FROZEN_WITH_DATA_LIMIT = 3;
// A preview that is not downloading and has no data gets a little longer before a reload.
const FROZEN_WITHOUT_DATA_LIMIT = 5;
const VISIBLE_THRESHOLDS = [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1];

const previews = new Map<Element, Preview>();
let scrollRoot: Element | null | undefined;
let nearObserver: IntersectionObserver | undefined;
let visibleObserver: IntersectionObserver | undefined;
let watchdog: number | undefined;

function load(preview: Preview) {
  if (preview.video.getAttribute("src") !== preview.src) {
    preview.video.src = preview.src;
    preview.lastTime = -1;
    preview.frozenChecks = 0;
  }
}

function unload(preview: Preview) {
  const { video } = preview;

  if (!video.getAttribute("src")) {
    return;
  }

  video.pause();
  video.removeAttribute("src");
  video.load();
}

function play(preview: Preview) {
  load(preview);
  preview.video.muted = true;

  if (preview.video.paused) {
    void preview.video.play().catch(() => {});
  }
}

function reload(preview: Preview) {
  preview.video.removeAttribute("src");
  preview.video.load();
  play(preview);
}

function checkVisiblePreviews() {
  if (document.visibilityState !== "visible") {
    // Background tab: stop every decoder until the visitor comes back.
    previews.forEach((preview) => preview.video.pause());
    return;
  }

  previews.forEach((preview) => {
    if (!preview.visible) {
      return;
    }

    const { video } = preview;

    if (video.paused || video.ended || !video.getAttribute("src")) {
      play(preview);
      preview.lastTime = video.currentTime;
      return;
    }

    if (video.currentTime !== preview.lastTime) {
      preview.lastTime = video.currentTime;
      preview.frozenChecks = 0;
      return;
    }

    const hasData = video.readyState >= HTMLMediaElement.HAVE_FUTURE_DATA;
    const isDownloading = video.networkState === HTMLMediaElement.NETWORK_LOADING;

    if (!hasData && isDownloading) {
      // Still buffering: give it time instead of restarting the download.
      play(preview);
      return;
    }

    preview.frozenChecks += 1;

    if (preview.frozenChecks >= (hasData ? FROZEN_WITH_DATA_LIMIT : FROZEN_WITHOUT_DATA_LIMIT)) {
      preview.frozenChecks = 0;
      reload(preview);
    }
  });
}

function compactPlayback() {
  return window.matchMedia("(max-width: 780px), (pointer: coarse)").matches;
}

// On desktop the work panel is the scroll container; on mobile the page scrolls. The
// observer root must be whichever one scrolls, or the margins below are ignored.
function findScrollRoot(card: Element) {
  const panel = card.closest(".work-panel");

  return panel && /auto|scroll/.test(window.getComputedStyle(panel).overflowY) ? panel : null;
}

function connectObservers() {
  const firstCard = previews.keys().next().value;

  if (!firstCard) {
    return;
  }

  const root = findScrollRoot(firstCard);

  if (nearObserver && root === scrollRoot) {
    return;
  }

  scrollRoot = root;
  nearObserver?.disconnect();
  visibleObserver?.disconnect();

  nearObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        const preview = previews.get(entry.target);

        if (preview) {
          if (entry.isIntersecting) {
            load(preview);
          } else {
            unload(preview);
          }
        }
      });
    },
    { root, rootMargin: "50% 0px" },
  );

  visibleObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        const preview = previews.get(entry.target);

        if (!preview) {
          return;
        }

        // In the phone swipe row a card can be cut off by the row's edge; it plays only once
        // at least half of its width is in view, so the sliver of the next card stays still.
        // Cards in the grids are never cut sideways, so there this is always true.
        const { width } = entry.boundingClientRect;
        const shownAcross = width > 0 ? entry.intersectionRect.width / width : 0;
        preview.visible = entry.isIntersecting && shownAcross >= 0.5;

        if (preview.visible) {
          play(preview);
        } else {
          preview.video.pause();
        }
      });
    },
    // Phones and small screens play only the previews in the middle band of the screen, so
    // one or two decoders run at a time; larger screens play everything in view. The
    // thresholds re-check a card each time a tenth more or less of it shows.
    {
      root,
      rootMargin: compactPlayback() ? "-22% 0px -22% 0px" : "80px 0px",
      threshold: VISIBLE_THRESHOLDS,
    },
  );

  previews.forEach((_, card) => {
    nearObserver?.observe(card);
    visibleObserver?.observe(card);
  });
}

// Browsers that block muted autoplay until the visitor interacts get another try on the
// first tap, click or key press.
const interactionEvents = ["pointerdown", "touchstart", "keydown"] as const;

function start() {
  if (watchdog !== undefined) {
    return;
  }

  watchdog = window.setInterval(checkVisiblePreviews, CHECK_INTERVAL_MS);
  window.addEventListener("resize", connectObservers);
  document.addEventListener("visibilitychange", checkVisiblePreviews);
  interactionEvents.forEach((type) =>
    window.addEventListener(type, checkVisiblePreviews, { capture: true, passive: true }),
  );
}

function stop() {
  window.clearInterval(watchdog);
  watchdog = undefined;
  window.removeEventListener("resize", connectObservers);
  document.removeEventListener("visibilitychange", checkVisiblePreviews);
  interactionEvents.forEach((type) =>
    window.removeEventListener(type, checkVisiblePreviews, { capture: true }),
  );
  nearObserver?.disconnect();
  visibleObserver?.disconnect();
  nearObserver = undefined;
  visibleObserver = undefined;
  scrollRoot = undefined;
}

export function registerPreview(card: Element, video: HTMLVideoElement, src: string) {
  video.muted = true;
  video.defaultMuted = true;
  video.setAttribute("muted", "");

  if (typeof IntersectionObserver === "undefined") {
    video.src = src;
    void video.play().catch(() => {});
    return () => {};
  }

  const preview: Preview = { video, src, visible: false, lastTime: -1, frozenChecks: 0 };

  previews.set(card, preview);
  connectObservers();
  nearObserver?.observe(card);
  visibleObserver?.observe(card);
  start();

  return () => {
    nearObserver?.unobserve(card);
    visibleObserver?.unobserve(card);
    previews.delete(card);
    unload(preview);

    if (previews.size === 0) {
      stop();
    }
  };
}
