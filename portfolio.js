(() => {
  const intro = document.querySelector("#case-intro");
  const catalog = document.querySelector("#case-catalog");
  const index = document.querySelector("#case-index");
  const filters = document.querySelector("#case-filters");
  const count = document.querySelector("#case-count");
  const detail = document.querySelector("#case-detail");
  const back = document.querySelector("#case-back");
  const title = document.querySelector("#case-title");
  const impact = document.querySelector("#case-impact");
  const videoSection = document.querySelector("#case-video");
  const player = document.querySelector("#case-player");
  const gallery = document.querySelector("#case-view");
  const tabs = document.querySelector("#screen-menu");
  const image = document.querySelector("#screen-image");
  const imageLink = document.querySelector("#screen-large");
  const status = document.querySelector("#screen-status");
  const defaultTitle = document.title;
  const projects = new Map(caseStudies.map(project => [project.id, project]));
  const cards = new Map();
  let activeProject;
  let activeScreen = 0;
  let menuButtons = [];
  let trigger;
  let touchStart;

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  function setText(id, value) {
    document.getElementById(id).textContent = value;
  }

  function filterProjects(group) {
    let matches = 0;
    for (const project of caseStudies) {
      const card = cards.get(project.id);
      card.hidden = group !== "all" && group !== project.group;
      if (!card.hidden) matches++;
    }
    for (const button of filters.querySelectorAll("button")) {
      button.setAttribute("aria-pressed", String(button.dataset.group === group));
    }
    count.textContent = "Показано проектов: " + matches;
  }

  function renderCatalog() {
    for (const [key, label] of Object.entries({ all: "Все работы", ...caseGroups })) {
      const button = element("button", "", label);
      button.type = "button";
      button.dataset.group = key;
      button.addEventListener("click", () => filterProjects(key));
      filters.append(button);
    }

    for (const project of caseStudies) {
      const card = element("article", project.featured ? "project-card project-card-featured" : "project-card");
      const link = element("a", "project-link");
      link.href = "#" + project.id;
      const media = element("div", project.coverFit === "contain" ? "project-cover project-cover-contained" : "project-cover");
      const cover = element("img");
      cover.src = "assets/cases/" + (project.cover || project.screens[0].image);
      cover.alt = "";
      cover.loading = "lazy";
      cover.decoding = "async";
      media.append(cover);

      const copy = element("div", "project-copy");
      const heading = element("h2", "project-name", project.title);
      heading.id = "project-link-" + project.id;
      link.setAttribute("aria-labelledby", heading.id);
      copy.append(heading, element("p", "", project.benefit));
      link.append(media, copy);
      link.addEventListener("click", event => {
        if (event.button !== 0 || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
        event.preventDefault();
        trigger = link;
        history.pushState({ portfolioCase: project.id }, "", link.getAttribute("href"));
        renderRoute();
      });
      card.append(link);
      cards.set(project.id, card);
      index.append(card);
    }

    filters.hidden = false;
    filterProjects("all");
  }

  function showScreen(index, focus = false) {
    const screens = activeProject.screens;
    activeScreen = (index + screens.length) % screens.length;
    const screen = screens[activeScreen];
    const url = "assets/cases/" + screen.image;
    image.src = url;
    image.alt = screen.alt;
    imageLink.href = url;
    setText("screen-title", screen.title);
    setText("screen-text", screen.text);
    setText("screen-source", screen.source);
    status.textContent = "Экран " + (activeScreen + 1) + " из " + screens.length + ". " + screen.title;
    for (const [position, button] of menuButtons.entries()) {
      button.setAttribute("aria-pressed", String(position === activeScreen));
    }
    if (focus && !tabs.hidden) menuButtons[activeScreen].focus({ preventScroll: true });
  }

  function openProject(project) {
    if (activeProject?.video) player.pause();
    activeProject = project;
    intro.hidden = true;
    catalog.hidden = true;
    detail.hidden = false;
    document.title = project.title + " — Михаил Кривошеин";
    title.textContent = project.title;
    setText("case-context", project.context);
    setText("case-problem", project.problem);
    setText("case-solution", project.solution);
    setText("case-outcome", project.benefit);
    impact.hidden = !project.impact;
    setText("impact-text", project.impact || "");
    videoSection.hidden = !project.video;
    if (project.video) {
      player.poster = "assets/cases/" + project.screens[0].image;
      player.src = "assets/cases/" + project.video;
    }
    tabs.replaceChildren();
    menuButtons = project.screens.map((screen, position) => {
      const button = element("button", "", screen.title);
      button.type = "button";
      button.addEventListener("click", () => showScreen(position));
      tabs.append(button);
      return button;
    });
    tabs.hidden = menuButtons.length < 2;
    showScreen(0);
    window.scrollTo(0, 0);
    title.focus({ preventScroll: true });
  }

  function renderRoute() {
    const project = projects.get(location.hash.slice(1));
    if (project && project !== activeProject) {
      openProject(project);
    } else if (!project && activeProject) {
      const previous = activeProject;
      if (previous.video) player.pause();
      activeProject = null;
      intro.hidden = false;
      catalog.hidden = false;
      detail.hidden = true;
      document.title = defaultTitle;
      let link = trigger || cards.get(previous.id)?.querySelector("a");
      if (link?.closest("[hidden]")) link = null;
      (link || filters.querySelector("button"))?.focus();
      trigger = null;
    }
  }

  back.addEventListener("click", event => {
    if (event.button !== 0 || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
    event.preventDefault();
    if (history.state?.portfolioCase === activeProject.id) {
      history.back();
    } else {
      history.replaceState(null, "", location.pathname + location.search);
      renderRoute();
    }
  });

  gallery.addEventListener("keydown", event => {
    if (!activeProject || activeProject.screens.length < 2) return;
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    showScreen(activeScreen + (event.key === "ArrowRight" ? 1 : -1), !!event.target.closest("#screen-menu"));
  });
  image.addEventListener("touchstart", event => {
    const point = event.touches[0];
    touchStart = event.touches.length === 1 ? { x: point.clientX, y: point.clientY } : null;
  }, { passive: true });
  image.addEventListener("touchcancel", () => { touchStart = null; });
  image.addEventListener("touchend", event => {
    if (!touchStart || !activeProject || activeProject.screens.length < 2) {
      touchStart = null;
      return;
    }
    const point = event.changedTouches[0];
    const x = point.clientX - touchStart.x;
    const y = point.clientY - touchStart.y;
    if (Math.abs(x) > 48 && Math.abs(x) > Math.abs(y) * 1.5) showScreen(activeScreen + (x < 0 ? 1 : -1));
    touchStart = null;
  }, { passive: true });
  window.addEventListener("hashchange", renderRoute);
  window.addEventListener("popstate", renderRoute);

  renderCatalog();
  renderRoute();
})();
