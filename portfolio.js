(() => {
  const caseIndex = document.querySelector("#case-index");
  const count = document.querySelector("#case-count");
  const filters = document.querySelector("#case-filters");
  const dialog = document.querySelector("#case-dialog");
  const closeButton = dialog.querySelector(".dialog-close");
  const gallery = dialog.querySelector("#case-view");
  const stage = dialog.querySelector("#case-stage");
  const stageCount = dialog.querySelector("#stage-count");
  const roles = dialog.querySelector("#case-role");
  const previous = dialog.querySelector("#prev-stage");
  const next = dialog.querySelector("#next-stage");
  const all = { all: "Все работы", ...caseGroups };
  const cards = new Map();
  const filterButtons = new Map();
  let shownCase;
  let slide = 0;
  let openingLink;
  let initialTouch;

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  function selectGroup(group) {
    let visible = 0;
    for (const project of caseStudies) {
      const row = cards.get(project.id);
      row.hidden = group !== "all" && group !== project.group;
      if (!row.hidden) visible++;
    }
    for (const [key, button] of filterButtons) button.setAttribute("aria-pressed", String(key === group));
    count.textContent = "Показано проектов: " + visible;
  }

  function renderIndex() {
    for (const [key, label] of Object.entries(all)) {
      const button = element("button", "", label);
      button.type = "button";
      button.addEventListener("click", () => selectGroup(key));
      filterButtons.set(key, button);
      filters.append(button);
    }

    for (const project of caseStudies) {
      const row = element("article", "case-row");
      const link = element("a", "case-link");
      link.href = "#" + project.id;
      link.setAttribute("aria-haspopup", "dialog");

      const heading = element("div", "case-heading");
      heading.append(element("span", "case-kind", project.status || caseGroups[project.group]));
      const title = element("h2", "case-row-title", project.title);
      title.id = "case-link-" + project.id;
      link.setAttribute("aria-labelledby", title.id);
      heading.append(title);
      const affordance = element("span");
      affordance.setAttribute("aria-hidden", "true");
      affordance.append(element("span", "arrow"));
      link.append(heading, element("span", "case-benefit", project.benefit), affordance);

      link.addEventListener("click", event => {
        if (event.button !== 0 || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
        event.preventDefault();
        openingLink = link;
        history.pushState({ portfolioCase: project.id }, "", link.getAttribute("href"));
        showCase(project);
      });
      cards.set(project.id, row);
      row.append(link);
      caseIndex.append(row);
    }

    filters.hidden = false;
    selectGroup("all");
  }

  function renderStage() {
    const [title, explanation, screenTitle, states, image, alt, width, height, caption] = shownCase.stages[slide];
    const scene = element("div", "stage-inner");
    const copy = element("div", "stage-copy");
    copy.append(element("h3", "", title), element("p", "", explanation));

    const media = element("figure", image ? "stage-media has-image" : "stage-media");
    if (image) {
      const screenshot = element("img");
      screenshot.src = "assets/cases/" + image;
      screenshot.alt = alt;
      screenshot.width = width;
      screenshot.height = height;
      const zoom = element("a", "stage-zoom", "Открыть снимок крупнее");
      zoom.href = screenshot.getAttribute("src");
      zoom.target = "_blank";
      zoom.rel = "noopener";
      const description = element("figcaption", "", caption || "Фрагмент интерфейса");
      description.append(zoom);
      media.append(screenshot, description);
    } else {
      const box = element("div", "scene-box");
      const list = element("ul");
      for (const state of states) list.append(element("li", "", state));
      box.append(element("strong", "", screenTitle), list);
      media.append(box, element("figcaption", "", "Условная схема"));
    }

    scene.append(copy, media);
    stage.replaceChildren(scene);
    stageCount.textContent = (slide + 1) + " из " + shownCase.stages.length + " · " + title;
    const hasMultipleStages = shownCase.stages.length > 1;
    previous.hidden = !hasMultipleStages;
    next.hidden = !hasMultipleStages;
  }

  function changeStage(direction) {
    const length = shownCase.stages.length;
    slide = (slide + direction + length) % length;
    renderStage();
  }

  function showCase(project) {
    if (dialog.open && shownCase?.id === project.id) return;
    shownCase = project;
    slide = 0;
    dialog.querySelector("#case-kind").textContent = project.status || caseGroups[project.group];
    dialog.querySelector("#case-title").textContent = project.title;
    dialog.querySelector("#case-summary").textContent = project.summary;
    dialog.querySelector("#case-outcome").textContent = project.benefit;
    roles.textContent = project.role;
    renderStage();
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
    closeButton.focus({ preventScroll: true });
  }

  function showFromUrl() {
    const project = caseStudies.find(item => "#" + item.id === location.hash);
    if (project) {
      openingLink = cards.get(project.id)?.querySelector("a");
      showCase(project);
    } else if (dialog.open) {
      dialog.close();
    }
  }

  function closeAndRestore() {
    const closedCase = shownCase;
    shownCase = null;
    if (closedCase && location.hash === "#" + closedCase.id) {
      if (history.state?.portfolioCase === closedCase.id) history.back();
      else history.replaceState(null, "", location.pathname + location.search);
    }

    const target = openingLink && !openingLink.closest("[hidden]") ? openingLink : filterButtons.get("all");
    target.focus({ preventScroll: true });
    openingLink = null;
  }

  closeButton.addEventListener("click", () => dialog.close());
  dialog.addEventListener("close", closeAndRestore);
  previous.addEventListener("click", () => changeStage(-1));
  next.addEventListener("click", () => changeStage(1));
  window.addEventListener("popstate", showFromUrl);
  window.addEventListener("hashchange", showFromUrl);

  gallery.addEventListener("keydown", event => {
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      changeStage(event.key === "ArrowLeft" ? -1 : 1);
    }
  });
  stage.addEventListener("touchstart", event => {
    const touch = event.touches[0];
    initialTouch = event.touches.length === 1 ? { x: touch.clientX, y: touch.clientY } : null;
  }, { passive: true });
  stage.addEventListener("touchcancel", () => { initialTouch = null; });
  stage.addEventListener("touchend", event => {
    if (!initialTouch) return;
    const touch = event.changedTouches[0];
    const x = touch.clientX - initialTouch.x;
    const y = touch.clientY - initialTouch.y;
    if (Math.abs(x) > 48 && Math.abs(x) > Math.abs(y) * 1.5) changeStage(x > 0 ? -1 : 1);
    initialTouch = null;
  }, { passive: true });

  renderIndex();
  showFromUrl();
})();
