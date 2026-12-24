const memories = [
  ["The Beginning", "DATE TO ADD", "Where our story started."],
  ["Our First Conversations", "DATE TO ADD", "The little conversations that became something special."],
  ["Getting Closer", "DATE TO ADD", "When we started making more memories together."],
  ["Our First Holding Hands", "DATE TO ADD", "The moment holding hands became a little piece of us."],
  ["The Day We Became Us", "DATE TO ADD", "The beginning of our relationship."],
  ["Our First Kiss", "DATE TO ADD", "A moment that became unforgettable."],
  ["Six Months Together", "DATE TO ADD", "Half a year of shared moments."],
  ["Our 11th Monthsary", "DATE TO ADD", "Another milestone, but also the moment everything almost ended."],
  ["Our First Anniversary", "DATE TO ADD", "Twelve months, countless memories."],
];

const timeline = document.querySelector("#storyTimeline");
const modal = document.querySelector("#memoryView");
const modalDate = document.querySelector("#memoryDate");
const modalTitle = document.querySelector("#memoryTitle");
const modalDescription = document.querySelector("#memoryDescription");
const modalImage = document.querySelector("#memoryImage");
const placeholder = document.querySelector("#memoryPlaceholder");
const photoInput = document.querySelector("#memoryPhotoInput");
const photoArea = document.querySelector("#memoryPhotoArea");
const uploadedPhotos = new Map();
let activeCard = null;

function openMemory(index, card) {
  const [title, date, description] = memories[index];
  activeCard = card;
  modalDate.textContent = date;
  modalTitle.textContent = title;
  modalDescription.textContent = description;
  modalImage.hidden = !uploadedPhotos.has(index);
  modalImage.src = uploadedPhotos.get(index) || "";
  placeholder.hidden = uploadedPhotos.has(index);
  modal.hidden = false;
  document.body.classList.add("memory-open");
  requestAnimationFrame(() => document.querySelector(".memory-view__close").focus());
}

function closeMemory() {
  if (modal.hidden) return;
  modal.hidden = true;
  document.body.classList.remove("memory-open");
  photoInput.value = "";
  activeCard?.focus();
}

memories.forEach(([title, date, description], index) => {
  const entry = document.createElement("li");
  entry.className = "story-entry";
  entry.style.setProperty("--story-delay", `${index * 65}ms`);

  const card = document.createElement("button");
  card.className = "story-card";
  card.type = "button";
  card.setAttribute("aria-label", `Open memory: ${title}`);
  card.innerHTML = `
    <span class="story-card__photo" aria-hidden="true">
      <span class="story-card__photo-mark">✦</span>
      <img alt="" hidden>
    </span>
    <span class="story-card__copy">
      <span class="story-card__date">${date}</span>
      <span class="story-card__title">${title}</span>
      <span class="story-card__description">${description}</span>
      <span class="story-card__hint">Open this memory <span aria-hidden="true">→</span></span>
    </span>`;
  card.addEventListener("click", () => openMemory(index, card));
  entry.append(card);

  const marker = document.createElement("span");
  marker.className = "story-marker";
  marker.setAttribute("aria-hidden", "true");
  marker.textContent = "✦";
  entry.append(marker);
  timeline.append(entry);
});

const revealObserver = "IntersectionObserver" in window
  ? new IntersectionObserver((entries, observer) => {
      entries.forEach(({ isIntersecting, target }) => {
        if (!isIntersecting) return;
        target.querySelector(".story-card").classList.add("is-visible");
        observer.unobserve(target);
      });
    }, { threshold: 0.15, rootMargin: "0px 0px -30px 0px" })
  : null;

document.querySelectorAll(".story-entry").forEach((entry, index) => {
  const card = entry.querySelector(".story-card");
  card.style.transitionDelay = `${(index % 2) * 70}ms`;
  if (revealObserver) revealObserver.observe(entry);
  else card.classList.add("is-visible");
});

document.querySelectorAll("[data-close-memory]").forEach((button) => button.addEventListener("click", closeMemory));

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeMemory();
});

photoInput.addEventListener("change", () => {
  const file = photoInput.files?.[0];
  if (!file || !activeCard) return;
  const activeIndex = Array.from(timeline.querySelectorAll(".story-card")).indexOf(activeCard);
  const reader = new FileReader();
  reader.addEventListener("load", () => {
    const imageUrl = reader.result;
    uploadedPhotos.set(activeIndex, imageUrl);
    modalImage.src = imageUrl;
    modalImage.hidden = false;
    placeholder.hidden = true;

    const cardImage = activeCard.querySelector(".story-card__photo img");
    cardImage.src = imageUrl;
    cardImage.hidden = false;
    activeCard.querySelector(".story-card__photo-mark").hidden = true;
  });
  reader.readAsDataURL(file);
});

const particleField = document.querySelector(".story-particles");
for (let index = 0; index < 22; index += 1) {
  const particle = document.createElement("span");
  particle.className = "story-particle";
  particle.style.setProperty("--particle-size", `${2 + Math.random() * 3}px`);
  particle.style.setProperty("--particle-x", `${Math.random() * 100}%`);
  particle.style.setProperty("--particle-duration", `${18 + Math.random() * 24}s`);
  particle.style.setProperty("--particle-delay", `${-Math.random() * 36}s`);
  particle.style.setProperty("--particle-sway", `${-24 + Math.random() * 48}px`);
  particle.style.setProperty("--particle-opacity", `${0.25 + Math.random() * 0.45}`);
  particleField.append(particle);
}

