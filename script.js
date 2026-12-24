const page = document.querySelector(".page-shell");
const envelope = document.querySelector(".envelope-trigger");
const envelopeArtwork = document.querySelector(".envelope");
const letter = document.querySelector(".letter-flight");
const closeButton = document.querySelector(".letter-close");
const snowCanvas = document.querySelector(".snowfall");
const snowContext = snowCanvas.getContext("2d");
const trailCanvas = document.querySelector(".flight-trail");
const trailContext = trailCanvas.getContext("2d");
const letterSnowCanvas = document.querySelector(".letter-snowfall");
const letterSnowContext = letterSnowCanvas.getContext("2d");
const letterConfettiCanvas = document.querySelector(".letter-confetti");
const letterConfettiContext = letterConfettiCanvas.getContext("2d");
const trailPoints = [];
const snowflakes = [];
const letterSnowflakes = [];
const confettiParticles = [];
let trailFrame = 0;
let snowFrame = 0;
let previousSnowFrame = 0;
let letterSnowFrame = 0;
let confettiFrame = 0;
let confettiStartTime = 0;

function resizeSnowfallCanvas() {
  const pixelRatio = window.devicePixelRatio || 1;
  snowCanvas.width = Math.round(window.innerWidth * pixelRatio);
  snowCanvas.height = Math.round(window.innerHeight * pixelRatio);
  snowCanvas.style.width = `${window.innerWidth}px`;
  snowCanvas.style.height = `${window.innerHeight}px`;
  snowContext.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

  const flakeCount = Math.min(90, Math.max(42, Math.round(window.innerWidth / 14)));
  snowflakes.length = 0;
  for (let index = 0; index < flakeCount; index += 1) {
    snowflakes.push({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      radius: 0.8 + Math.random() * 2.1,
      speed: 0.25 + Math.random() * 0.75,
      drift: 0.15 + Math.random() * 0.6,
      phase: Math.random() * Math.PI * 2,
      opacity: 0.24 + Math.random() * 0.46,
    });
  }
}

function drawSnowfall(timestamp) {
  if (!snowFrame || page.classList.contains("is-opening") || page.classList.contains("is-open")) {
    snowFrame = 0;
    snowContext.clearRect(0, 0, window.innerWidth, window.innerHeight);
    return;
  }

  const frameScale = previousSnowFrame ? Math.min(2, (timestamp - previousSnowFrame) / 16.67) : 1;
  previousSnowFrame = timestamp;
  snowContext.clearRect(0, 0, window.innerWidth, window.innerHeight);

  for (const flake of snowflakes) {
    flake.y += flake.speed * frameScale;
    flake.x += Math.sin(timestamp * 0.00045 + flake.phase) * flake.drift * frameScale;
    if (flake.y > window.innerHeight + flake.radius) {
      flake.y = -flake.radius;
      flake.x = Math.random() * window.innerWidth;
    }
    if (flake.x < -flake.radius) flake.x = window.innerWidth + flake.radius;

    snowContext.beginPath();
    snowContext.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2);
    snowContext.fillStyle = `rgba(255, 255, 255, ${flake.opacity})`;
    snowContext.shadowColor = "rgba(255, 255, 255, 0.7)";
    snowContext.shadowBlur = flake.radius * 2;
    snowContext.fill();
  }

  snowContext.shadowBlur = 0;
  snowFrame = requestAnimationFrame(drawSnowfall);
}

function startSnowfall() {
  if (snowFrame || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  previousSnowFrame = 0;
  snowFrame = requestAnimationFrame(drawSnowfall);
}

function stopSnowfall() {
  if (snowFrame) cancelAnimationFrame(snowFrame);
  snowFrame = 0;
  previousSnowFrame = 0;
  snowContext.clearRect(0, 0, window.innerWidth, window.innerHeight);
}

function resizeTrailCanvas() {
  const pixelRatio = window.devicePixelRatio || 1;
  trailCanvas.width = Math.round(window.innerWidth * pixelRatio);
  trailCanvas.height = Math.round(window.innerHeight * pixelRatio);
  trailCanvas.style.width = `${window.innerWidth}px`;
  trailCanvas.style.height = `${window.innerHeight}px`;
  trailContext.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
}

function clearFlightTrail() {
  if (trailFrame) cancelAnimationFrame(trailFrame);
  trailFrame = 0;
  trailPoints.length = 0;
  trailContext.clearRect(0, 0, window.innerWidth, window.innerHeight);
}

function drawFlightTrail(timestamp) {
  if (!page.classList.contains("is-opening")) {
    clearFlightTrail();
    return;
  }

  const animation = letter.getAnimations().find(({ animationName }) => animationName === "letter-journey");
  const progress = animation?.effect.getComputedTiming().progress;
  if (progress === null || progress === undefined) {
    trailContext.clearRect(0, 0, window.innerWidth, window.innerHeight);
    trailPoints.length = 0;
    trailFrame = requestAnimationFrame(drawFlightTrail);
    return;
  }

  const paper = letter.querySelector(".letter-sheet").getBoundingClientRect();
  const centerX = paper.left + paper.width / 2;
  const centerY = paper.top + paper.height / 2;
  const previousPoint = trailPoints[trailPoints.length - 1];
  const moveX = previousPoint ? centerX - previousPoint.centerX : 0;
  const moveY = previousPoint ? centerY - previousPoint.centerY : 0;
  const edgeScale = previousPoint && (moveX || moveY)
    ? 1 / (Math.abs(moveX) / (paper.width / 2) + Math.abs(moveY) / (paper.height / 2))
    : 0;
  const moveLength = Math.hypot(moveX, moveY) || 1;
  const halfRibbonWidth = paper.width * 0.44;
  trailPoints.push({
    x: centerX - moveX * edgeScale,
    y: centerY - moveY * edgeScale,
    sideX: -moveY / moveLength * halfRibbonWidth,
    sideY: moveX / moveLength * halfRibbonWidth,
    centerX,
    centerY,
    width: paper.width,
    time: timestamp,
  });
  while (trailPoints.length && timestamp - trailPoints[0].time > 360) trailPoints.shift();

  trailContext.clearRect(0, 0, window.innerWidth, window.innerHeight);
  const arrivalFade = progress > 0.84 ? Math.max(0, (0.9 - progress) / 0.06) : 1;

  trailContext.lineCap = "round";
  trailContext.lineJoin = "round";

  for (let index = 1; index < trailPoints.length; index += 1) {
    const previous = trailPoints[index - 1];
    const current = trailPoints[index];
    const age = Math.max(0, 1 - (timestamp - current.time) / 360) * arrivalFade;
    if (age <= 0) continue;

    trailContext.beginPath();
    trailContext.moveTo(previous.x + previous.sideX, previous.y + previous.sideY);
    trailContext.lineTo(current.x + current.sideX, current.y + current.sideY);
    trailContext.lineTo(current.x - current.sideX, current.y - current.sideY);
    trailContext.lineTo(previous.x - previous.sideX, previous.y - previous.sideY);
    trailContext.closePath();
    trailContext.fillStyle = `rgba(28, 125, 202, ${age * 0.28})`;
    trailContext.shadowColor = `rgba(67, 177, 245, ${age * 0.7})`;
    trailContext.shadowBlur = age * current.width * 0.24;
    trailContext.fill();

    trailContext.shadowBlur = 0;
    trailContext.beginPath();
    trailContext.moveTo(previous.x + previous.sideX, previous.y + previous.sideY);
    trailContext.lineTo(current.x + current.sideX, current.y + current.sideY);
    trailContext.moveTo(previous.x - previous.sideX, previous.y - previous.sideY);
    trailContext.lineTo(current.x - current.sideX, current.y - current.sideY);
    trailContext.strokeStyle = `rgba(173, 231, 255, ${age * 0.82})`;
    trailContext.lineWidth = 1.5 + age * 1.5;
    trailContext.shadowColor = `rgba(113, 207, 255, ${age * 0.8})`;
    trailContext.shadowBlur = age * 10;
    trailContext.stroke();

    trailContext.beginPath();
    trailContext.moveTo(previous.x, previous.y);
    trailContext.lineTo(current.x, current.y);
    trailContext.strokeStyle = `rgba(239, 251, 255, ${age * 0.9})`;
    trailContext.lineWidth = 1.5 + age * 2.5;
    trailContext.shadowColor = `rgba(137, 220, 255, ${age})`;
    trailContext.shadowBlur = age * 14;
    trailContext.stroke();

    if (index % 9 === 0) {
      for (const spread of [-1, 1]) {
        trailContext.beginPath();
        trailContext.arc(current.x + current.sideX * spread, current.y + current.sideY * spread, 1 + age * 2, 0, Math.PI * 2);
        trailContext.fillStyle = `rgba(255, 255, 255, ${age * 0.65})`;
        trailContext.shadowColor = `rgba(130, 216, 255, ${age * 0.65})`;
        trailContext.shadowBlur = age * 10;
        trailContext.fill();
      }
      trailContext.shadowBlur = 0;
    }
  }

  const letterStyle = getComputedStyle(letter);
  const rotation = new DOMMatrixReadOnly(letterStyle.transform);
  const angle = Math.atan2(rotation.b, rotation.a);
  const letterBounds = letter.getBoundingClientRect();
  const letterWidth = letter.offsetWidth;
  const letterHeight = letter.offsetHeight;
  trailContext.save();
  trailContext.globalCompositeOperation = "destination-out";
  trailContext.translate(letterBounds.left + letterBounds.width / 2, letterBounds.top + letterBounds.height / 2);
  trailContext.rotate(angle);
  trailContext.beginPath();
  trailContext.roundRect(-letterWidth / 2 - 1, -letterHeight / 2 - 1, letterWidth + 2, letterHeight + 2, 10);
  trailContext.fill();
  trailContext.restore();

  trailFrame = requestAnimationFrame(drawFlightTrail);
}

function resizeLetterSnowfall() {
  const bounds = letterSnowCanvas.getBoundingClientRect();
  const pixelRatio = window.devicePixelRatio || 1;
  letterSnowCanvas.width = Math.round(bounds.width * pixelRatio);
  letterSnowCanvas.height = Math.round(bounds.height * pixelRatio);
  letterSnowContext.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

  letterSnowflakes.length = 0;
  const count = Math.min(48, Math.max(24, Math.round(bounds.width / 22)));
  for (let index = 0; index < count; index += 1) {
    letterSnowflakes.push({
      x: Math.random() * bounds.width,
      y: Math.random() * bounds.height,
      radius: 1.2 + Math.random() * 3,
      speed: 0.18 + Math.random() * 0.42,
      drift: 0.12 + Math.random() * 0.38,
      phase: Math.random() * Math.PI * 2,
      opacity: 0.42 + Math.random() * 0.46,
    });
  }
}

function drawLetterSnowfall(timestamp) {
  if (!page.classList.contains("is-open")) {
    letterSnowFrame = 0;
    letterSnowContext.clearRect(0, 0, letterSnowCanvas.width, letterSnowCanvas.height);
    return;
  }

  const bounds = letterSnowCanvas.getBoundingClientRect();
  letterSnowContext.clearRect(0, 0, bounds.width, bounds.height);
  for (const flake of letterSnowflakes) {
    flake.y += flake.speed;
    flake.x += Math.sin(timestamp * 0.0006 + flake.phase) * flake.drift;
    if (flake.y > bounds.height + flake.radius) {
      flake.y = -flake.radius;
      flake.x = Math.random() * bounds.width;
    }
    if (flake.x < -flake.radius) flake.x = bounds.width + flake.radius;
    if (flake.x > bounds.width + flake.radius) flake.x = -flake.radius;

    letterSnowContext.beginPath();
    letterSnowContext.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2);
    letterSnowContext.fillStyle = `rgba(255, 255, 255, ${flake.opacity})`;
    letterSnowContext.shadowColor = "rgba(99, 177, 180, 0.72)";
    letterSnowContext.shadowBlur = flake.radius * 3;
    letterSnowContext.fill();
  }
  letterSnowContext.shadowBlur = 0;
  letterSnowFrame = requestAnimationFrame(drawLetterSnowfall);
}

function startLetterSnowfall() {
  if (letterSnowFrame || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const initialize = () => {
    const bounds = letterSnowCanvas.getBoundingClientRect();
    if (!bounds.width || !bounds.height) {
      requestAnimationFrame(initialize);
      return;
    }
    resizeLetterSnowfall();
    if (!letterSnowFrame) letterSnowFrame = requestAnimationFrame(drawLetterSnowfall);
  };

  requestAnimationFrame(initialize);
}

function stopLetterSnowfall() {
  if (letterSnowFrame) cancelAnimationFrame(letterSnowFrame);
  letterSnowFrame = 0;
  letterSnowContext.clearRect(0, 0, letterSnowCanvas.width, letterSnowCanvas.height);
}

function clearConfetti() {
  if (confettiFrame) cancelAnimationFrame(confettiFrame);
  confettiFrame = 0;
  confettiParticles.length = 0;
  letterConfettiContext.setTransform(1, 0, 0, 1, 0, 0);
  letterConfettiContext.clearRect(0, 0, letterConfettiCanvas.width, letterConfettiCanvas.height);
}

function drawConfetti(timestamp) {
  if (!page.classList.contains("is-open")) {
    confettiFrame = 0;
    clearConfetti();
    return;
  }

  const sheet = letter.querySelector(".letter-sheet");
  const pixelRatio = window.devicePixelRatio || 1;
  letterConfettiContext.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  letterConfettiContext.clearRect(0, 0, sheet.clientWidth, sheet.clientHeight);
  let activeParticles = 0;

  for (let index = confettiParticles.length - 1; index >= 0; index -= 1) {
    const particle = confettiParticles[index];
    const elapsed = timestamp - confettiStartTime - particle.delay;
    if (elapsed < 0) {
      activeParticles += 1;
      continue;
    }

    if (elapsed >= particle.duration) {
      continue;
    }
    activeParticles += 1;

    const time = elapsed / 1000;
    const drag = Math.exp(-particle.drag * time);
    const travelFactor = (1 - drag) / particle.drag;
    const flutter = Math.sin(time * particle.flutterRate + particle.flutterPhase);
    const secondaryFlutter = Math.sin(time * particle.flutterRate * 0.57 + particle.secondaryPhase);
    const x = particle.velocityX * travelFactor
      + particle.wind * time
      + flutter * particle.sway;
    const y = (particle.velocityY - particle.gravity / particle.drag) * travelFactor
      + particle.gravity / particle.drag * time
      + secondaryFlutter * particle.verticalSway;
    const centerX = particle.startX + x;
    const centerY = particle.startY + y;
    if (centerX < -particle.width || centerX > sheet.clientWidth + particle.width || centerY < -particle.height || centerY > sheet.clientHeight + particle.height) {
      confettiParticles.splice(index, 1);
      continue;
    }

    activeParticles += 1;
    const durationSeconds = particle.duration / 1000;
    const opacity = time < 0.12
      ? time / 0.12 * 0.86
      : time > durationSeconds - 0.4
        ? (durationSeconds - time) / 0.4 * 0.86
        : 0.86;
    const rotation = particle.initialRotation
      + particle.spinRate * time
      + flutter * 10
      + secondaryFlutter * 5;

    letterConfettiContext.save();
    letterConfettiContext.globalAlpha = opacity;
    letterConfettiContext.translate(centerX, centerY);
    letterConfettiContext.rotate(rotation * Math.PI / 180);
    letterConfettiContext.fillStyle = particle.color;
    letterConfettiContext.fillRect(-particle.width / 2, -particle.height / 2, particle.width, particle.height);
    letterConfettiContext.strokeStyle = "rgba(30, 65, 85, 0.2)";
    letterConfettiContext.lineWidth = 0.7;
    letterConfettiContext.strokeRect(-particle.width / 2, -particle.height / 2, particle.width, particle.height);
    letterConfettiContext.restore();
  }

  confettiFrame = activeParticles ? requestAnimationFrame(drawConfetti) : 0;
}

function launchConfetti() {
  clearConfetti();
  const colors = ["#287fae", "#e2a92c", "#419a82", "#d95e5c", "#5798c9", "#e8c452", "#4f9277", "#b95f7d"];
  const sheet = letter.querySelector(".letter-sheet");
  const sheetHeight = sheet.clientHeight || window.innerHeight;
  const pixelRatio = window.devicePixelRatio || 1;
  letterConfettiCanvas.width = Math.round(sheet.clientWidth * pixelRatio);
  letterConfettiCanvas.height = Math.round(sheetHeight * pixelRatio);
  letterConfettiCanvas.style.width = `${sheet.clientWidth}px`;
  letterConfettiCanvas.style.height = `${sheetHeight}px`;
  letterConfettiContext.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  const pieceCount = window.innerWidth < 520 ? 72 : 100;

  for (const side of ["left", "right"]) {
    const direction = side === "left" ? 1 : -1;
    const popper = sheet.querySelector(`.party-popper--${side}`);
    const angle = Number.parseFloat(getComputedStyle(popper).getPropertyValue("--popper-angle")) * Math.PI / 180;
    const openingX = popper.offsetLeft + popper.offsetWidth / 2 + Math.sin(angle) * popper.offsetHeight;
    const openingY = popper.offsetTop + popper.offsetHeight - Math.cos(angle) * popper.offsetHeight;

    for (let index = 0; index < pieceCount; index += 1) {
      const isRibbon = index % 6 === 0;
      const shootsHigh = index % 3 === 0;
      const startY = openingY + (Math.random() - 0.5) * 12;
      const width = isRibbon ? 6 + Math.random() * 2 : 11 + Math.random() * 6;
      const height = isRibbon ? 24 + Math.random() * 10 : 16 + Math.random() * 10;
      const gravity = shootsHigh ? 27 + Math.random() * 5 : 180 + Math.random() * 100;
      const drag = shootsHigh ? 1.6 + Math.random() * 0.2 : 2 + Math.random() * 0.8;
      confettiParticles.push({
        startX: openingX + (Math.random() - 0.5) * 18,
        startY,
        velocityX: shootsHigh
          ? -direction * (80 + Math.random() * 25)
          : direction * (330 + Math.random() * 300),
        velocityY: -(shootsHigh ? 1000 + Math.random() * 100 : 480 + Math.random() * 300),
        gravity,
        drag,
        wind: (Math.random() - 0.5) * 5,
        duration: 16000 + Math.random() * 4000,
        delay: Math.random() * 180,
        sway: 5 + Math.random() * 14,
        verticalSway: 3 + Math.random() * 7,
        flutterRate: 2.2 + Math.random() * 3,
        flutterPhase: Math.random() * Math.PI * 2,
        secondaryPhase: Math.random() * Math.PI * 2,
        initialRotation: Math.random() * Math.PI * 2,
        spinRate: (direction * (1 + Math.random() * 3.5)),
        width,
        height,
        color: colors[index % colors.length],
      });
    }
  }

  confettiStartTime = performance.now();
  confettiFrame = requestAnimationFrame(drawConfetti);
}

resizeTrailCanvas();
resizeSnowfallCanvas();
resizeLetterSnowfall();
startSnowfall();
window.addEventListener("resize", resizeTrailCanvas);
window.addEventListener("resize", resizeSnowfallCanvas);
window.addEventListener("resize", resizeLetterSnowfall);

function openLetter() {
  if (page.classList.contains("is-opening") || page.classList.contains("is-open")) return;

  const flightDuration = 2.6 + Math.random() * 0.45;
  const loopPoints = Array.from({ length: 6 }, () => ({
    x: (Math.random() * 2 - 1) * window.innerWidth * 0.68,
    y: (Math.random() * 2 - 1) * window.innerHeight * 0.55,
  }));
  loopPoints.forEach(({ x, y }, index) => {
    letter.style.setProperty(`--flight-loop-x-${index + 1}`, `${x.toFixed(1)}px`);
    letter.style.setProperty(`--flight-loop-y-${index + 1}`, `${y.toFixed(1)}px`);
  });
  letter.style.setProperty("--flight-duration", `${flightDuration.toFixed(2)}s`);
  envelopeArtwork.style.setProperty("--envelope-exit-delay", `${(flightDuration * 0.52).toFixed(2)}s`);
  letter.hidden = false;
  stopSnowfall();
  page.classList.add("is-opening");
  const envelopeBounds = envelopeArtwork.getBoundingClientRect();
  letter.style.setProperty("--flight-start-x", `${envelopeBounds.left + envelopeBounds.width / 2 - window.innerWidth / 2}px`);
  letter.style.setProperty("--flight-start-y", `${envelopeBounds.top + envelopeBounds.height / 2 - window.innerHeight / 2}px`);
  clearFlightTrail();
  trailFrame = requestAnimationFrame(drawFlightTrail);
}

function closeLetter() {
  if (christmasPage && christmasPage.classList.contains("is-visible")) {
    hideChristmasPage();
  }
  if (anniversaryPage && anniversaryPage.classList.contains("is-visible")) {
    hideAnniversaryPage();
  }
  page.classList.remove("is-opening", "is-open");
  clearFlightTrail();
  clearConfetti();
  stopLetterSnowfall();
  letter.hidden = true;
  envelope.setAttribute("aria-expanded", "false");
  envelope.focus();
  startSnowfall();
}

letter.addEventListener("animationend", (event) => {
  if (event.target !== letter || event.animationName !== "letter-journey") return;

  clearFlightTrail();
  page.classList.remove("is-opening");
  page.classList.add("is-open");
  launchConfetti();
  startLetterSnowfall();
  envelope.setAttribute("aria-expanded", "true");
  closeButton.focus();
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && page.classList.contains("is-open")) closeLetter();
});

const occasionOptions = Array.from(document.querySelectorAll(".occasion-option"));

for (const option of occasionOptions) {
  option.addEventListener("click", () => {
    occasionOptions.forEach((item) => {
      item.classList.remove("is-selected");
      item.setAttribute("aria-pressed", "false");
    });
    option.classList.add("is-selected");
    option.setAttribute("aria-pressed", "true");
  });
}

const anniversaryPage = document.querySelector(".anniversary-page");
const anniversaryButton = document.querySelector(".occasion-option--anniversary");
const anniversaryNext = document.querySelector(".anniversary-next");

function showAnniversaryPage() {
  anniversaryPage.hidden = false;
  page.classList.add("show-anniversary");
  requestAnimationFrame(() => anniversaryPage.classList.add("is-visible"));
  anniversaryNext.focus();
}

function hideAnniversaryPage() {
  anniversaryPage.classList.remove("is-visible");
  page.classList.remove("show-anniversary");
  window.setTimeout(() => {
    anniversaryPage.hidden = true;
  }, 300);
}

anniversaryButton.addEventListener("click", showAnniversaryPage);
anniversaryNext.addEventListener("click", () => {
  window.location.href = "anniversary.html";
});

const anniversaryClose = document.querySelector(".anniversary-page__close");

envelope.addEventListener("click", openLetter);
closeButton.addEventListener("click", closeLetter);
anniversaryClose.addEventListener("click", () => {
  hideAnniversaryPage();
  window.setTimeout(() => anniversaryButton.focus(), 300);
});

const christmasPage = document.querySelector(".christmas-page");
const christmasButton = document.querySelector(".occasion-option--christmas");
const christmasNext = document.querySelector(".christmas-next");
const christmasClose = document.querySelector(".christmas-page__close");

function showChristmasPage() {
  christmasPage.hidden = false;
  page.classList.add("show-christmas");
  requestAnimationFrame(() => christmasPage.classList.add("is-visible"));
  christmasNext.focus();
}

function hideChristmasPage() {
  christmasPage.classList.remove("is-visible");
  page.classList.remove("show-christmas");
  window.setTimeout(() => {
    christmasPage.hidden = true;
  }, 300);
}

christmasButton.addEventListener("click", showChristmasPage);
christmasNext.addEventListener("click", () => christmasNext.blur());
christmasClose.addEventListener("click", () => {
  hideChristmasPage();
  window.setTimeout(() => christmasButton.focus(), 300);
});