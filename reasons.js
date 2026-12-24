const categories = [
  "The little things",
  "Your personality",
  "Our memories",
  "The way you make me feel",
  "Things I admire",
  "Our everyday moments",
];

const reasonTexts = [
  "You make ordinary days feel a little more special.",
  "Your kindness shows in the small things you do.",
  "I can be myself around you.",
  "Your smile can brighten my whole mood.",
  "You listen in a way that makes me feel understood.",
  "You make even a quiet moment feel worth remembering.",
  "I admire the way you keep going when things are hard.",
  "You bring warmth wherever you are.",
  "You notice details that other people might miss.",
  "You make me feel lucky to share this chapter with you.",
  "Your laugh is one of my favorite sounds.",
  "You care deeply about the people you love.",
  "You let me be silly without making me feel silly.",
  "You have a way of making a place feel more like home.",
  "I love how much heart you put into the things you care about.",
  "You make a simple conversation something I look forward to.",
  "You remind me to appreciate the little joys.",
  "I love your thoughtful way of seeing the world.",
  "You make me feel supported, even from a distance.",
  "Being with you gives me more reasons to smile.",
  "You are gentle with the people who need it most.",
  "You make it easy to talk about what is on my mind.",
  "I love the bright energy you bring into my life.",
  "You make our shared memories feel like little treasures.",
  "You are wonderfully, unmistakably yourself.",
  "I love how you can turn a dull moment into a fun one.",
  "You make me want to show up as my best self.",
  "Your patience means more to me than I can say.",
  "You make every good morning feel a little brighter.",
  "I love knowing there is always something new to learn about you.",
  "You give comfort without needing to find perfect words.",
  "I admire how you make room for other people's feelings.",
  "You bring out a softer, happier side of me.",
  "Even doing nothing together feels like time well spent.",
  "You have a lovely way of making people feel welcome.",
  "Your determination inspires me.",
  "You remember the little things that matter to me.",
  "You make me excited for the memories we have not made yet.",
  "Your presence makes hard days feel more manageable.",
  "I love the care you put into your words.",
  "You make me feel appreciated for who I am.",
  "You can make me laugh when I need it most.",
  "I love how your mind finds interesting things everywhere.",
  "You make our everyday routines feel sweeter.",
  "You are brave enough to keep growing.",
  "You offer kindness without expecting anything back.",
  "I love how easy it is to share a comfortable silence with you.",
  "You make me feel like my thoughts have a safe place to land.",
  "You bring a little magic to familiar places.",
  "I admire the care you show in the way you treat people.",
  "You make me grateful for every chance we get to talk.",
  "You have a gift for finding something good in a day.",
  "I love the way you get excited about things you enjoy.",
  "You make affection feel natural and warm.",
  "You encourage me without making me feel pressured.",
  "Your honesty helps me trust you more deeply.",
  "You make even small celebrations feel meaningful.",
  "I love the little expressions and gestures that are so you.",
  "You make me feel seen, not just noticed.",
  "Your compassion is one of the things I admire most.",
  "You bring calm when my thoughts get tangled.",
  "I love that we can keep making new inside jokes.",
  "You make me want to remember the day a little longer.",
  "You are thoughtful in ways that stay with me.",
  "I love how much joy you can find in little things.",
  "You make the distance feel smaller when we connect.",
  "You respect me while still helping me grow.",
  "Your warmth stays with me after we say goodbye.",
  "I love the way you make plans feel exciting.",
  "You make it easier to believe good things are ahead.",
  "I admire how you keep your own wonderful point of view.",
  "You make me feel cared for in the details.",
  "Your curiosity makes every conversation more interesting.",
  "You make being a team feel natural.",
  "I love how you bring comfort just by being there.",
  "You make me feel proud of the little life we are building.",
  "You turn shared moments into memories I want to keep.",
  "Your gentleness never makes you any less strong.",
  "You make me feel welcome exactly as I am.",
  "I love how your happiness can become contagious.",
  "You make every message from you feel like a small gift.",
  "You care about doing your best, even when nobody is watching.",
  "You make me feel closer to you with every honest conversation.",
  "I love that we can learn and change alongside each other.",
  "You make hope feel like something we can share.",
  "Your thoughtfulness makes me feel remembered.",
  "You make a familiar day feel new again.",
  "I love the tenderness you show to the people you care about.",
  "You remind me that love can be found in everyday choices.",
  "You make it easier to face whatever comes next.",
  "I love that there is always another reason to appreciate you.",
  "You make me feel grateful for the way our paths crossed.",
  "Your little acts of care mean a lot to me.",
  "You make both quiet and exciting days better.",
  "I admire the person you are and the person you are becoming.",
  "You make our story feel like my favorite kind of story.",
  "You bring more laughter, softness, and joy into my life.",
  "I love having you to share my thoughts and dreams with.",
  "You make this first year one I will always hold close.",
  "Most of all, I love you simply because you are you.",
];

const reasons = reasonTexts.map((text, index) => ({
  number: index + 1,
  category: categories[index % categories.length],
  text,
}));

const grid = document.querySelector("#reasonsGrid");
const progressLabel = document.querySelector("#reasonsProgress");
const progressFill = document.querySelector("#progressFill");
const modal = document.querySelector("#reasonModal");
const modalCard = document.querySelector(".reason-modal__card");
const modalCategory = document.querySelector("#reasonCategory");
const modalNumber = document.querySelector("#reasonNumber");
const modalBody = document.querySelector("#reasonBody");
const randomButton = document.querySelector("#randomReason");
const completion = document.querySelector("#allReasons");
const discoveredKey = "love-notes-discovered-v1";
let activeCard = null;
let discovered = new Set();

try {
  const saved = JSON.parse(sessionStorage.getItem(discoveredKey) || "[]");
  discovered = new Set(saved.filter((number) => Number.isInteger(number) && number >= 1 && number <= reasons.length));
} catch {
  discovered = new Set();
}

function updateProgress() {
  const count = discovered.size;
  progressLabel.textContent = `${count} / 100 reasons discovered`;
  progressFill.style.width = `${count}%`;
  if (count === reasons.length && completion.hidden) {
    completion.hidden = false;
    completion.classList.add("is-celebrating");
    launchCelebration();
  }
}

function launchCelebration() {
  for (let index = 0; index < 20; index += 1) {
    const spark = document.createElement("span");
    spark.className = "celebration-particle";
    spark.setAttribute("aria-hidden", "true");
    spark.textContent = index % 4 === 0 ? "✦" : "♥";
    spark.style.setProperty("--spark-x", `${Math.random() * 100}%`);
    spark.style.setProperty("--spark-delay", `${Math.random() * 500}ms`);
    spark.style.setProperty("--spark-duration", `${1600 + Math.random() * 1400}ms`);
    spark.style.setProperty("--spark-size", `${10 + Math.random() * 14}px`);
    completion.append(spark);
    window.setTimeout(() => spark.remove(), 3400);
  }
}

function openReason(number, randomPick = false) {
  const reason = reasons[number - 1];
  const card = grid.querySelector(`[data-reason="${number}"]`);
  if (!reason || !card) return;

  activeCard = card;
  card.classList.add("is-opening");
  window.setTimeout(() => card.classList.remove("is-opening"), 450);
  card.classList.add("is-discovered");
  card.setAttribute("aria-label", `Open reason ${String(number).padStart(2, "0")}, discovered`);
  if (!discovered.has(number)) {
    discovered.add(number);
    sessionStorage.setItem(discoveredKey, JSON.stringify(Array.from(discovered)));
    updateProgress();
  }

  modalCategory.textContent = reason.category;
  modalNumber.textContent = String(reason.number).padStart(2, "0");
  modalBody.textContent = reason.text;
  modal.hidden = false;
  document.body.classList.add("reason-modal-open");
  modalCard.classList.toggle("is-random", randomPick);
  requestAnimationFrame(() => modal.querySelector(".reason-modal__close").focus());
}

function closeReason() {
  if (modal.hidden) return;
  modal.hidden = true;
  document.body.classList.remove("reason-modal-open");
  activeCard?.focus();
}

reasons.forEach(({ number }) => {
  const card = document.createElement("button");
  card.type = "button";
  card.className = `reason-card${discovered.has(number) ? " is-discovered" : ""}`;
  card.dataset.reason = number;
  card.setAttribute("aria-label", `Open reason ${String(number).padStart(2, "0")}${discovered.has(number) ? ", discovered" : ""}`);
  card.setAttribute("aria-haspopup", "dialog");
  card.innerHTML = `<span class="reason-card__number">${String(number).padStart(2, "0")}</span><span class="reason-card__envelope" aria-hidden="true"><span>♥</span></span><span class="reason-card__hint">tap to open</span>`;
  card.addEventListener("click", () => openReason(number));
  grid.append(card);
});

updateProgress();

document.querySelectorAll("[data-close-reason]").forEach((button) => button.addEventListener("click", closeReason));
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeReason();
});

randomButton.addEventListener("click", () => {
  const number = Math.floor(Math.random() * reasons.length) + 1;
  const card = grid.querySelector(`[data-reason="${number}"]`);
  card.scrollIntoView({ behavior: "smooth", block: "center" });
  window.setTimeout(() => openReason(number, true), 280);
});
