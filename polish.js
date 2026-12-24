(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.documentElement.classList.add('polish-ready');

  // A restrained atmosphere: a few twinkling points, tiny hearts and soft sparks.
  const atmosphere = document.createElement('div');
  atmosphere.className = 'polish-atmosphere';
  atmosphere.setAttribute('aria-hidden', 'true');

  const particleCount = reduceMotion ? 8 : 22;
  for (let i = 0; i < particleCount; i += 1) {
    const particle = document.createElement('i');
    const kind = i % 7;
    particle.className = kind === 0 ? 'polish-heart' : kind === 1 ? 'polish-spark' : 'polish-dot';
    particle.textContent = kind === 0 ? '♡' : kind === 1 ? '✦' : '';
    particle.style.setProperty('--p-x', `${4 + ((i * 37) % 92)}%`);
    particle.style.setProperty('--p-y', `${8 + ((i * 29) % 84)}%`);
    particle.style.setProperty('--p-delay', `${-((i * 0.83) % 8).toFixed(2)}s`);
    particle.style.setProperty('--p-duration', `${7 + (i % 7)}s`);
    atmosphere.append(particle);
  }
  document.body.append(atmosphere);

  // Gentle, purposeful corner doodles on selected scrapbook sections.
  document.querySelectorAll('.scrap-section').forEach((section, index) => {
    const doodle = document.createElement('span');
    doodle.className = 'polish-corner-doodle';
    doodle.setAttribute('aria-hidden', 'true');
    doodle.textContent = index % 3 === 0 ? '♡' : index % 3 === 1 ? '✿' : '✦';
    section.append(doodle);
  });

  // Handwritten date stamps and tiny paper details are only added to real cards.
  document.querySelectorAll('.photo-note, .story-card, .memory-view__photo').forEach((card, index) => {
    if (!card.querySelector(':scope > .polish-paperclip')) {
      const clip = document.createElement('span');
      clip.className = 'polish-paperclip';
      clip.setAttribute('aria-hidden', 'true');
      clip.textContent = '⌑';
      card.append(clip);
    }

    if (card.classList.contains('photo-note')) {
      const stamp = document.createElement('span');
      stamp.className = 'polish-date-stamp';
      stamp.textContent = ['A LITTLE MEMORY', 'WITH LOVE', 'KEEP THIS'][index % 3];
      card.append(stamp);
    }
  });

  // Scroll reveal, without changing layout or hiding content when observers are unavailable.
  const revealTargets = document.querySelectorAll([
    '.hero__inner', '.anniversary-page-link', '.story-card', '.story-entry',
    '.reason-card', '.scrap-section', '.section-heading', '.photo-note',
    '.open-envelope', '.music-console', '.quiz-card', '.bucket-board',
    '.bucket-item', '.future-card', '.jar-interaction', '.unfolded-letter',
    '.countdown-panel', '.final-message', '.memory-note'
  ].join(','));

  if (reduceMotion || !('IntersectionObserver' in window)) {
    revealTargets.forEach((target) => target.classList.add('is-revealed'));
  } else {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-revealed');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -5% 0px' });

    revealTargets.forEach((target, index) => {
      target.style.setProperty('--reveal-delay', `${Math.min((index % 4) * 70, 210)}ms`);
      observer.observe(target);
    });
  }

  // Add a soft reveal transition to dialogs and letter-like panels.
  const polishedPanels = document.querySelectorAll([
    '.memory-view', '.reason-modal', '.gallery-lightbox', '.letter-modal',
    '.unfolded-letter', '.final-message'
  ].join(','));
  polishedPanels.forEach((panel) => panel.classList.add('polish-panel'));

  // Animate content changes rather than only initial page appearance.
  const changingCopy = document.querySelectorAll('#quizQuestion, #reasonBody, #letterModalBody, #memoryText, #letterChapterText');
  changingCopy.forEach((node) => {
    if (!node) return;
    const observer = new MutationObserver(() => {
      node.classList.remove('polish-copy-change');
      void node.offsetWidth;
      node.classList.add('polish-copy-change');
    });
    observer.observe(node, { childList: true, characterData: true, subtree: true });
  });
})();
