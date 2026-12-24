const $ = (selector, scope = document) => scope.querySelector(selector);
const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));

const galleryItems = [];
const gallery = $("#scrapGallery");
const lightbox = $("#galleryLightbox");
const lightboxImage = $("#lightboxImage");
const lightboxVideo = $("#lightboxVideo");
let activeGalleryIndex = 0;
let activeLightboxOpener = null;

function addGalleryPhoto(file) {
  if (!file) return;
  if (file.type.startsWith("image/")) {
    const imageUrl = URL.createObjectURL(file);
    addGalleryItem(imageUrl, file.name.replace(/\.[^.]+$/, ""), "image");
  } else if (file.type.startsWith("video/")) {
    const videoUrl = URL.createObjectURL(file);
    addGalleryItem(videoUrl, file.name.replace(/\.[^.]+$/, ""), "video");
  }
}

function addGalleryItem(src, caption, type) {
  const item = { src, caption, date: "", type };
  galleryItems.push(item);
  const index = galleryItems.length - 1;
  const figure = document.createElement("figure");
  figure.className = "photo-note";
  figure.style.setProperty("--tilt", "0deg");
  figure.innerHTML = `<span class="photo-note__image"></span>`;
  const media = $(".photo-note__image", figure);

  if (type === "video") {
    const video = document.createElement("video");
    video.src = src;
    video.muted = true;
    video.loop = true;
    video.playsInline = true;
    video.preload = "metadata";
    video.controls = true;
    video.addEventListener("mouseenter", () => { video.play().catch(() => {}); });
    video.addEventListener("mouseleave", () => { video.pause(); video.currentTime = 0; });
    media.append(video);
  } else {
    const image = document.createElement("img");
    image.src = src;
    image.alt = "Memory";
    image.loading = "lazy";
    media.append(image);
  }

  figure.tabIndex = 0;
  figure.setAttribute("role", "button");
  figure.setAttribute("aria-label", `Open memory ${index + 1}`);
  figure.addEventListener("click", () => openLightbox(index, figure));
  figure.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") { event.preventDefault(); openLightbox(index, figure); }
  });
  gallery.append(figure);
}

function openLightbox(index, opener) {
  if (!galleryItems.length) return;
  activeGalleryIndex = (index + galleryItems.length) % galleryItems.length;
  activeLightboxOpener = opener;
  const item = galleryItems[activeGalleryIndex];
  if (item.type === "video") {
    lightboxImage.hidden = true;
    lightboxVideo.hidden = false;
    lightboxVideo.controls = true;
    lightboxVideo.loop = false;
    lightboxVideo.playsInline = true;
    lightboxVideo.preload = "metadata";
    lightboxVideo.src = item.src;
  } else {
    lightboxVideo.pause();
    lightboxVideo.hidden = true;
    lightboxImage.hidden = false;
    lightboxImage.src = item.src;
    lightboxImage.alt = item.caption;
  }
  lightbox.hidden = false;
  $(".lightbox-close", lightbox).focus();
}
function closeLightbox() {
  lightboxVideo.pause();
  lightbox.hidden = true;
  activeLightboxOpener?.focus();
}
function stepLightbox(direction) {
  if (galleryItems.length < 2) return;
  activeGalleryIndex = (activeGalleryIndex + direction + galleryItems.length) % galleryItems.length;
  const item = galleryItems[activeGalleryIndex];
  if (item.type === "video") {
    lightboxImage.hidden = true;
    lightboxVideo.hidden = false;
    lightboxVideo.src = item.src;
  } else {
    lightboxVideo.pause();
    lightboxVideo.hidden = true;
    lightboxImage.hidden = false;
    lightboxImage.src = item.src;
    lightboxImage.alt = item.caption;
  }
  lightboxImage.animate([{ opacity: .4, transform: "scale(.985)" }, { opacity: 1, transform: "scale(1)" }], { duration: 220, easing: "ease-out" });
}
$$("[data-lightbox-close]").forEach((button) => button.addEventListener("click", closeLightbox));
$("#lightboxPrev").addEventListener("click", () => stepLightbox(-1));
$("#lightboxNext").addEventListener("click", () => stepLightbox(1));

const letterContent = [
  [
    "Open when you miss me.",
    "If you are missing me right now, pause for a moment and remember that you are never as far from me as distance or silence may make you feel. You are held in my thoughts more often than you know. Until we can be together again, imagine me holding you close and reminding you that I love you. I am always choosing you, myloveee."
  ],
  [
    "Open when you're sad.",
    "I wish I could be right beside you and hold you until the sadness feels lighter. You do not have to pretend to be strong every moment. It is okay to rest, to cry, and to take everything one breath at a time. Please be gentle with yourself today. You are loved, you are cared for, and I am here for you."
  ],
  [
    "Open when you need encouragement.",
    "You are stronger than the difficult moments trying to make you forget that. I have seen how hard you try, how much heart you put into the people and things you love, and how bravely you keep moving forward. You do not have to handle everything alone. Take a deep breath, trust yourself, and remember that I am cheering for you always."
  ],
  [
    "Open when you cannot sleep.",
    "If your mind will not quiet down tonight, let this letter be a soft place to rest. Release the thoughts you cannot solve right now. Tomorrow can wait until it arrives. Imagine me sitting beside you, keeping you company until your eyes feel heavy. You are safe, you are loved, and your heart can rest for now."
  ],
  [
    "Open when you're happy.",
    "I hope this letter finds you smiling. Stay in this moment for as long as you can. Celebrate every good feeling, every little victory, and every reason you feel proud today. Your happiness matters deeply to me, and I am always happy knowing you are having a beautiful moment. Keep this joy close, myloveee."
  ],
  [
    "Open when you want to smile.",
    "Come here for a small reminder: I am grateful that life introduced me to you, and I am still amazed that I get to make memories with you. You probably have your own funny way of looking right now, and somehow even that is probably cute. I hope this little note gives you the smile you were looking for."
  ],
  [
    "Open when you need a reminder of how much you mean to me.",
    "You mean more to me than I can ever fully explain. I love the person you are, the way you make ordinary moments feel special, and the future I want to share with you. You are not too much, not hard to love, and never someone I want to lose. I am proud of you, grateful for you, and so deeply in love with you."
  ]
];
const envelopeGrid = $("#letterEnvelopes");
const letterModal = $("#letterModal");
letterContent.forEach(([title, prompt], index) => {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "open-envelope";
  button.innerHTML = `<span class="open-envelope__seal" aria-hidden="true">♡</span><span class="open-envelope__title"></span>`;
  $(".open-envelope__title", button).textContent = title;
  button.addEventListener("click", () => {
    $("#letterModalPrompt").textContent = `LETTER ${String(index + 1).padStart(2, "0")}`;
    $("#letterModalTitle").textContent = title;
    $("#letterModalBody").textContent = prompt;
    letterModal.hidden = false;
    $(".letter-modal__close", letterModal).focus();
  });
  envelopeGrid.append(button);
});
$$("[data-letter-close]").forEach((button) => button.addEventListener("click", () => { letterModal.hidden = true; }));

const audio = $("#audioPlayer");
const trackTitle = $("#trackTitle");
const trackArtist = $("#trackArtist");
const playButton = $("#playTrack");
const seek = $("#trackSeek");
const volume = $("#trackVolume");
const trackCurrent = $("#trackCurrent");
const trackDuration = $("#trackDuration");
const visualizer = $("#visualizer");
const trackList = $("#trackList");
const albumArt = $("#albumArt");
const albumSymbol = $("#albumSymbol");
const trackVideoFrame = $("#trackVideoFrame");
const openTrackVideo = $("#openTrackVideo");
let tracks = [];
let trackIndex = -1;
let audioUrls = [];

function formatTime(seconds) {
  if (!Number.isFinite(seconds)) return "0:00";
  const mins = Math.floor(seconds / 60);
  return `${mins}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;
}
function loadTrack(index) {
  if (!tracks.length) return;
  trackIndex = (index + tracks.length) % tracks.length;
  const track = tracks[trackIndex];
  audio.src = track.url;
  audio.muted = false;
  audio.volume = Number(volume.value || 0.75);
  trackTitle.textContent = track.title;
  trackArtist.textContent = track.artist;
  seek.value = "0";
  trackCurrent.textContent = "0:00";
  trackDuration.textContent = "0:00";
  audio.pause();
  playButton.textContent = "▶";
  playButton.setAttribute("aria-label", "Play");
  visualizer.classList.remove("is-playing");
  renderTrackList();
}
playButton.addEventListener("click", async () => {
  if (trackIndex < 0) return;
  if (audio.paused) {
    audio.muted = false;
    audio.volume = Number(volume.value);
    try { await audio.play(); } catch { trackArtist.textContent = "Tap play again to start this local track."; }
  } else audio.pause();
});
$("#previousTrack").addEventListener("click", () => loadTrack(trackIndex - 1));
$("#nextTrack").addEventListener("click", () => loadTrack(trackIndex + 1));
volume.addEventListener("input", () => { audio.volume = Number(volume.value); });
audio.volume = Number(volume.value);
audio.addEventListener("play", () => { startTrackVideo(); playButton.textContent = "Ⅱ"; playButton.setAttribute("aria-label", "Pause"); visualizer.classList.add("is-playing"); });
audio.addEventListener("pause", () => { stopTrackVideo(); playButton.textContent = "▶"; playButton.setAttribute("aria-label", "Play"); visualizer.classList.remove("is-playing"); renderTrackList(); });
audio.addEventListener("ended", () => loadTrack(trackIndex + 1));
audio.addEventListener("loadedmetadata", () => { seek.max = String(audio.duration || 100); trackDuration.textContent = formatTime(audio.duration); });
audio.addEventListener("timeupdate", () => {
  seek.value = String(audio.currentTime || 0);
  trackCurrent.textContent = formatTime(audio.currentTime);
  sendTrackVideoCommand("mute");
});
seek.addEventListener("input", () => {
  if (Number.isFinite(audio.duration)) {
    audio.currentTime = Number(seek.value);
  }
});
audio.addEventListener("seeked", () => {
  sendTrackVideoCommand("mute");
  sendTrackVideoCommand("seekTo", [audio.currentTime, true]);
  if (scrapbookYouTubeReady && scrapbookYouTubePlayer) {
    scrapbookYouTubePlayer.mute();
    scrapbookYouTubePlayer.seekTo(audio.currentTime, true);
    if (!audio.paused) scrapbookYouTubePlayer.playVideo();
  }
  if (!audio.paused) sendTrackVideoCommand("playVideo");
});

const quizQuestions = [
  { question: "Where did our story begin?", answer: "", feedback: "Add your real answer in scrapbook.js to personalize this quiz." },
  { question: "What was one of our first memorable conversations?", answer: "", feedback: "Add your real answer in scrapbook.js to personalize this quiz." },
  { question: "What is one of my favorite memories with you?", answer: "", feedback: "Add your real answer in scrapbook.js to personalize this quiz." },
  { question: "What song reminds us of each other?", answer: "", feedback: "Add your real answer in scrapbook.js to personalize this quiz." },
  { question: "What is something we both enjoy?", answer: "", feedback: "Add your real answer in scrapbook.js to personalize this quiz." },
];
let quizIndex = 0;
let quizScore = 0;
let quizAnswered = 0;
function renderQuiz() {
  const entry = quizQuestions[quizIndex];
  $("#quizCount").textContent = `Question ${quizIndex + 1} of ${quizQuestions.length}`;
  $("#quizQuestion").textContent = entry.question;
  $("#quizMeter").style.width = `${(quizIndex / quizQuestions.length) * 100}%`;
  $("#quizFeedback").textContent = "";
  $("#quizNext").hidden = true;
  const form = document.createElement("form");
  form.className = "quiz-answer";
  form.innerHTML = `<input type="text" maxlength="140" placeholder="Type your answer..." aria-label="Your answer"><button class="soft-button" type="submit">Check answer</button>`;
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const answer = $("input", form).value.trim();
    if (!answer) { $("input", form).focus(); return; }
    if (!entry.answer.trim()) {
      $("#quizFeedback").textContent = entry.feedback;
    } else if (answer.toLocaleLowerCase() === entry.answer.trim().toLocaleLowerCase()) {
      quizScore += 1;
      quizAnswered += 1;
      $("#quizFeedback").textContent = "You remembered! That's one of our little details.";
    } else {
      quizAnswered += 1;
      $("#quizFeedback").textContent = "Not quite, but getting to remember it together is the sweet part.";
    }
    form.querySelector("button").disabled = true;
    const next = $("#quizNext");
    next.hidden = false;
    next.textContent = quizIndex === quizQuestions.length - 1 ? "See my result →" : "Next question →";
  });
  $("#quizAnswers").replaceChildren(form);
}
renderQuiz();
$("#quizNext").addEventListener("click", () => {
  if (quizIndex < quizQuestions.length - 1) { quizIndex += 1; renderQuiz(); return; }
  if (quizIndex === quizQuestions.length - 1) {
    quizIndex = quizQuestions.length;
    const configuredCount = quizQuestions.filter((item) => item.answer.trim()).length;
    $("#quizCount").textContent = "OUR LITTLE MEMORY TEST";
    $("#quizMeter").style.width = "100%";
    $("#quizQuestion").textContent = configuredCount
      ? `You remembered ${quizScore} of ${quizAnswered} personal answers.`
      : "A perfect excuse to fill in our answers together.";
    $("#quizFeedback").textContent = "You know what matters most: we keep choosing each other.";
    $("#quizAnswers").replaceChildren();
    $("#quizNext").textContent = "Play again ↻";
    return;
  }
  quizIndex = 0;
  quizScore = 0;
  quizAnswered = 0;
  renderQuiz();
});

const defaultBucket = ["Watch the sunset together.", "Have a picnic.", "Take more photographs together.", "Watch our favorite movie.", "Visit somewhere new.", "Try a new food together.", "Celebrate another anniversary."];
const bucketKey = "scrapbook-bucket-v1";
let bucketItems;
try { bucketItems = JSON.parse(localStorage.getItem(bucketKey) || "null") || defaultBucket.map((text, id) => ({ id, text, done: false })); } catch { bucketItems = defaultBucket.map((text, id) => ({ id, text, done: false })); }
function saveBucket() { localStorage.setItem(bucketKey, JSON.stringify(bucketItems)); renderBucket(); }
function renderBucket() {
  const root = $("#bucketList");
  root.replaceChildren();
  bucketItems.forEach((item) => {
    const label = document.createElement("label");
    label.className = `bucket-item${item.done ? " is-done" : ""}`;
    const checkbox = document.createElement("input"); checkbox.type = "checkbox"; checkbox.checked = item.done; checkbox.setAttribute("aria-label", `Mark ${item.text} complete`);
    checkbox.addEventListener("change", () => { item.done = checkbox.checked; saveBucket(); });
    const text = document.createElement("span"); text.textContent = item.text;
    const remove = document.createElement("button"); remove.type = "button"; remove.className = "bucket-remove"; remove.setAttribute("aria-label", `Remove ${item.text}`); remove.textContent = "×";
    remove.addEventListener("click", (event) => { event.preventDefault(); bucketItems = bucketItems.filter(entry => entry.id !== item.id); saveBucket(); });
    label.append(checkbox, text, remove); root.append(label);
  });
  const done = bucketItems.filter(item => item.done).length;
  $("#bucketProgressText").textContent = `${done} of ${bucketItems.length} completed`;
  $("#bucketProgressFill").style.width = `${bucketItems.length ? done / bucketItems.length * 100 : 0}%`;
}
renderBucket();
$("#bucketAddForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const input = $("#bucketNewItem"); const text = input.value.trim(); if (!text) return;
  bucketItems.push({ id: Date.now(), text, done: false }); input.value = ""; saveBucket(); input.focus();
});

const futureItems = [
  ["Places I want to visit with you", "Add the cities, views, and little trips you want to share.", "⌖"],
  ["Food I want us to try", "Add restaurants, treats, and new flavors for the two of you.", "✧"],
  ["Activities I want us to experience", "Add new adventures you would like to try together.", "◌"],
  ["Traditions I want us to start", "Add the small rituals you want to make your own.", "✦"],
  ["Anniversaries I look forward to", "Add the future milestones you are excited to celebrate.", "♡"],
];
futureItems.forEach(([title, description, icon]) => {
  const card = document.createElement("article"); card.className = "future-card";
  card.innerHTML = `<span class="future-card__icon" aria-hidden="true">${icon}</span><h3></h3><p></p>`;
  $("h3", card).textContent = title; $("p", card).textContent = description; $("#futureCards").append(card);
});

const memories = Array.from({ length: 30 }, (_, index) => `Add a real shared memory for memory ${String(index + 1).padStart(2, "0")} here.`);
$("#pickMemory").addEventListener("click", () => {
  const note = $("#memoryNote");
  const index = Math.floor(Math.random() * memories.length);
  $("#memoryText").textContent = memories[index];
  note.classList.remove("is-arriving");
  requestAnimationFrame(() => note.classList.add("is-arriving"));
});

const letterChapters = {
  past: "Add your words about how your relationship began and what this first year has meant to you.",
  present: "Add what you appreciate about her today and what your relationship means to you.",
  future: "Add the memories, experiences, and milestones you hope to share together.",
};
$("#unfoldLetter").addEventListener("click", () => {
  const letter = $("#unfoldedLetter"); letter.hidden = false;
  $("#letterChapterText").textContent = letterChapters.past;
  letter.scrollIntoView({ behavior: "smooth", block: "center" });
});
$$(".letter-tabs button").forEach((button) => button.addEventListener("click", () => {
  $$(".letter-tabs button").forEach((tab) => tab.classList.toggle("is-active", tab === button));
  $("#letterChapterText").textContent = letterChapters[button.dataset.letter];
  $(".letter-paper").animate([{ opacity: .45, transform: "rotateX(-3deg) translateY(7px)" }, { opacity: 1, transform: "none" }], { duration: 360, easing: "ease-out" });
}));

const countdownInput = $("#anniversaryDate");
const countdownOutput = $("#countdown");
const countdownKey = "scrapbook-countdown-date-v1";
countdownInput.value = localStorage.getItem(countdownKey) || "";
let countdownTimer = 0;
function renderCountdown() {
  window.clearInterval(countdownTimer);
  const update = () => {
    if (!countdownInput.value) { countdownOutput.textContent = "Choose your special date"; return; }
    const target = new Date(countdownInput.value).getTime(); const delta = target - Date.now();
    if (!Number.isFinite(target)) { countdownOutput.textContent = "Choose a valid date"; return; }
    if (delta <= 0) { countdownOutput.textContent = "Today is your special day ♡"; return; }
    const days = Math.floor(delta / 86400000); const hours = Math.floor(delta % 86400000 / 3600000); const minutes = Math.floor(delta % 3600000 / 60000); const seconds = Math.floor(delta % 60000 / 1000);
    countdownOutput.textContent = `${days} days · ${hours} hours · ${minutes} minutes · ${seconds} seconds`;
  };
  update();
  if (countdownInput.value) countdownTimer = window.setInterval(update, 1000);
}
countdownInput.addEventListener("change", () => { localStorage.setItem(countdownKey, countdownInput.value); renderCountdown(); });
renderCountdown();

const finalPhotoInput = $("#finalPhotoUpload");
finalPhotoInput.addEventListener("change", () => {
  const file = finalPhotoInput.files?.[0]; if (!file) return;
  const image = $("#finalPhoto"); image.src = URL.createObjectURL(file); image.hidden = false; $(".final-photo span").hidden = true;
});
$("#oneLastSurprise").addEventListener("click", () => {
  const message = $("#finalMessage"); message.hidden = false;
  message.scrollIntoView({ behavior: "smooth", block: "center" });
  for (let index = 0; index < 24; index += 1) {
    const spark = document.createElement("i"); spark.className = "surprise-spark"; spark.textContent = index % 3 ? "♥" : "✦"; spark.style.setProperty("--spark-left", `${Math.random() * 100}%`); spark.style.setProperty("--spark-delay", `${Math.random() * 500}ms`); $(".finale-section").append(spark); window.setTimeout(() => spark.remove(), 2800);
  }
});

// Load the complete bundled media manifest without file prompts.
window.addEventListener("load", async () => {
  let manifest;
  try {
    const response = await fetch("./assets/media-manifest.json", { cache: "no-store" });
    if (!response.ok) throw new Error("Media manifest not found");
    manifest = await response.json();
  } catch (error) {
    console.error(error);
    return;
  }

  manifest.images.forEach((filename) => {
    addGalleryItem(`./assets/scrapbook/${encodeURIComponent(filename)}`, filename.replace(/\.[^.]+$/, ""), "image");
  });

  manifest.videos.forEach((filename) => {
    addGalleryItem(`./assets/scrapbook/${encodeURIComponent(filename)}`, filename.replace(/\.[^.]+$/, ""), "video");
  });

  await Promise.all(manifest.songs.map(async (filename) => {
    const url = `./assets/soundtrack/${encodeURIComponent(filename)}`;
    audioUrls.push(url);
    tracks.push({ title: filename.replace(/\.[^.]+$/, ""), artist: "Our bundled soundtrack", url, videoId: manifest.trackVideos?.[filename] || null });
  }));

  for (let index = tracks.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(Math.random() * (index + 1));
    [tracks[index], tracks[randomIndex]] = [tracks[randomIndex], tracks[index]];
  }

  if (tracks.length) loadTrack(0);
});

function renderTrackList() {
  if (!trackList) return;
  trackList.replaceChildren();
  const alphabeticalTracks = tracks
    .map((track, index) => ({ track, index }))
    .sort((a, b) => a.track.title.localeCompare(b.track.title, undefined, { sensitivity: "base" }));

  alphabeticalTracks.forEach(({ track, index }) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `track-list__item${index === trackIndex ? " is-active" : ""}`;
    button.textContent = track.title;
    button.addEventListener("click", () => {
      loadTrack(index);
      playButton.click();
    });
    trackList.append(button);
  });
}

const trackPickerToggle = $("#trackPickerToggle");
trackPickerToggle?.addEventListener("click", () => {
  const willOpen = trackList.hidden;
  trackList.hidden = !willOpen;
  trackPickerToggle.setAttribute("aria-expanded", String(willOpen));
  trackPickerToggle.querySelector("span").textContent = willOpen ? "⌃" : "⌄";
});
renderTrackList();
audio.addEventListener("play", renderTrackList);
audio.addEventListener("pause", renderTrackList);

let currentTrackVideoId = null;
let trackYouTubePlayer = null;
let trackYouTubeReady = false;
let trackYouTubePendingStart = false;
let trackSyncTimer = null;
let scrapbookYouTubePlayer = null;
let scrapbookYouTubeReady = false;
let pendingTrackVideo = null;

function loadScrapbookYouTubePlayer(videoId, startTime = 0) {
  if (!videoId) return;

  pendingTrackVideo = { videoId, startTime };
  trackVideoFrame.hidden = false;
  albumSymbol.hidden = true;
  openTrackVideo.hidden = false;

  if (window.YT?.Player) {
    createScrapbookYouTubePlayer(videoId, startTime);
  } else if (!document.querySelector('script[data-scrapbook-youtube-api]')) {
    const api = document.createElement("script");
    api.src = "https://www.youtube.com/iframe_api";
    api.dataset.scrapbookYoutubeApi = "true";
    document.head.append(api);
  }
}

function createScrapbookYouTubePlayer(videoId, startTime = 0) {
  pendingTrackVideo = { videoId, startTime };

  if (scrapbookYouTubePlayer) {
    scrapbookYouTubePlayer.loadVideoById(videoId, startTime);
    scrapbookYouTubePlayer.mute();
    scrapbookYouTubePlayer.setVolume(0);
    return;
  }

  trackVideoFrame.hidden = false;
  scrapbookYouTubePlayer = new YT.Player(trackVideoFrame, {
    width: "100%",
    height: "100%",
    videoId,
    playerVars: {
      autoplay: 1,
      mute: 1,
      controls: 1,
      rel: 0,
      modestbranding: 1,
      playsinline: 1,
      start: Math.floor(startTime)
    },
    events: {
      onReady(event) {
        scrapbookYouTubeReady = true;
        event.target.mute();
        event.target.setVolume(0);
        if (!audio.paused) event.target.playVideo();
        else event.target.pauseVideo();
      },
      onStateChange(event) {
        if (event.data === YT.PlayerState.PLAYING) {
          event.target.mute();
          event.target.setVolume(0);
        }
      }
    }
  });
}

window.onYouTubeIframeAPIReady = () => {
  if (pendingTrackVideo) {
    createScrapbookYouTubePlayer(pendingTrackVideo.videoId, pendingTrackVideo.startTime);
  }
};
ensureYouTubeApiLoaded();

function sendTrackVideoCommand(command, args = []) {
  if (!trackVideoFrame?.contentWindow) return;
  trackVideoFrame.contentWindow.postMessage(JSON.stringify({ event: "command", func: command, args }), "*");
}

function startTrackVideo() {
  if (!tracks.length || trackIndex < 0) return;
  const videoId = tracks[trackIndex].videoId;
  if (!videoId) { stopTrackVideo(); return; }

  currentTrackVideoId = videoId;
  loadScrapbookYouTubePlayer(videoId, audio.currentTime || 0);

  window.clearInterval(trackSyncTimer);
  trackSyncTimer = window.setInterval(() => {
    if (audio.paused) return;

    if (scrapbookYouTubeReady && scrapbookYouTubePlayer) {
      scrapbookYouTubePlayer.mute();
      scrapbookYouTubePlayer.setVolume(0);
      if (scrapbookYouTubePlayer.getPlayerState() !== YT.PlayerState.PLAYING) {
        scrapbookYouTubePlayer.playVideo();
      }
      const videoTime = scrapbookYouTubePlayer.getCurrentTime();
      if (Math.abs(videoTime - audio.currentTime) > 1.5) {
        scrapbookYouTubePlayer.seekTo(audio.currentTime, true);
      }
    }
  }, 750);
}

function stopTrackVideo() {
  window.clearInterval(trackSyncTimer);
  trackSyncTimer = null;
  if (scrapbookYouTubeReady && scrapbookYouTubePlayer) {
    scrapbookYouTubePlayer.pauseVideo();
  }
  sendTrackVideoCommand("pauseVideo");
  trackVideoFrame.hidden = true;
  albumSymbol.hidden = false;
  openTrackVideo.hidden = true;
  currentTrackVideoId = null;
}

openTrackVideo?.addEventListener("click", () => {
  if (trackIndex < 0) return;
  const videoId = tracks[trackIndex].videoId;
  if (videoId) window.open(`https://www.youtube.com/watch?v=${videoId}`, "_blank", "noopener,noreferrer");
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !lightbox.hidden) closeLightbox();
});
