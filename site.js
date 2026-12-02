document.documentElement.classList.add("js");

if (document.body.dataset.page === "home") {
  // Route bookmarks from the former single-page site to their new pages.
  const legacyPages = new Map([
    ["#publications", "publications.html?layout=2"],
    ["#papers", "working-papers.html?layout=2"],
    ["#research", "research.html?layout=2#research"],
    ["#profile", "profile.html?layout=2"],
    ["#personal", "personal.html?layout=2"],
  ]);
  const destination = legacyPages.get(window.location.hash);
  if (destination) window.location.replace(destination);
}

const openLinkedPaper = () => {
  const paper = document.getElementById(window.location.hash.slice(1));
  if (paper instanceof HTMLDetailsElement) paper.open = true;
};
openLinkedPaper();
window.addEventListener("hashchange", openLinkedPaper);

const header = document.querySelector(".site-header");
const menuToggle = header.querySelector(".menu-toggle");
const mobileLayout = window.matchMedia("(max-width: 1020px)");
const closeMenu = () => menuToggle.setAttribute("aria-expanded", "false");

menuToggle.addEventListener("click", () => {
  menuToggle.setAttribute("aria-expanded", String(menuToggle.getAttribute("aria-expanded") === "false"));
});
header.querySelector(".site-nav").addEventListener("click", (event) => {
  if (event.target.closest("a")) closeMenu();
});
document.addEventListener("click", (event) => {
  if (!header.contains(event.target)) closeMenu();
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && menuToggle.getAttribute("aria-expanded") === "true") {
    closeMenu();
    menuToggle.focus();
  }
});
mobileLayout.addEventListener("change", closeMenu);

const backToTop = document.querySelector(".back-to-top");
const updateBackToTop = () => {
  const visible = window.scrollY > 500;
  backToTop.classList.toggle("visible", visible);
  backToTop.setAttribute("aria-hidden", String(!visible));
  backToTop.tabIndex = visible ? 0 : -1;
};
window.addEventListener("scroll", updateBackToTop, { passive: true });
updateBackToTop();
backToTop.addEventListener("click", () => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
});

const pronounceName = document.querySelector(".pronounce-name");
const pronounceLabel = pronounceName.querySelector(".pronounce-label");
if (!("speechSynthesis" in window)) {
  pronounceName.disabled = true;
  pronounceName.title = "Audio pronunciation is not supported in this browser";
} else {
  pronounceName.addEventListener("click", () => {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance("Gergely");
    utterance.lang = pronounceName.dataset.lang;
    utterance.rate = 0.82;
    const hungarianVoice = window.speechSynthesis.getVoices().find((voice) =>
      /^hu(?:-|_)/i.test(voice.lang)
    );
    if (hungarianVoice) utterance.voice = hungarianVoice;
    const resetLabel = () => { pronounceLabel.textContent = "Hear name"; };
    utterance.addEventListener("end", resetLabel, { once: true });
    utterance.addEventListener("error", resetLabel, { once: true });
    pronounceLabel.textContent = "Playing";
    window.speechSynthesis.speak(utterance);
  });
}

const workCards = document.querySelectorAll(".work-card");
const cardTurnDuration = 2000;
workCards.forEach((card) => {
  const front = card.querySelector(".work-card-front");
  const back = card.querySelector(".work-card-back");
  const toggles = card.querySelectorAll(".flip-card-toggle");

  let turnTimer;
  const setFlipped = (flipped, moveFocus = false) => {
    window.clearTimeout(turnTimer);
    card.classList.add("is-turning");
    card.classList.toggle("is-flipped", flipped);
    turnTimer = window.setTimeout(
      () => card.classList.remove("is-turning"),
      cardTurnDuration + 30
    );
    card.dataset.flipped = String(flipped);
    front.setAttribute("aria-hidden", String(flipped));
    back.setAttribute("aria-hidden", String(!flipped));
    front.toggleAttribute("inert", flipped);
    back.toggleAttribute("inert", !flipped);
    toggles.forEach((toggle) => toggle.setAttribute("aria-expanded", String(flipped)));

    if (moveFocus) {
      const destination = (flipped ? back : front).querySelector(".flip-card-toggle");
      window.setTimeout(() => destination.focus(), cardTurnDuration + 30);
    }
  };

  card.dataset.flipped = "false";
  front.setAttribute("aria-hidden", "false");
  back.setAttribute("aria-hidden", "true");
  front.removeAttribute("inert");
  back.setAttribute("inert", "");
  card.addEventListener("click", (event) => {
    if (event.target.closest("a")) return;
    const toggle = event.target.closest(".flip-card-toggle");
    const flipped = card.classList.contains("is-flipped");
    setFlipped(!flipped, Boolean(toggle));
  });
});

const copyEmail = document.querySelector(".copy-email");
copyEmail.addEventListener("click", async () => {
  const email = "gergely.hajdu@econ.muni.cz";
  try {
    await navigator.clipboard.writeText(email);
  } catch {
    const area = document.createElement("textarea");
    area.value = email;
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    document.execCommand("copy");
    area.remove();
  }
  const label = copyEmail.lastElementChild;
  label.textContent = "Copied";
  window.setTimeout(() => { label.textContent = "Copy email"; }, 1800);
});

document.addEventListener("click", async (event) => {
  const button = event.target.closest("[data-bib-id]");
  if (!button) return;
  const source = document.getElementById(button.dataset.bibId);
  if (!source) return;
  const citation = source.textContent.replaceAll("&amp;", "&").trim();
  try {
    await navigator.clipboard.writeText(citation);
  } catch {
    const area = document.createElement("textarea");
    area.value = citation;
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    document.execCommand("copy");
    area.remove();
  }
  const label = button.lastElementChild;
  label.textContent = "Copied";
  window.setTimeout(() => { label.textContent = "Copy BibTeX"; }, 1800);
});
