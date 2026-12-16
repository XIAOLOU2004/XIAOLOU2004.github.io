"use strict";

const root = document.documentElement;
const copyButton = document.querySelector("#copy");
const feedback = document.querySelector("#feedback");

document.querySelector("#year").textContent = new Date().getFullYear();

// Keep the address selectable even if the clipboard permission is unavailable.
let feedbackTimer;
copyButton.hidden = !navigator.clipboard?.writeText;
copyButton.addEventListener("click", async () => {
  const link = document.querySelector(".email a");
  try {
    await navigator.clipboard.writeText(link.textContent.trim());
    feedback.textContent = "Email copied";
  } catch {
    const range = document.createRange();
    range.selectNodeContents(link);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    feedback.textContent = "Select Copy to finish";
  }
  clearTimeout(feedbackTimer);
  feedbackTimer = setTimeout(() => { feedback.textContent = ""; }, 2400);
});

// Short pages can show multiple anchors at once. Respect the chosen link.
const links = [...document.querySelectorAll("nav a")];
const sections = links.map(link => document.querySelector(link.hash));
function highlightSection() {
  const atEnd = scrollY + innerHeight >= root.scrollHeight - 2;
  const current = links.findIndex(link => link.hash === location.hash);
  let active = 0;
  if (scrollY > 8) {
    const threshold = document.querySelector(".masthead").offsetHeight + 50;
    active = sections.findLastIndex(section => section.getBoundingClientRect().top <= threshold);
    if (atEnd) {
      const targetVisible = current > 0 && sections[current].getBoundingClientRect().top >= 0;
      active = targetVisible ? current : links.length - 1;
    }
  } else if (atEnd && current > 0) {
    active = current;
  }
  for (const [i, link] of links.entries()) {
    if (i === active) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  }
}
window.addEventListener("scroll", highlightSection, { passive: true });
window.addEventListener("hashchange", highlightSection);
window.addEventListener("resize", highlightSection);
highlightSection();
