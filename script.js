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

// Buka surat langsung saat tombol diklik
openLetterBtn.addEventListener("click", () => {
  startPlayback();
  introScreen.hidden = true;
  mainPage.hidden = false;
  window.scrollTo({ top: 0, behavior: "instant" });

  // Pastikan bagian atas surat langsung tampil tanpa jeda
  const reveals = document.querySelectorAll(".reveal");
  reveals.forEach((el, index) => {
    if (index < 3) {
      el.classList.add("is-visible");
    }
  });

  initScrollReveal();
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

// Partikel cahaya hangat di latar belakang
(function initParticles() {
  const canvas = document.getElementById("particlesCanvas");
  if (!canvas || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const ctx = canvas.getContext("2d");
  let width = 0;
  let height = 0;
  const count = 26;
  const dots = [];

  function resize() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  }

  resize();
  window.addEventListener("resize", resize);

  for (let i = 0; i < count; i++) {
    dots.push({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 1 + Math.random() * 2.2,
      vx: (Math.random() - 0.5) * 0.22,
      vy: -0.14 - Math.random() * 0.28,
      alpha: 0.14 + Math.random() * 0.28,
    });
  }

  function tick() {
    ctx.clearRect(0, 0, width, height);
    for (const d of dots) {
      d.x += d.vx;
      d.y += d.vy;
      if (d.y < -10) {
        d.y = height + 10;
        d.x = Math.random() * width;
      }
      if (d.x < -10) d.x = width + 10;
      if (d.x > width + 10) d.x = -10;

      ctx.beginPath();
      ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(139, 90, 82, ${d.alpha})`;
      ctx.fill();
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
