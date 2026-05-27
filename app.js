const root = document.documentElement;
const topbar = document.querySelector(".topbar");
const searchInput = document.querySelector("#guideSearch");
const searchResults = document.querySelector("#searchResults");
const sections = [...document.querySelectorAll(".guide-section")];
const sidebar = document.querySelector("#guideNav");
const navToggle = document.querySelector("#navToggle");
const navList = document.querySelector("#guideNavList");
const navSortButtons = [...document.querySelectorAll("[data-nav-sort]")];
let navLinks = [...document.querySelectorAll(".sidebar a")];
const toTop = document.querySelector(".to-top");
const expandAll = document.querySelector("#expandAll");
const themeToggle = document.querySelector("#themeToggle");
const printButton = document.querySelector("#printButton");
const workflowButtons = [...document.querySelectorAll("[data-hotspot]")];
const workflowStepNumber = document.querySelector("#workflowStepNumber");
const workflowStepTitle = document.querySelector("#workflowStepTitle");
const workflowStepText = document.querySelector("#workflowStepText");
const roleButtons = [...document.querySelectorAll("[data-role-tab]")];
const rolePanelEyebrow = document.querySelector("#rolePanelEyebrow");
const rolePanelTitle = document.querySelector("#rolePanelTitle");
const rolePanelText = document.querySelector("#rolePanelText");
const rolePanelList = document.querySelector("#rolePanelList");
const imageHotspotButtons = [...document.querySelectorAll("[data-image-hotspot]")];
const hotspotEyebrow = document.querySelector("#hotspotEyebrow");
const hotspotTitle = document.querySelector("#hotspotTitle");
const hotspotText = document.querySelector("#hotspotText");
const mediaButtons = [...document.querySelectorAll("[data-media-tab]")];
const mediaPanels = [...document.querySelectorAll("[data-media-panel]")];
const statusChoiceButtons = [...document.querySelectorAll("[data-status-choice]")];
const statusDetailEyebrow = document.querySelector("#statusDetailEyebrow");
const statusDetailTitle = document.querySelector("#statusDetailTitle");
const statusDetailText = document.querySelector("#statusDetailText");
const reportTabButtons = [...document.querySelectorAll("[data-report-tab]")];
const reportPanelEyebrow = document.querySelector("#reportPanelEyebrow");
const reportPanelTitle = document.querySelector("#reportPanelTitle");
const reportPanelText = document.querySelector("#reportPanelText");
const reportPanelList = document.querySelector("#reportPanelList");
const imageLightbox = document.querySelector("#imageLightbox");
const lightboxImage = document.querySelector("#lightboxImage");
const lightboxCaption = document.querySelector("#lightboxCaption");
const lightboxClose = document.querySelector(".lightbox-close");
const tileDetailModal = document.querySelector("#tileDetailModal");
const tileDetailClose = document.querySelector("#tileDetailClose");
const tileDetailSection = document.querySelector("#tileDetailSection");
const tileDetailTitle = document.querySelector("#tileDetailTitle");
const tileDetailBody = document.querySelector("#tileDetailBody");
const tileDetailList = document.querySelector("#tileDetailList");
let modalReturnFocus = null;

const savedTheme = localStorage.getItem("guide-theme");
if (savedTheme) {
  root.dataset.theme = savedTheme;
}

if (["#customize", "#sources"].includes(location.hash)) {
  history.replaceState(null, "", "#overview");
}

function setTopbarOffset() {
  const height = Math.ceil(topbar?.getBoundingClientRect().height || 67);
  document.body.style.setProperty("--topbar-offset", `${height}px`);
}

setTopbarOffset();

if ("ResizeObserver" in window && topbar) {
  new ResizeObserver(setTopbarOffset).observe(topbar);
}

window.addEventListener("resize", setTopbarOffset);

function setNavCollapsed(isCollapsed, persist = true) {
  document.body.classList.toggle("nav-collapsed", isCollapsed);
  navToggle.setAttribute("aria-expanded", String(!isCollapsed));
  navToggle.setAttribute("aria-label", isCollapsed ? "Show navigation" : "Hide navigation");
  sidebar.setAttribute("aria-hidden", String(isCollapsed));
  if ("inert" in sidebar) {
    sidebar.inert = isCollapsed;
  }
  if (persist) {
    localStorage.setItem("guide-nav-collapsed", isCollapsed ? "true" : "false");
  }
}

setNavCollapsed(localStorage.getItem("guide-nav-collapsed") === "true", false);

const navEntries = navLinks.map((link, index) => ({
  href: link.getAttribute("href"),
  index,
  section: link.dataset.section,
  title: link.dataset.title || link.textContent.trim()
}));

function setActiveNav(hash) {
  navLinks.forEach((item) => item.classList.toggle("active", item.getAttribute("href") === hash));
}

function getSectionFromHash(hash) {
  if (!hash || !hash.startsWith("#")) return null;
  return document.getElementById(decodeURIComponent(hash.slice(1)));
}

function scrollToSection(hash, updateHash = true) {
  const target = getSectionFromHash(hash);
  if (!target) return false;
  setTopbarOffset();
  const topbarHeight = Math.ceil(topbar?.getBoundingClientRect().height || 0);
  const targetTop = target.getBoundingClientRect().top + window.scrollY - topbarHeight - 22;
  window.scrollTo({ top: Math.max(0, targetTop), behavior: "smooth" });
  if (updateHash && location.hash !== hash) {
    history.pushState(null, "", hash);
  }
  return true;
}

function closestElement(target, selector) {
  return target instanceof Element ? target.closest(selector) : target?.parentElement?.closest(selector);
}

function makeNavLink(entry) {
  const link = document.createElement("a");
  link.href = entry.href;
  link.dataset.section = entry.section;
  link.dataset.title = entry.title;
  link.title = entry.title;
  link.textContent = entry.title;
  return link;
}

function renderNavigation(sortMode = "section") {
  const activeHref = document.querySelector(".sidebar a.active")?.getAttribute("href") || location.hash || "#overview";
  navList.replaceChildren();
  const groups = sortMode === "title"
    ? [["Title A-Z", [...navEntries].sort((a, b) => a.title.localeCompare(b.title))]]
    : [...new Set(navEntries.map((entry) => entry.section))].map((section) => [
        section,
        navEntries.filter((entry) => entry.section === section).sort((a, b) => a.index - b.index)
      ]);

  groups.forEach(([groupTitle, entries]) => {
    const group = document.createElement("div");
    group.className = "nav-group";
    group.dataset.navGroup = groupTitle;
    const heading = document.createElement("h2");
    heading.textContent = groupTitle;
    group.append(heading);
    entries.forEach((entry) => group.append(makeNavLink(entry)));
    navList.append(group);
  });

  navLinks = [...document.querySelectorAll(".sidebar a")];
  navLinks.forEach((link) => {
    link.classList.toggle("active", link.getAttribute("href") === activeHref);
    link.addEventListener("click", (event) => {
      event.preventDefault();
      const currentNavScroll = sidebar.scrollTop;
      const href = link.getAttribute("href");
      setActiveNav(href);
      scrollToSection(href);
      requestAnimationFrame(() => {
        sidebar.scrollTop = currentNavScroll;
      });
      window.setTimeout(() => {
        sidebar.scrollTop = currentNavScroll;
      }, 80);
    });
  });
}

navSortButtons.forEach((button) => {
  button.addEventListener("click", () => {
    navSortButtons.forEach((item) => item.classList.toggle("active", item === button));
    renderNavigation(button.dataset.navSort);
  });
});

renderNavigation(localStorage.getItem("guide-nav-sort") || "section");
navSortButtons.forEach((button) => {
  button.classList.toggle("active", button.dataset.navSort === (localStorage.getItem("guide-nav-sort") || "section"));
  button.addEventListener("click", () => {
    localStorage.setItem("guide-nav-sort", button.dataset.navSort);
  });
});

window.addEventListener("load", () => {
  setTopbarOffset();
  if (getSectionFromHash(location.hash)) {
    window.setTimeout(() => {
      setActiveNav(location.hash);
      scrollToSection(location.hash, false);
    }, 80);
  }
});

window.addEventListener("popstate", () => {
  if (getSectionFromHash(location.hash)) {
    setActiveNav(location.hash);
    scrollToSection(location.hash, false);
  }
});

window.addEventListener("hashchange", () => {
  if (getSectionFromHash(location.hash)) {
    setActiveNav(location.hash);
    scrollToSection(location.hash, false);
  }
});

const checkboxKey = "entrata-guide-checks";
const savedChecks = JSON.parse(localStorage.getItem(checkboxKey) || "{}");
document.querySelectorAll(".checklist input[type='checkbox']").forEach((box, index) => {
  const key = `check-${index}`;
  box.checked = Boolean(savedChecks[key]);
  box.addEventListener("change", () => {
    savedChecks[key] = box.checked;
    localStorage.setItem(checkboxKey, JSON.stringify(savedChecks));
  });
});

function normalize(value) {
  return value.toLowerCase().replace(/\s+/g, " ").trim();
}

function clearMarks(section) {
  section.querySelectorAll("mark[data-search-mark]").forEach((mark) => {
    mark.replaceWith(document.createTextNode(mark.textContent));
  });
}

function markMatches(section, query) {
  if (!query) return;
  const walker = document.createTreeWalker(section, NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      const parent = node.parentElement;
      if (!parent || ["SCRIPT", "STYLE", "MARK"].includes(parent.tagName)) {
        return NodeFilter.FILTER_REJECT;
      }
      return normalize(node.textContent).includes(query)
        ? NodeFilter.FILTER_ACCEPT
        : NodeFilter.FILTER_REJECT;
    }
  });
  const matches = [];
  while (walker.nextNode()) matches.push(walker.currentNode);
  matches.slice(0, 10).forEach((node) => {
    const text = node.textContent;
    const index = text.toLowerCase().indexOf(query);
    if (index < 0) return;
    const range = document.createRange();
    range.setStart(node, index);
    range.setEnd(node, index + query.length);
    const mark = document.createElement("mark");
    mark.dataset.searchMark = "true";
    range.surroundContents(mark);
  });
}

const searchIndex = sections.map((section) => {
  const title = section.querySelector("h1, h2")?.textContent.trim() || section.id;
  const label = section.querySelector(".section-label")?.textContent.trim() || "Guide section";
  const text = section.textContent.replace(/\s+/g, " ").trim();
  return {
    id: section.id,
    hash: `#${section.id}`,
    label,
    section,
    text,
    title,
    normalizedLabel: normalize(label),
    normalizedText: normalize(text),
    normalizedTitle: normalize(title)
  };
});

const searchTerms = [...new Set(searchIndex.flatMap((entry) =>
  `${entry.title} ${entry.label} ${entry.text}`
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((term) => term.length > 3)
))].sort();

function getSearchScore(entry, query) {
  const words = query.split(" ").filter(Boolean);
  if (!words.length) return 0;
  const wholeQueryScore =
    (entry.normalizedTitle.includes(query) ? 90 : 0) +
    (entry.normalizedLabel.includes(query) ? 45 : 0) +
    (entry.normalizedText.includes(query) ? 20 : 0);
  const wordScore = words.reduce((score, word) => {
    if (entry.normalizedTitle.includes(word)) return score + 30;
    if (entry.normalizedLabel.includes(word)) return score + 16;
    if (entry.normalizedText.includes(word)) return score + 7;
    return score;
  }, 0);
  return words.every((word) => entry.normalizedText.includes(word))
    ? wholeQueryScore + wordScore
    : wholeQueryScore;
}

function makeSnippet(text, query) {
  const cleanText = text.replace(/\s+/g, " ").trim();
  const index = cleanText.toLowerCase().indexOf(query.toLowerCase());
  if (index < 0) {
    return cleanText.length > 150 ? `${cleanText.slice(0, 150)}...` : cleanText;
  }
  const start = Math.max(0, index - 58);
  const end = Math.min(cleanText.length, index + query.length + 92);
  return `${start > 0 ? "..." : ""}${cleanText.slice(start, end)}${end < cleanText.length ? "..." : ""}`;
}

function getEditDistance(first, second) {
  const previous = Array.from({ length: second.length + 1 }, (_, index) => index);
  const current = Array(second.length + 1).fill(0);
  for (let i = 1; i <= first.length; i += 1) {
    current[0] = i;
    for (let j = 1; j <= second.length; j += 1) {
      current[j] = first[i - 1] === second[j - 1]
        ? previous[j - 1]
        : Math.min(previous[j - 1], previous[j], current[j - 1]) + 1;
    }
    previous.splice(0, previous.length, ...current);
  }
  return previous[second.length];
}

function getSuggestions(query) {
  const queryWords = query.split(" ").filter(Boolean);
  const termToCheck = queryWords.at(-1) || query;
  if (termToCheck.length < 3) return [];
  return searchTerms
    .map((term) => {
      const distance = Math.abs(term.length - termToCheck.length) > 4 ? 9 : getEditDistance(termToCheck, term);
      const startsWith = term.startsWith(termToCheck) || termToCheck.startsWith(term);
      const includes = term.includes(termToCheck) || termToCheck.includes(term);
      return {
        term,
        score: (startsWith ? 0 : includes ? 1 : distance) + Math.abs(term.length - termToCheck.length) / 10
      };
    })
    .filter((item) => item.score <= 2.6)
    .sort((a, b) => a.score - b.score || a.term.localeCompare(b.term))
    .slice(0, 6)
    .map((item) => item.term);
}

function showSearchPanel() {
  searchResults.hidden = false;
  searchInput.setAttribute("aria-expanded", "true");
}

function hideSearchPanel() {
  searchResults.hidden = true;
  searchInput.setAttribute("aria-expanded", "false");
}

function openSearchTarget(hash) {
  if (!scrollToSection(hash)) return;
  setActiveNav(hash);
  hideSearchPanel();
}

function runSearch() {
  const query = normalize(searchInput.value);
  sections.forEach((section) => {
    section.hidden = false;
    clearMarks(section);
  });

  document.body.classList.toggle("searching", Boolean(query));

  if (!query) {
    hideSearchPanel();
    searchResults.replaceChildren();
    return;
  }

  const results = searchIndex
    .map((entry) => ({ ...entry, score: getSearchScore(entry, query) }))
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score || a.title.localeCompare(b.title))
    .slice(0, 8);

  searchResults.replaceChildren();

  if (results.length) {
    const summary = document.createElement("p");
    summary.className = "search-summary";
    summary.textContent = `${results.length} result${results.length === 1 ? "" : "s"} for "${searchInput.value.trim()}"`;
    const list = document.createElement("ul");
    list.className = "search-result-list";
    results.forEach((entry) => {
      markMatches(entry.section, query);
      const item = document.createElement("li");
      const button = document.createElement("button");
      button.type = "button";
      button.className = "search-result";
      button.dataset.searchTarget = entry.hash;
      const label = document.createElement("span");
      label.textContent = entry.label;
      const title = document.createElement("strong");
      title.textContent = entry.title;
      const snippet = document.createElement("p");
      snippet.textContent = makeSnippet(entry.text, query);
      button.append(label, title, snippet);
      item.append(button);
      list.append(item);
    });
    searchResults.append(summary, list);
    showSearchPanel();
    return;
  }

  const empty = document.createElement("div");
  empty.className = "search-no-results";
  const suggestions = getSuggestions(query);
  const emptyMessage = document.createElement("p");
  emptyMessage.textContent = `No exact results for "${searchInput.value.trim()}". Check spelling or try a related term.`;
  empty.append(emptyMessage);
  if (suggestions.length) {
    const suggestionWrap = document.createElement("div");
    suggestionWrap.className = "search-suggestions";
    suggestions.forEach((suggestion) => {
      const button = document.createElement("button");
      button.type = "button";
      button.dataset.suggestion = suggestion;
      button.textContent = suggestion;
      suggestionWrap.append(button);
    });
    empty.append(suggestionWrap);
  }
  searchResults.append(empty);
  showSearchPanel();
}

searchInput.addEventListener("input", runSearch);
searchInput.addEventListener("focus", () => {
  if (normalize(searchInput.value)) runSearch();
});
searchInput.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    hideSearchPanel();
    return;
  }
  if (event.key === "Enter") {
    const firstResult = searchResults.querySelector("[data-search-target]");
    if (firstResult) {
      event.preventDefault();
      openSearchTarget(firstResult.dataset.searchTarget);
    }
  }
});

searchResults.addEventListener("click", (event) => {
  event.stopPropagation();
  const suggestion = closestElement(event.target, "[data-suggestion]");
  if (suggestion) {
    event.preventDefault();
    searchInput.value = suggestion.dataset.suggestion;
    runSearch();
    searchInput.focus();
    return;
  }
  const result = closestElement(event.target, "[data-search-target]");
  if (result) {
    event.preventDefault();
    openSearchTarget(result.dataset.searchTarget);
  }
});

document.addEventListener("click", (event) => {
  if (!closestElement(event.target, ".search-shell")) {
    hideSearchPanel();
  }
});

navToggle.addEventListener("click", () => {
  setNavCollapsed(!document.body.classList.contains("nav-collapsed"));
});

function setText(element, value) {
  if (element) element.textContent = value;
}

function renderBulletList(element, items = []) {
  if (!element) return;
  element.replaceChildren(...items.map((item) => {
    const li = document.createElement("li");
    li.textContent = item;
    return li;
  }));
}

function syncModalState() {
  const hasOpenModal = Boolean((imageLightbox && !imageLightbox.hidden) || (tileDetailModal && !tileDetailModal.hidden));
  document.body.classList.toggle("modal-open", hasOpenModal);
}

function getImageCaption(image) {
  const figure = image.closest("figure");
  const card = image.closest(".screenshot-card, .video-card");
  return figure?.querySelector("figcaption")?.textContent.trim()
    || card?.querySelector("h4, h3, strong")?.textContent.trim()
    || image.alt
    || "Guide image";
}

function openLightbox(image) {
  if (!imageLightbox || !lightboxImage) return;
  modalReturnFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  lightboxImage.src = image.currentSrc || image.src;
  lightboxImage.alt = image.alt || "";
  setText(lightboxCaption, getImageCaption(image));
  imageLightbox.hidden = false;
  syncModalState();
  lightboxClose?.focus({ preventScroll: true });
}

function closeLightbox() {
  if (!imageLightbox || imageLightbox.hidden) return;
  imageLightbox.hidden = true;
  lightboxImage?.removeAttribute("src");
  syncModalState();
  modalReturnFocus?.focus?.({ preventScroll: true });
}

function getTileTitle(tile) {
  return tile.querySelector("h3, h4, strong")?.textContent.trim()
    || tile.getAttribute("aria-label")
    || "Guide detail";
}

function getTileBody(tile) {
  const paragraphs = [...tile.querySelectorAll("p")]
    .map((item) => item.textContent.replace(/\s+/g, " ").trim())
    .filter(Boolean);
  if (paragraphs.length) {
    return paragraphs.slice(0, 2).join(" ");
  }

  const listItems = [...tile.querySelectorAll("li")]
    .map((item) => item.textContent.replace(/\s+/g, " ").trim())
    .filter(Boolean);
  if (listItems.length) {
    return "Use this tile as a working checklist. Items that are incomplete, aging, missing an owner, or outside normal policy should be corrected before the workflow advances.";
  }

  return tile.textContent.replace(/\s+/g, " ").trim() || "Review this item in the context of the current section and confirm the next owner before moving on.";
}

function getTileGuidance(title, sectionTitle, tile) {
  const words = normalize(`${title} ${sectionTitle} ${tile.className} ${tile.dataset.status || ""}`);
  const generic = [
    "Confirm the correct person, property, unit, date, amount, status, and owner before saving.",
    "Look for missing notes, duplicate records, aging tasks, and handoffs that have no clear next step.",
    "Escalate exceptions through the approved manager, admin, or support path instead of guessing."
  ];

  if (words.includes("elise") || words.includes("ai") || words.includes("guest card") || words.includes("tour")) {
    return [
      "Check whether the prospect already exists before accepting or creating another guest card.",
      "Verify source, contact consent, unit preference, budget, move-in timing, tour type, and appointment owner.",
      "Read AI conversation notes for special requests, accessibility needs, pets, roommates, parking, or guarantor questions.",
      "If the appointment was scheduled automatically, confirm it matches property availability and staffing capacity."
    ];
  }

  if (words.includes("lead") || words.includes("leasing") || words.includes("quote") || words.includes("prospect")) {
    return [
      "Search by name, phone, email, and property before creating or updating a prospect record.",
      "Keep the next action current so reports show whether follow-up, tour, quote, application, or close-out is next.",
      "Document decision criteria such as budget, timing, floor plan, pets, roommates, parking, and concessions."
    ];
  }

  if (words.includes("application") || words.includes("screening") || words.includes("applicant")) {
    return [
      "Confirm all applicants, guarantors, fees, documents, and screening statuses before advancing.",
      "Use approved policy language for conditional approvals, denials, and adverse action steps.",
      "Do not generate lease documents until terms, unit, dates, deposits, concessions, and approval authority are clear."
    ];
  }

  if (words.includes("lease") || words.includes("document") || words.includes("signature") || words.includes("e-sign")) {
    return [
      "Match the document package to approved lease terms, addenda, residents, guarantors, and property rules.",
      "Confirm who must sign and whether each signer should receive the document through the resident portal or e-sign workflow.",
      "If a document is replaced, cancelled, or resent, leave enough context for the audit trail."
    ];
  }

  if (words.includes("ledger") || words.includes("balance") || words.includes("payment") || words.includes("financial") || words.includes("charge") || words.includes("deposit") || words.includes("collections")) {
    return [
      "Review open items, full ledger, deposits, unapplied credits, reversals, concessions, and pending payments together.",
      "Match unusual entries to documents, approvals, resident communications, and policy authority.",
      "Use approved collections timing and language before escalating balances or notices."
    ];
  }

  if (words.includes("work order") || words.includes("maintenance") || words.includes("service request") || words.includes("facilities")) {
    return [
      "Confirm location, problem category, priority, permission to enter, access notes, photos, and safety concerns.",
      "Keep assignment, due date, resident visibility, notes, parts, vendor details, and status aligned.",
      "Close only when the issue is resolved and the completion note explains what was done."
    ];
  }

  if (words.includes("assign") || words.includes("vendor")) {
    return [
      "Choose the employee, team, or vendor that owns the next action and add a realistic due or scheduled date.",
      "Document resident access needs, vendor arrival windows, parts dependencies, and follow-up owner.",
      "Review unassigned and overdue queues daily so work does not stall."
    ];
  }

  if (words.includes("status") || words.includes("open") || words.includes("awaiting") || words.includes("hold") || words.includes("cancel") || words.includes("complete") || words.includes("new")) {
    return [
      "Choose the status that reflects the actual blocker or outcome, not just the last person who touched the record.",
      "Waiting statuses need a reason, owner, and expected follow-up date.",
      "Cancelled, duplicate, on-hold, and completed records should include a clear closing note."
    ];
  }

  if (words.includes("make-ready") || words.includes("make ready")) {
    return [
      "Connect inspection findings, repairs, cleaning, assignments, blockers, and the next move-in deadline.",
      "Review open tasks by due date and owner before marking the unit ready.",
      "Keep notes specific enough that a manager can see why a unit is delayed or complete."
    ];
  }

  if (words.includes("inspection")) {
    return [
      "Confirm inspection type, unit, due date, assigned owner, and required checklist before starting.",
      "Attach photos and notes for exceptions, damage, safety items, and resident-responsible issues.",
      "Submit or sync the inspection before relying on reports or make-ready follow-up."
    ];
  }

  if (words.includes("offline") || words.includes("sync")) {
    return [
      "Use offline mode only when the workflow supports it and the user understands what is stored locally.",
      "Sync as soon as connectivity returns, then confirm photos, notes, and statuses reached Entrata.",
      "Avoid duplicate updates while a device still has pending offline work."
    ];
  }

  if (words.includes("report") || words.includes("analytics") || words.includes("audit")) {
    return [
      "Check date range, property scope, status definitions, permissions, and report filters before sharing results.",
      "Use reports to find exceptions, then open the source record before taking action.",
      "Save or schedule reports only when the audience, cadence, and definitions are understood."
    ];
  }

  if (words.includes("privacy") || words.includes("fairness") || words.includes("accuracy") || words.includes("governance")) {
    return [
      "Use approved fields for sensitive information and avoid unnecessary private details in general notes.",
      "Apply leasing, screening, collections, and service policies consistently across residents and applicants.",
      "Leave a record that explains the action, the authority, and the next step."
    ];
  }

  if (words.includes("manager") || words.includes("approval")) {
    return [
      "Review the supporting record before approving, denying, assigning, or escalating.",
      "Look for aging tasks, missing evidence, policy exceptions, and handoffs without an owner.",
      "Document the reason for the decision so the team can understand what changed."
    ];
  }

  return generic;
}

function openTileDetail(tile) {
  if (!tileDetailModal) return;
  const section = tile.closest(".guide-section");
  const sectionTitle = section?.querySelector("h2")?.textContent.trim() || "Guide detail";
  const title = getTileTitle(tile);

  modalReturnFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  setText(tileDetailSection, sectionTitle);
  setText(tileDetailTitle, title);
  setText(tileDetailBody, getTileBody(tile));
  renderBulletList(tileDetailList, getTileGuidance(title, sectionTitle, tile));
  tileDetailModal.hidden = false;
  syncModalState();
  tileDetailClose?.focus({ preventScroll: true });
}

function closeTileDetail() {
  if (!tileDetailModal || tileDetailModal.hidden) return;
  tileDetailModal.hidden = true;
  syncModalState();
  modalReturnFocus?.focus?.({ preventScroll: true });
}

function setupImageLightbox() {
  const images = [...document.querySelectorAll("main img")];
  images.forEach((image) => {
    image.classList.add("clickable-media");
    image.tabIndex = 0;
    image.setAttribute("role", "button");
    image.setAttribute("aria-label", `Zoom image: ${getImageCaption(image)}`);
    image.addEventListener("click", (event) => {
      event.stopPropagation();
      openLightbox(image);
    });
    image.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        openLightbox(image);
      }
    });
  });
}

function setupClickableTiles() {
  const tileSelectors = [
    ".quick-grid > article",
    ".callout",
    ".decision-grid > article",
    ".approval-panel > article",
    ".approval-actions > article",
    ".expense-grid > article",
    ".principles > article",
    ".glossary > article",
    ".status-grid > article",
    ".match-grid > article",
    ".match-infographic > article",
    ".report-capabilities > article",
    ".report-grid > article",
    ".supplier-process > article",
    ".automation-flow > article",
    ".screenshot-card",
    ".video-card"
  ];
  const excludedSelectors = ".workflow-detail, .role-panel, .image-hotspot-detail, .status-detail, .report-tab-panel";
  const tiles = [...document.querySelectorAll(tileSelectors.join(","))]
    .filter((tile) => !tile.matches(excludedSelectors) && !tile.closest(excludedSelectors));

  tiles.forEach((tile) => {
    tile.classList.add("click-tile");
    tile.tabIndex = 0;
    tile.setAttribute("role", "button");
    tile.setAttribute("aria-label", `Open details: ${getTileTitle(tile)}`);
    tile.addEventListener("click", (event) => {
      if (closestElement(event.target, "a, button, input, select, textarea, label, summary, video, .clickable-media")) return;
      openTileDetail(tile);
    });
    tile.addEventListener("keydown", (event) => {
      if ((event.key === "Enter" || event.key === " ") && event.target === tile) {
        event.preventDefault();
        openTileDetail(tile);
      }
    });
  });
}

setupImageLightbox();
setupClickableTiles();

imageLightbox?.addEventListener("click", (event) => {
  if (!closestElement(event.target, "#lightboxImage, .lightbox-close")) {
    closeLightbox();
  }
});

lightboxClose?.addEventListener("click", closeLightbox);

tileDetailModal?.addEventListener("click", (event) => {
  if (event.target === tileDetailModal) closeTileDetail();
});

tileDetailClose?.addEventListener("click", closeTileDetail);

document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  if (imageLightbox && !imageLightbox.hidden) {
    closeLightbox();
    return;
  }
  if (tileDetailModal && !tileDetailModal.hidden) {
    closeTileDetail();
  }
});

const workflowDetails = {
  lead: {
    number: "Step 1",
    title: "Capture the lead",
    text: "Record the prospect, source, preferred unit type, budget, move-in timing, communication preference, and next action. Clean lead data keeps follow-up queues and conversion reports useful."
  },
  tour: {
    number: "Step 2",
    title: "Tour and quote",
    text: "Schedule the tour, document preferences, quote the right unit and specials, and log meaningful notes. The quote should match current availability, pricing, lease term, and property policy."
  },
  apply: {
    number: "Step 3",
    title: "Application and screening",
    text: "Confirm applicant identity, application completion, required fees, screening results, conditional approvals, guarantors, and missing documents before moving to lease creation."
  },
  lease: {
    number: "Step 4",
    title: "Lease and signatures",
    text: "Generate the lease package from approved terms, review concessions and addenda, send signing invitations, track signatures, and countersign according to your company rules."
  },
  movein: {
    number: "Step 5",
    title: "Move-in and ledger setup",
    text: "Complete the move-in checklist, verify deposits and charges, confirm insurance or utilities, activate resident portal access, and make sure the resident ledger starts clean."
  },
  service: {
    number: "Step 6",
    title: "Service the resident",
    text: "Use ResidentPortal, messages, work orders, inspections, and ledger activity to support the resident after move-in. Notes and statuses should clearly show what happened and what happens next."
  },
  report: {
    number: "Step 7",
    title: "Report and renew",
    text: "Use dashboard metrics, reports, renewal queues, collections views, and audit trails to manage performance, resolve exceptions, and prepare the next resident lifecycle action."
  }
};

workflowButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const detail = workflowDetails[button.dataset.hotspot];
    workflowButtons.forEach((item) => item.classList.toggle("active", item === button));
    workflowStepNumber.textContent = detail.number;
    workflowStepTitle.textContent = detail.title;
    workflowStepText.textContent = detail.text;
  });
});

const roleDetails = {
  leasing: {
    eyebrow: "Leasing",
    title: "Keep the prospect pipeline clean",
    text: "Leasing users protect the top of the lifecycle. The goal is to turn every inquiry into a complete, searchable, reportable record with a clear next step.",
    items: [
      "Search before creating a new guest card or applicant.",
      "Keep source, preferences, quote, tour, and follow-up dates current.",
      "Move to application only when the prospect understands pricing, terms, fees, and availability."
    ]
  },
  resident: {
    eyebrow: "Resident Services",
    title: "Read the full account before responding",
    text: "Resident-facing work depends on context. Before answering, review lease status, ledger activity, open documents, messages, work orders, and any manager notes.",
    items: [
      "Confirm the person, property, unit, and lease status.",
      "Check balances, pending payments, open requests, and prior communications.",
      "Document the outcome in neutral language and assign a next owner when needed."
    ]
  },
  maintenance: {
    eyebrow: "Maintenance",
    title: "Keep service records actionable",
    text: "Maintenance users make work visible to residents, managers, vendors, and future auditors. Status, assignment, notes, photos, and completion evidence should move together.",
    items: [
      "Verify location, problem category, priority, access notes, and permission to enter.",
      "Use waiting statuses only when the blocker is clear.",
      "Close requests with resolution notes, photos, charges, and resident communication when required."
    ]
  },
  manager: {
    eyebrow: "Manager",
    title: "Use queues to manage risk and handoffs",
    text: "Managers should focus on aging work, exceptions, approvals, compliance-sensitive decisions, and reporting definitions that affect the whole team.",
    items: [
      "Review overdue applications, work orders, delinquency, make-ready, and renewal exposure.",
      "Approve exceptions only with supporting details and policy authority.",
      "Use reports to coach the workflow, not just explain the numbers."
    ]
  }
};

roleButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const detail = roleDetails[button.dataset.roleTab];
    if (!detail) return;
    roleButtons.forEach((item) => item.classList.toggle("active", item === button));
    setText(rolePanelEyebrow, detail.eyebrow);
    setText(rolePanelTitle, detail.title);
    setText(rolePanelText, detail.text);
    renderBulletList(rolePanelList, detail.items);
  });
});

const imageHotspotDetails = {
  search: {
    eyebrow: "Global search",
    title: "Use enough information to avoid duplicates",
    text: "Search with the most specific details you have: full name, phone, email, unit, application, or work order number. If the record is not obvious, check the result type and property before creating anything new."
  },
  type: {
    eyebrow: "Result type",
    title: "Confirm whether the result is a lead, applicant, resident, work order, payment, report, or vendor",
    text: "A familiar name can appear in more than one category. Open the record type that matches the task so notes, status changes, documents, and payments land in the correct history."
  },
  row: {
    eyebrow: "Matched record",
    title: "Validate the person and unit before opening",
    text: "Compare name, unit, property, status, move-in or move-out timing, and contact details. If two records look similar, ask a manager or admin to resolve the duplicate rather than guessing."
  },
  filters: {
    eyebrow: "Filter context",
    title: "Filters can hide the record you need",
    text: "If search looks wrong, check active versus inactive records, property scope, date range, permissions, and prior names. A missing result is often a filter or access issue, not proof that the record does not exist."
  }
};

imageHotspotButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const detail = imageHotspotDetails[button.dataset.imageHotspot];
    if (!detail) return;
    imageHotspotButtons.forEach((item) => item.classList.toggle("active", item === button));
    setText(hotspotEyebrow, detail.eyebrow);
    setText(hotspotTitle, detail.title);
    setText(hotspotText, detail.text);
  });
});

mediaButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const target = button.dataset.mediaTab;
    const group = button.closest(".media-tabs");
    const scopedButtons = group ? [...group.querySelectorAll("[data-media-tab]")] : mediaButtons;
    const scopedPanels = group ? [...group.querySelectorAll("[data-media-panel]")] : mediaPanels;
    scopedButtons.forEach((item) => item.classList.toggle("active", item === button));
    scopedPanels.forEach((panel) => {
      const isActive = panel.dataset.mediaPanel === target;
      panel.hidden = !isActive;
      panel.classList.toggle("active", isActive);
      if (!isActive) {
        panel.querySelectorAll("video").forEach((video) => video.pause());
      }
    });
  });
});

const statusDetails = {
  new: {
    eyebrow: "New",
    title: "Request received, not yet worked",
    text: "Use New when the request has been created but has not been assigned or started. Confirm category, priority, resident permission, photos, and safety concerns before dispatch."
  },
  open: {
    eyebrow: "Open",
    title: "Work is active or assigned",
    text: "Use Open when the request is being evaluated, scheduled, or worked. Keep assignment, due date, resident communication, and internal notes current."
  },
  parts: {
    eyebrow: "Awaiting Parts",
    title: "Work is blocked by materials",
    text: "Use this only when the part or material is known. Add what is needed, who ordered it, expected timing, and whether the resident needs an update."
  },
  vendor: {
    eyebrow: "Awaiting Vendor",
    title: "Work depends on a third party",
    text: "Use this when a vendor must quote, schedule, access the unit, or complete work. Record vendor name, appointment timing, access notes, and follow-up owner."
  },
  hold: {
    eyebrow: "On Hold",
    title: "Work is paused for a clear reason",
    text: "Use On Hold when the team cannot proceed because of resident availability, approval, weather, safety, or another documented blocker. Add a review date."
  },
  complete: {
    eyebrow: "Completed",
    title: "Work is finished and documented",
    text: "Use Completed only after the issue is resolved, notes are clear, photos or charges are attached when needed, and resident communication is handled."
  },
  cancel: {
    eyebrow: "Cancelled",
    title: "The request should not proceed",
    text: "Use Cancelled for duplicates, created-in-error requests, resident cancellation, or tasks that no longer apply. Add the reason so the audit trail is not ambiguous."
  }
};

statusChoiceButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const detail = statusDetails[button.dataset.statusChoice];
    if (!detail) return;
    statusChoiceButtons.forEach((item) => item.classList.toggle("active", item === button));
    setText(statusDetailEyebrow, detail.eyebrow);
    setText(statusDetailTitle, detail.title);
    setText(statusDetailText, detail.text);
  });
});

const reportDetails = {
  leasing: {
    eyebrow: "Leasing",
    title: "Pipeline and conversion",
    text: "Use leasing reports to find where prospects are slowing down and whether follow-up is being completed on time.",
    items: [
      "Filter by property, source, lead date, tour date, application date, and current status.",
      "Compare lead-to-tour, tour-to-application, and application-to-lease movement.",
      "Review open next actions before assuming a lead is inactive."
    ]
  },
  ledger: {
    eyebrow: "Ledger",
    title: "Balances, deposits, and adjustments",
    text: "Ledger reports help explain account activity and spot manual entries that need supporting notes or approvals.",
    items: [
      "Filter by transaction date, post month, charge code, user, adjustment type, and resident status.",
      "Review reversals, write-offs, deposits held, unapplied credits, and manual charges.",
      "Match large or unusual entries to documents, approvals, and resident communication."
    ]
  },
  maintenance: {
    eyebrow: "Maintenance",
    title: "Aging, assignment, and blockers",
    text: "Maintenance reports show whether requests are moving, stuck, duplicated, or waiting on parts, vendors, or resident access.",
    items: [
      "Filter by property, priority, category, status, assignment, created date, and due date.",
      "Separate unassigned, overdue, waiting-parts, vendor, make-ready, and reopened work.",
      "Use notes and photos to confirm whether the status reflects the actual field condition."
    ]
  },
  collections: {
    eyebrow: "Collections",
    title: "Aging balances and follow-up",
    text: "Collections reports should support approved policy decisions, not replace the ledger review or required notices.",
    items: [
      "Filter by balance bucket, resident status, notice status, payment plan, property, and manager owner.",
      "Check pending payments, deposits, concessions, disputes, and reversals before escalation.",
      "Confirm that communications use approved timing and language."
    ]
  }
};

reportTabButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const detail = reportDetails[button.dataset.reportTab];
    if (!detail) return;
    reportTabButtons.forEach((item) => item.classList.toggle("active", item === button));
    setText(reportPanelEyebrow, detail.eyebrow);
    setText(reportPanelTitle, detail.title);
    setText(reportPanelText, detail.text);
    renderBulletList(reportPanelList, detail.items);
  });
});

window.addEventListener("scroll", () => {
  toTop.classList.toggle("visible", window.scrollY > 700);
}, { passive: true });

toTop.addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: "smooth" });
});

expandAll.addEventListener("click", () => {
  const details = [...document.querySelectorAll("details")];
  const shouldOpen = details.some((item) => !item.open);
  details.forEach((item) => {
    item.open = shouldOpen;
  });
});

themeToggle.addEventListener("click", () => {
  const next = root.dataset.theme === "dark" ? "" : "dark";
  if (next) {
    root.dataset.theme = next;
    localStorage.setItem("guide-theme", next);
  } else {
    delete root.dataset.theme;
    localStorage.removeItem("guide-theme");
  }
});

printButton.addEventListener("click", () => {
  window.print();
});
