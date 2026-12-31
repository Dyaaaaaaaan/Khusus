// Nomor WhatsApp tujuan balasan (format internasional tanpa "+")
const WHATSAPP_NUMBER = "6282136286721";

// ID video YouTube resmi: wave to earth - love. (Official Lyric Video)
const YOUTUBE_VIDEO_ID = "Q49pnA4jsp8";

const introScreen = document.getElementById("introScreen");
const introCard = document.getElementById("introCard");
const openLetterBtn = document.getElementById("openLetterBtn");
const mainPage = document.getElementById("mainPage");

const playBtn = document.getElementById("playBtn");
const vinylDisc = document.getElementById("vinylDisc");
const vinylHalo = document.getElementById("vinylHalo");
const playStateIcon = document.getElementById("playStateIcon");
const playerStatus = document.getElementById("playerStatus");
const toggleSourceBtn = document.getElementById("toggleSourceBtn");
const bloomBtn = document.getElementById("bloomBtn");
const spotifyWrap = document.getElementById("spotifyWrap");
const localAudio = document.getElementById("localAudio");

let ytPlayer = null;
let ytReady = false;
let isPlaying = false;
let useLocalFallback = false;
let pendingPlay = true;

function setPlayingUI(playing, statusText) {
  isPlaying = playing;
  playBtn.setAttribute("aria-pressed", String(playing));
  vinylDisc.classList.toggle("is-spinning", playing);
  vinylHalo.classList.toggle("is-active", playing);
  playStateIcon.textContent = playing ? "❚❚" : "▶";
  if (statusText) {
    playerStatus.textContent = statusText;
  }
}

async function startPlayback() {
  if (useLocalFallback || !ytReady) {
    if (!ytReady && !useLocalFallback) {
      pendingPlay = true;
      playerStatus.textContent = "Memuat lagu...";
      return;
    }
    try {
      await localAudio.play();
      setPlayingUI(true, "Sedang diputar...");
    } catch {
      spotifyWrap.hidden = false;
      toggleSourceBtn.setAttribute("aria-expanded", "true");
      toggleSourceBtn.textContent = "Tutup";
      setPlayingUI(false, "Sentuh play di Spotify");
    }
    return;
  }

  ytPlayer.playVideo();
}

// Muat YouTube IFrame API
(function loadYouTubeAPI() {
  const tag = document.createElement("script");
  tag.src = "https://www.youtube.com/iframe_api";
  const firstScript = document.getElementsByTagName("script")[0];
  firstScript.parentNode.insertBefore(tag, firstScript);
})();

window.onYouTubeIframeAPIReady = function () {
  ytPlayer = new YT.Player("ytPlayer", {
    height: "1",
    width: "1",
    videoId: YOUTUBE_VIDEO_ID,
    playerVars: {
      autoplay: 1,
      controls: 0,
      loop: 1,
      playlist: YOUTUBE_VIDEO_ID,
      rel: 0,
      playsinline: 1,
    },
    events: {
      onReady: function () {
        ytReady = true;
        ytPlayer.setVolume(75);
        if (pendingPlay) {
          ytPlayer.playVideo();
        }
      },
      onStateChange: function (event) {
        if (event.data === YT.PlayerState.PLAYING) {
          pendingPlay = false;
          setPlayingUI(true, "Sedang diputar...");
        } else if (event.data === YT.PlayerState.PAUSED) {
          setPlayingUI(false, "Dijeda");
        } else if (event.data === YT.PlayerState.ENDED) {
          setPlayingUI(false, "Selesai diputar");
        } else if (event.data === YT.PlayerState.UNSTARTED && pendingPlay) {
          setPlayingUI(false, "Sentuh piringan untuk memutar");
        }
      },
      onError: function () {
        useLocalFallback = true;
        setPlayingUI(false, "Klik Spotify di kanan jika lagu belum berputar");
      },
    },
  });
};

function unlockAudioOnFirstGesture() {
  if (!isPlaying) {
    startPlayback();
  }
}

document.addEventListener("touchstart", unlockAudioOnFirstGesture, { once: true, passive: true });
document.addEventListener("click", unlockAudioOnFirstGesture, { once: true });

// Navigasi Slide Surat (Anti-Scroll)
const slides = document.querySelectorAll(".slide");
const dots = document.querySelectorAll("#slideDots .dot");
const prevSlideBtn = document.getElementById("prevSlideBtn");
const nextSlideBtn = document.getElementById("nextSlideBtn");
const progressFill = document.getElementById("progressFill");
const swipeHint = document.getElementById("swipeHint");
let currentSlide = 0;

function showSlide(index) {
  currentSlide = Math.max(0, Math.min(index, slides.length - 1));

  slides.forEach((s, i) => {
    s.hidden = i !== currentSlide;
  });

  dots.forEach((d, i) => {
    d.classList.toggle("is-active", i === currentSlide);
  });

  if (progressFill) {
    const pct = ((currentSlide + 1) / slides.length) * 100;
    progressFill.style.width = `${pct}%`;
  }

  if (swipeHint && currentSlide > 0) {
    swipeHint.classList.add("is-hidden");
  }

  prevSlideBtn.disabled = currentSlide === 0;
  nextSlideBtn.style.visibility = currentSlide === slides.length - 1 ? "hidden" : "visible";
}

// Buka surat dengan transisi amplop singkat & langsung masuk ke slide 1 + mekar bunga
openLetterBtn.addEventListener("click", () => {
  startPlayback();
  introCard.classList.add("is-opening");
  setTimeout(() => {
    introScreen.hidden = true;
    mainPage.hidden = false;
    showSlide(0);
    triggerFlowerShower(18);
  }, 240);
});

prevSlideBtn.addEventListener("click", () => {
  showSlide(currentSlide - 1);
});

nextSlideBtn.addEventListener("click", () => {
  showSlide(currentSlide + 1);
});

// Navigasi keyboard (panah kiri/kanan)
document.addEventListener("keydown", (e) => {
  if (mainPage.hidden) return;
  if (document.activeElement && document.activeElement.tagName === "INPUT") return;

  if (e.key === "ArrowRight") {
    showSlide(currentSlide + 1);
  } else if (e.key === "ArrowLeft") {
    showSlide(currentSlide - 1);
  }
});

// Dukungan swipe kiri/kanan di HP
const letterCard = document.querySelector(".letter");
let touchStartX = 0;

letterCard.addEventListener(
  "touchstart",
  (e) => {
    touchStartX = e.changedTouches[0].clientX;
  },
  { passive: true }
);

letterCard.addEventListener(
  "touchend",
  (e) => {
    const diff = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(diff) > 45) {
      if (diff < 0 && currentSlide < slides.length - 1) {
        showSlide(currentSlide + 1);
      } else if (diff > 0 && currentSlide > 0) {
        showSlide(currentSlide - 1);
      }
    }
  },
  { passive: true }
);

// Tombol Play/Pause
playBtn.addEventListener("click", async () => {
  if (isPlaying) {
    if (useLocalFallback || !ytReady) {
      localAudio.pause();
      setPlayingUI(false, "Dijeda");
    } else {
      ytPlayer.pauseVideo();
    }
  } else {
    await startPlayback();
  }
});

// Popover Spotify (tidak menggeser layout)
toggleSourceBtn.addEventListener("click", () => {
  const isHidden = spotifyWrap.hidden;
  spotifyWrap.hidden = !isHidden;
  toggleSourceBtn.setAttribute("aria-expanded", String(isHidden));
  toggleSourceBtn.textContent = isHidden ? "Tutup" : "Spotify";
});

// Efek cahaya Lumos halus mengikuti kursor/sentuhan
const cursorLumos = document.getElementById("cursorLumos");
if (cursorLumos && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  document.addEventListener(
    "pointermove",
    (e) => {
      cursorLumos.style.left = `${e.clientX}px`;
      cursorLumos.style.top = `${e.clientY}px`;
      cursorLumos.style.opacity = "1";
    },
    { passive: true }
  );
}

// Efek bunga mekar merah-emas saat layar disentuh atau tombol Bunga diklik
function spawnFlowerAt(x, y, size = 24) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const bloom = document.createElement("div");
  bloom.className = "tap-bloom";
  bloom.style.left = `${x}px`;
  bloom.style.top = `${y}px`;
  bloom.innerHTML = `<svg viewBox="0 0 32 32" width="${size}" height="${size}" fill="none">
    <path d="M16 16C16 10 12 6 16 4C20 6 16 10 16 16Z" fill="#9c2424"/>
    <path d="M16 16C22 16 26 12 28 16C26 20 22 16 16 16Z" fill="#740001"/>
    <path d="M16 16C16 22 20 26 16 28C12 26 16 22 16 16Z" fill="#9c2424"/>
    <path d="M16 16C10 16 6 20 4 16C6 12 10 16 16 16Z" fill="#740001"/>
    <circle cx="16" cy="16" r="2.6" fill="#d3a625"/>
  </svg>`;
  document.body.appendChild(bloom);
  setTimeout(() => bloom.remove(), 900);
}

function triggerFlowerShower(amount = 16) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  for (let i = 0; i < amount; i++) {
    setTimeout(() => {
      const x = Math.random() * window.innerWidth;
      const y = window.innerHeight * (0.2 + Math.random() * 0.65);
      const size = 20 + Math.random() * 16;
      spawnFlowerAt(x, y, size);
    }, i * 55);
  }
}

if (bloomBtn) {
  bloomBtn.addEventListener("click", () => {
    triggerFlowerShower(20);
  });
}

document.addEventListener("click", (e) => {
  if (e.target.closest("button, a, iframe, input")) return;
  spawnFlowerAt(e.clientX, e.clientY, 24);
});

// Animasi bunga & kelopak merah-emas jatuh lembut
(function initParticles() {
  const canvas = document.getElementById("particlesCanvas");
  if (!canvas || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const ctx = canvas.getContext("2d");
  let width = 0;
  let height = 0;
  const count = 46;
  const items = [];
  const colors = [
    "rgba(184, 46, 46, 0.55)",
    "rgba(211, 166, 37, 0.55)",
    "rgba(148, 27, 30, 0.5)",
    "rgba(243, 210, 122, 0.5)",
  ];

  function resize() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  }

  resize();
  window.addEventListener("resize", resize);

  for (let i = 0; i < count; i++) {
    items.push({
      x: Math.random() * width,
      y: Math.random() * height,
      size: 4.5 + Math.random() * 5.5,
      speedY: 0.35 + Math.random() * 0.55,
      swayAmp: 0.4 + Math.random() * 0.7,
      swayFreq: 0.012 + Math.random() * 0.015,
      phase: Math.random() * Math.PI * 2,
      rot: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * 0.02,
      isFlower: i % 2 === 0,
      color: colors[i % colors.length],
    });
  }

  function drawPetal(item) {
    ctx.save();
    ctx.translate(item.x, item.y);
    ctx.rotate(item.rot);
    ctx.fillStyle = item.color;

    if (item.isFlower) {
      for (let p = 0; p < 5; p++) {
        ctx.rotate((Math.PI * 2) / 5);
        ctx.beginPath();
        ctx.ellipse(0, -item.size * 0.65, item.size * 0.36, item.size * 0.6, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.beginPath();
      ctx.arc(0, 0, item.size * 0.26, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(243, 210, 122, 0.9)";
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.moveTo(0, -item.size);
      ctx.bezierCurveTo(
        item.size * 0.85,
        -item.size * 0.35,
        item.size * 0.7,
        item.size * 0.8,
        0,
        item.size
      );
      ctx.bezierCurveTo(
        -item.size * 0.7,
        item.size * 0.8,
        -item.size * 0.85,
        -item.size * 0.35,
        0,
        -item.size
      );
      ctx.fill();
    }

    ctx.restore();
  }

  function tick() {
    ctx.clearRect(0, 0, width, height);
    for (const item of items) {
      item.phase += item.swayFreq;
      item.x += Math.sin(item.phase) * item.swayAmp;
      item.y += item.speedY;
      item.rot += item.rotSpeed;

      if (item.y > height + 20) {
        item.y = -20;
        item.x = Math.random() * width;
      }
      if (item.x < -20) item.x = width + 20;
      if (item.x > width + 20) item.x = -20;

      drawPetal(item);
    }
    requestAnimationFrame(tick);
  }

  requestAnimationFrame(tick);
})();

// Pilihan respons & pesan custom ke WhatsApp
const respButtons = document.querySelectorAll(".resp-btn");
const customReplyInput = document.getElementById("customReplyInput");
const waLink = document.getElementById("waLink");

function updateWhatsAppLink(message) {
  const clean = message.trim();
  if (!clean) {
    waLink.hidden = true;
    return;
  }
  const encoded = encodeURIComponent(clean);
  waLink.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encoded}`;
  waLink.hidden = false;
}

respButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    respButtons.forEach((b) => b.classList.remove("is-selected"));
    btn.classList.add("is-selected");
    const message = btn.dataset.reply || "";
    customReplyInput.value = message;
    updateWhatsAppLink(message);
  });
});

customReplyInput.addEventListener("input", () => {
  respButtons.forEach((b) => b.classList.remove("is-selected"));
  updateWhatsAppLink(customReplyInput.value);
});
