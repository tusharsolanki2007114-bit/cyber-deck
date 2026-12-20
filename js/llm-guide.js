(() => {
  const progress = document.querySelector("[data-guide-reading-progress]");
  const progressFill = document.querySelector("[data-guide-progress-fill]");
  const links = Array.from(document.querySelectorAll(".packet-toc-links a[href^='#']"));
  const sections = links
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter((section) => section instanceof HTMLElement);

  if (!progress || !progressFill || sections.length === 0) return;

  let updatePending = false;

  function updateGuidePosition() {
    updatePending = false;

    const scrollableDistance = document.documentElement.scrollHeight - window.innerHeight;
    const percentage = scrollableDistance > 0
      ? Math.min(100, Math.round((window.scrollY / scrollableDistance) * 100))
      : 100;

    progress.setAttribute("aria-valuenow", String(percentage));
    progressFill.style.width = `${percentage}%`;

    const activeLine = Math.min(180, window.innerHeight * 0.28);
    let activeSection = sections[0];

    for (const section of sections) {
      if (section.getBoundingClientRect().top > activeLine) break;
      activeSection = section;
    }

    if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2) {
      activeSection = sections[sections.length - 1];
    }

    for (const link of links) {
      if (link.hash === `#${activeSection.id}`) {
        link.setAttribute("aria-current", "location");
      } else {
        link.removeAttribute("aria-current");
      }
    }
  }

  function scheduleUpdate() {
    if (updatePending) return;
    updatePending = true;
    window.requestAnimationFrame(updateGuidePosition);
  }

  window.addEventListener("scroll", scheduleUpdate, { passive: true });
  window.addEventListener("resize", scheduleUpdate);
  window.addEventListener("hashchange", scheduleUpdate);
  updateGuidePosition();
})();
