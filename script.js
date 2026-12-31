// Opsional: isi nomor WhatsApp kamu dengan format internasional tanpa "+"
// Contoh: "6281234567890"
// Jika dikosongkan, tombol hanya menampilkan pesan tenang di halaman tanpa mengarahkan ke WhatsApp.
const WHATSAPP_NUMBER = "";

// ID video YouTube resmi: wave to earth - love. (Official Lyric Video)
const YOUTUBE_VIDEO_ID = "Q49pnA4jsp8";

const introScreen = document.getElementById("introScreen");
const openLetterBtn = document.getElementById("openLetterBtn");
const mainPage = document.getElementById("mainPage");

const playBtn = document.getElementById("playBtn");
const vinylDisc = document.getElementById("vinylDisc");
const playStateIcon = document.getElementById("playStateIcon");
const playerStatus = document.getElementById("playerStatus");
const toggleSourceBtn = document.getElementById("toggleSourceBtn");
const spotifyWrap = document.getElementById("spotifyWrap");
const localAudio = document.getElementById("localAudio");

let ytPlayer = null;
let ytReady = false;
let isPlaying = false;
let useLocalFallback = false;
let pendingPlay = true; // Coba putar otomatis saat halaman siap

function setPlayingUI(playing, statusText) {
  isPlaying = playing;
  playBtn.setAttribute("aria-pressed", String(playing));
  vinylDisc.classList.toggle("is-spinning", playing);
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
      setPlayingUI(false, "Sentuh play di pemutar Spotify di bawah");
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
          // Browser HP memblokir autoplay sebelum sentuhan pertama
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

// Jika browser memblokir autoplay saat halaman baru dibuka, sentuhan pertama di mana saja akan langsung memutar lagu
function unlockAudioOnFirstGesture() {
  if (!isPlaying) {
    startPlayback();
  }
}

document.addEventListener("touchstart", unlockAudioOnFirstGesture, { once: true, passive: true });
document.addEventListener("click", unlockAudioOnFirstGesture, { once: true });

// Buka surat langsung ke halaman 1 tanpa perlu scroll
openLetterBtn.addEventListener("click", () => {
  startPlayback();
  introScreen.hidden = true;
  mainPage.hidden = false;
  showSlide(0);
});

// Navigasi Slide Surat (Anti-Scroll)
const slides = document.querySelectorAll(".slide");
const dots = document.querySelectorAll("#slideDots .dot");
const prevSlideBtn = document.getElementById("prevSlideBtn");
const nextSlideBtn = document.getElementById("nextSlideBtn");
let currentSlide = 0;

function showSlide(index) {
  currentSlide = Math.max(0, Math.min(index, slides.length - 1));

  slides.forEach((s, i) => {
    s.hidden = i !== currentSlide;
  });

  dots.forEach((d, i) => {
    d.classList.toggle("is-active", i === currentSlide);
  });

  prevSlideBtn.disabled = currentSlide === 0;
  nextSlideBtn.style.visibility = currentSlide === slides.length - 1 ? "hidden" : "visible";
}

prevSlideBtn.addEventListener("click", () => {
  showSlide(currentSlide - 1);
});

nextSlideBtn.addEventListener("click", () => {
  showSlide(currentSlide + 1);
});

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

toggleSourceBtn.addEventListener("click", () => {
  const isHidden = spotifyWrap.hidden;
  spotifyWrap.hidden = !isHidden;
  toggleSourceBtn.textContent = isHidden ? "Tutup Spotify" : "Spotify";
});

// Scroll Reveal lembut
function initScrollReveal() {
  const items = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window)) {
    items.forEach((el) => el.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -20px 0px" }
  );

  items.forEach((el, index) => {
    el.style.transitionDelay = `${Math.min(index * 75, 300)}ms`;
    observer.observe(el);
  });
}

// Animasi bunga & kelopak jatuh lembut di latar belakang
(function initParticles() {
  const canvas = document.getElementById("particlesCanvas");
  if (!canvas || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const ctx = canvas.getContext("2d");
  let width = 0;
  let height = 0;
  const count = 42;
  const items = [];
  const colors = [
    "rgba(230, 174, 166, 0.65)",
    "rgba(214, 152, 144, 0.52)",
    "rgba(242, 206, 198, 0.7)",
    "rgba(205, 164, 148, 0.52)"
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
      // Bunga kecil 5 kelopak
      for (let p = 0; p < 5; p++) {
        ctx.rotate((Math.PI * 2) / 5);
        ctx.beginPath();
        ctx.ellipse(0, -item.size * 0.65, item.size * 0.36, item.size * 0.6, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.beginPath();
      ctx.arc(0, 0, item.size * 0.24, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(139, 90, 82, 0.55)";
      ctx.fill();
    } else {
      // Kelopak bunga tunggal yang melayang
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

// Pilihan respons sopan
const respButtons = document.querySelectorAll(".resp-btn");
const responseFeedback = document.getElementById("responseFeedback");
const feedbackText = document.getElementById("feedbackText");
const waLink = document.getElementById("waLink");

respButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    respButtons.forEach((b) => b.classList.remove("is-selected"));
    btn.classList.add("is-selected");

    const message = btn.dataset.reply || "";
    responseFeedback.hidden = false;
    feedbackText.textContent = `Pilihanmu: "${message}" — Terima kasih sudah meluangkan waktu untuk membaca.`;

    if (WHATSAPP_NUMBER.trim() !== "") {
      const encoded = encodeURIComponent(message);
      waLink.href = `https://wa.me/${WHATSAPP_NUMBER.trim()}?text=${encoded}`;
      waLink.hidden = false;
    } else {
      waLink.hidden = true;
    }
  });
});
