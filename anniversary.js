const $ = (selector, scope = document) => scope.querySelector(selector);
const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));

const openWhen = [
  ["Sad", "A little reminder that you do not have to carry it alone."],
  ["Miss me", "A warm note for the moments that feel too far away."],
  ["Happy", "Keep this piece of joy close and remember it is yours."],
  ["Need encouragement", "For the days when you forget how strong you are."],
  ["Can't sleep", "A quiet letter for the thoughts that stay after midnight."],
  ["Want to smile", "Open this for a soft collection of silly little joys."],
  ["Need reassurance", "A reminder of how deeply you are appreciated."],
];
const openWhenGrid = $("#openWhenGrid");
const openModal = $("#openModal");
openWhen.forEach(([title, preview]) => {
  const button = document.createElement("button");
  button.className = "open-when-card glass-card";
  button.innerHTML = `<strong>Open when...</strong><span>${title}</span>`;
  button.addEventListener("click", () => {
    $("#openModalTitle").textContent = `Open when ${title.toLowerCase()}`;
    $("#openModalText").textContent = preview;
    openModal.classList.add("is-visible");
  });
  openWhenGrid.appendChild(button);
});
$("#closeOpenModal").addEventListener("click", () => openModal.classList.remove("is-visible"));
openModal.addEventListener("click", (event) => {
  if (event.target === openModal) openModal.classList.remove("is-visible");
});

const quiz = [
  ["Where did we first meet?", ["Add your answer", "Add another option", "Add another option", "Add another option"], 0],
  ["What was our first date?", ["Add your answer", "Add another option", "Add another option", "Add another option"], 0],
  ["What is our favorite shared memory?", ["Add your answer", "Add another option", "Add another option", "Add another option"], 0],
  ["What nickname do I call you?", ["Add your answer", "Add another option", "Add another option", "Add another option"], 0],
  ["What song reminds us of each other?", ["Add your answer", "Add another option", "Add another option", "Add another option"], 0],
];
let quizIndex = 0;
const quizQuestion = $("#quizQuestion");
const quizOptions = $("#quizOptions");
const quizFeedback = $("#quizFeedback");
const quizProgress = $("#quizProgress");
function renderQuiz() {
  const [question, options] = quiz[quizIndex];
  quizQuestion.textContent = question;
  quizFeedback.textContent = "";
  quizProgress.style.width = `${((quizIndex + 1) / quiz.length) * 100}%`;
  quizOptions.innerHTML = "";
  options.forEach((option, index) => {
    const button = document.createElement("button");
    button.className = "quiz-option";
    button.textContent = option;
    button.addEventListener("click", () => {
      const correct = index === quiz[quizIndex][2];
      $$(".quiz-option", quizOptions).forEach((item) => item.disabled = true);
      button.classList.add(correct ? "correct" : "wrong");
      quizFeedback.textContent = correct ? "That's us! You got it right 💙" : "Close! The sweetest answer is still: us.";
      window.setTimeout(() => {
        quizIndex = (quizIndex + 1) % quiz.length;
        renderQuiz();
      }, 1300);
    });
    quizOptions.appendChild(button);
  });
}
renderQuiz();

const bucketItems = [
  "Watch the sunset together", "Have a picnic", "Go on a spontaneous date", "Take more pictures together",
  "Watch our favorite movie", "Visit somewhere new", "Celebrate another anniversary", "Cook a meal together",
  "Make a playlist together", "Write letters to our future selves", "Try a new café", "Make a new tradition"
];
const bucketRoot = $("#bucketList");
const savedBucket = JSON.parse(localStorage.getItem("anniversary-bucket") || "[]");
bucketItems.forEach((item, index) => {
  const label = document.createElement("label");
  label.className = "bucket-item glass-card";
  if (savedBucket.includes(index)) label.classList.add("done");
  label.innerHTML = `<input type="checkbox" ${savedBucket.includes(index) ? "checked" : ""}><span>${item}</span>`;
  const input = $("input", label);
  input.addEventListener("change", () => {
    label.classList.toggle("done", input.checked);
    const checked = $$("input:checked", bucketRoot).map((box) => bucketItems.indexOf($("span", box.parentElement).textContent));
    localStorage.setItem("anniversary-bucket", JSON.stringify(checked));
  });
  bucketRoot.appendChild(label);
});

const memories = [
  "The moment we laughed until we forgot why we were laughing.",
  "A random conversation that became one of my favorite memories.",
  "The time we made an ordinary day feel extraordinary.",
  "That one photo we keep coming back to.",
  "The little song that always reminds me of you.",
  "The feeling of realizing I was happier whenever we talked.",
  "One of our funniest misunderstandings.",
  "The moment I knew I wanted more memories with you.",
];
$("#memoryJar").addEventListener("click", () => {
  const message = memories[Math.floor(Math.random() * memories.length)];
  $("#memoryMessage").textContent = `“${message}”`;
});

const letterTabs = $$(".letter-tab");
const letterParts = $$(".letter-part");
letterTabs.forEach((tab, index) => {
  tab.addEventListener("click", () => {
    letterTabs.forEach((item) => item.classList.remove("active"));
    letterParts.forEach((item) => item.classList.remove("active"));
    tab.classList.add("active");
    letterParts[index].classList.add("active");
  });
});

const finalHeart = $("#finalHeart");
const finalMessage = $("#finalMessage");
finalHeart.addEventListener("click", () => {
  finalMessage.classList.add("is-visible");
  launchHearts();
});

function launchHearts() {
  const field = $("#heartField");
  field.replaceChildren();
  for (let index = 0; index < 36; index += 1) {
    const heart = document.createElement("span");
    heart.textContent = index % 4 === 0 ? "✦" : "♥";
    heart.style.cssText = `position:absolute;left:${Math.random()*100}%;top:110%;color:${index%3===0?"#c77d79":"#fff"};font-size:${12+Math.random()*26}px;animation:heart-rise ${2.5+Math.random()*2.5}s linear ${Math.random()*.4}s forwards;`;
    field.appendChild(heart);
  }
}

const style = document.createElement("style");
style.textContent = `@keyframes heart-rise{to{transform:translateY(-115vh) rotate(${Math.random()*180-90}deg);opacity:0}}`;
 document.head.appendChild(style);
$$(".photo-card").forEach((card, index) => {
  card.tabIndex = 0;
  card.setAttribute("role", "button");
  card.setAttribute("aria-label", `Add picture ${index + 1}`);
  const input = document.createElement("input");
  input.type = "file";
  input.accept = "image/*";
  input.hidden = true;
  card.appendChild(input);

  const choosePhoto = () => input.click();
  card.addEventListener("click", choosePhoto);
  card.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      choosePhoto();
    }
  });
  input.addEventListener("change", () => {
    const file = input.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.addEventListener("load", () => {
      const placeholder = $(".photo-card__placeholder", card);
      if (placeholder) placeholder.remove();
      const existing = $("img", card);
      if (existing) existing.remove();
      const image = document.createElement("img");
      image.src = reader.result;
      image.alt = `Our memory ${index + 1}`;
      card.prepend(image);
    });
    reader.readAsDataURL(file);
  });
});

const musicPlayerTitle = $(".music-player h3");
const musicPlayerText = $(".music-player p");
$$(".song-row button").forEach((button) => {
  button.addEventListener("click", () => {
    $$(".song-row button").forEach((item) => item.textContent = "▶");
    button.textContent = "Ⅱ";
    const row = button.closest(".song-row");
    musicPlayerTitle.textContent = $("strong", row).textContent;
    musicPlayerText.textContent = $("small", row).textContent;
  });
});

document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  openModal.classList.remove("is-visible");
});
