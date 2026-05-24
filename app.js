(() => {
  const THEME_KEY = "upa-yoga-theme";
  const RESUME_PREFIX = "upa-yoga-resume-";
  const SAVE_INTERVAL_MS = 3000;

  /* ---------- Service worker (no caching, just installability) ---------- */

  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./sw.js").catch(() => {
        /* installability is best-effort; ignore failures */
      });
    });
  }

  /* ---------- Theme ---------- */

  const root = document.documentElement;
  const themeBtn = document.getElementById("theme-toggle");

  const initialTheme = (() => {
    const stored = localStorage.getItem(THEME_KEY);
    if (stored === "light" || stored === "dark") return stored;
    return window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light";
  })();

  applyTheme(initialTheme);

  themeBtn.addEventListener("click", () => {
    const next = root.dataset.theme === "dark" ? "light" : "dark";
    applyTheme(next);
    localStorage.setItem(THEME_KEY, next);
  });

  function applyTheme(theme) {
    root.dataset.theme = theme;
    themeBtn.setAttribute("aria-pressed", theme === "dark" ? "true" : "false");
  }

  /* ---------- Thumbnail fallback ---------- */

  document.querySelectorAll(".card-thumb").forEach((img) => {
    img.addEventListener(
      "error",
      () => {
        const fb = img.dataset.fallback;
        if (fb && img.src !== fb) img.src = fb;
      },
      { once: true },
    );
  });

  /* ---------- YouTube IFrame API ---------- */

  let ytReady = false;
  let pendingOpen = null;
  let player = null;
  let activeVideoId = null;
  let saveTimer = null;
  let lastOpener = null;

  const tag = document.createElement("script");
  tag.src = "https://www.youtube.com/iframe_api";
  document.head.appendChild(tag);

  window.onYouTubeIframeAPIReady = () => {
    ytReady = true;
    if (pendingOpen) {
      const { videoId } = pendingOpen;
      pendingOpen = null;
      createPlayer(videoId);
    }
  };

  /* ---------- Modal ---------- */

  const modal = document.getElementById("modal");
  const modalTitle = document.getElementById("modal-title");
  const modalClose = document.getElementById("modal-close");

  document.querySelectorAll(".card").forEach((card) => {
    card.addEventListener("click", () => {
      const videoId = card.dataset.videoId;
      const title = card.dataset.title || "";
      lastOpener = card;
      openModal(videoId, title);
    });
  });

  modalClose.addEventListener("click", closeModal);
  modal
    .querySelector("[data-close]")
    .addEventListener("click", closeModal);

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !modal.hidden) closeModal();
  });

  window.addEventListener("beforeunload", () => {
    saveResume();
  });

  function openModal(videoId, title) {
    activeVideoId = videoId;
    modalTitle.textContent = title;
    modal.hidden = false;
    document.body.classList.add("modal-open");
    modalClose.focus();

    if (ytReady) {
      createPlayer(videoId);
    } else {
      pendingOpen = { videoId };
    }
  }

  function closeModal() {
    saveResume();
    stopSaveTimer();
    if (player) {
      try {
        player.destroy();
      } catch (_) {
        /* noop */
      }
      player = null;
    }
    // Recreate the player mount so a fresh #player div exists next open
    const wrap = document.querySelector(".player-wrap");
    wrap.innerHTML = '<div id="player"></div>';

    modal.hidden = true;
    document.body.classList.remove("modal-open");
    activeVideoId = null;
    pendingOpen = null;

    if (lastOpener) {
      lastOpener.focus();
      lastOpener = null;
    }
  }

  /* ---------- Player + resume ---------- */

  function createPlayer(videoId) {
    const start = Math.max(0, Math.floor(getSavedTime(videoId)));
    player = new YT.Player("player", {
      videoId,
      playerVars: {
        autoplay: 1,
        rel: 0,
        modestbranding: 1,
        playsinline: 1,
        start,
      },
      events: {
        onStateChange: onPlayerStateChange,
      },
    });
  }

  function onPlayerStateChange(e) {
    const S = window.YT.PlayerState;
    if (e.data === S.PLAYING) {
      startSaveTimer();
    } else if (e.data === S.PAUSED) {
      stopSaveTimer();
      saveResume();
    } else if (e.data === S.ENDED) {
      stopSaveTimer();
      clearSavedTime(activeVideoId);
    }
  }

  function startSaveTimer() {
    stopSaveTimer();
    saveTimer = setInterval(saveResume, SAVE_INTERVAL_MS);
  }

  function stopSaveTimer() {
    if (saveTimer) {
      clearInterval(saveTimer);
      saveTimer = null;
    }
  }

  function saveResume() {
    if (!player || !activeVideoId || typeof player.getCurrentTime !== "function")
      return;
    let t;
    try {
      t = player.getCurrentTime();
    } catch (_) {
      return;
    }
    if (typeof t !== "number" || !isFinite(t) || t < 1) return;
    localStorage.setItem(RESUME_PREFIX + activeVideoId, String(t));
  }

  function getSavedTime(videoId) {
    const raw = localStorage.getItem(RESUME_PREFIX + videoId);
    const n = raw ? parseFloat(raw) : 0;
    return isFinite(n) && n > 0 ? n : 0;
  }

  function clearSavedTime(videoId) {
    if (videoId) localStorage.removeItem(RESUME_PREFIX + videoId);
  }
})();
