(() => {
  const intro = document.querySelector("#case-intro");
  const introTitle = intro.querySelector("h1");
  const introText = intro.querySelector("p");
  const navPortfolio = document.querySelector("#nav-portfolio");
  const navConstruction = document.querySelector("#nav-construction");
  const constructionOverview = document.querySelector("#construction-overview");
  const catalog = document.querySelector("#case-catalog");
  const index = document.querySelector("#case-index");
  const filters = document.querySelector("#case-filters");
  const count = document.querySelector("#case-count");
  const detail = document.querySelector("#case-detail");
  const back = document.querySelector("#case-back");
  const title = document.querySelector("#case-title");
  const facts = document.querySelector("#case-facts");
  const impact = document.querySelector("#case-impact");
  const constructionProjects = document.querySelector("#construction-projects");
  const videoSection = document.querySelector("#case-video");
  const player = document.querySelector("#case-player");
  const gallery = document.querySelector("#case-view");
  const galleryTitle = document.querySelector("#screens-title");
  const imageGrid = document.querySelector("#case-image-grid");
  const photoViewer = document.querySelector("#photo-viewer");
  const viewerImage = document.querySelector("#photo-viewer-image");
  const tabs = document.querySelector("#screen-menu");
  const image = document.querySelector("#screen-image");
  const imageLink = document.querySelector("#screen-large");
  const status = document.querySelector("#screen-status");
  const defaultTitle = document.title;
  const defaultIntro = { title: introTitle.textContent, text: introText.textContent };
  const projects = new Map(caseStudies.map(project => [project.id, project]));
  const cards = new Map();
  let activeGroup = "all";
  let activeProject;
  let activeScreen = 0;
  let menuButtons = [];
  let trigger;
  let viewerTrigger;
  let viewerPosition = 0;

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  function setText(id, value) {
    document.getElementById(id).textContent = value;
  }

  function catalogUrl(group) {
    return location.pathname + location.search + (group === "all" ? "" : "#" + group);
  }

  function markNavigation(construction) {
    (construction ? navPortfolio : navConstruction).removeAttribute("aria-current");
    (construction ? navConstruction : navPortfolio).setAttribute("aria-current", "page");
  }

  function filterProjects(group) {
    activeGroup = group;
    let matches = 0;
    for (const project of caseStudies) {
      const card = cards.get(project.id);
      if (!card) continue;
      card.hidden = group !== "all" && group !== project.group;
      if (!card.hidden) matches++;
    }
    for (const button of filters.querySelectorAll("button")) {
      button.setAttribute("aria-pressed", String(button.dataset.group === group));
    }
    count.textContent = "Показано проектов: " + matches;
    const construction = group === "construction";
    constructionOverview.hidden = !construction;
    introTitle.textContent = construction ? caseGroups.construction : defaultIntro.title;
    introText.textContent = construction
      ? "Мой опыт проверки работ, смет и документов на разных объектах. В каждом кейсе видно, за что я отвечал и чем закончилась работа."
      : defaultIntro.text;
    document.title = construction ? caseGroups.construction + " — Михаил Кривошеин" : defaultTitle;
    markNavigation(construction);
  }

  function renderCatalog() {
    for (const [key, label] of Object.entries({ all: "Все работы", ...caseGroups })) {
      const button = element("button", "", label);
      button.type = "button";
      button.dataset.group = key;
      button.addEventListener("click", () => {
        const url = catalogUrl(key);
        if (location.pathname + location.search + location.hash === url) return;
        history.pushState(null, "", url);
        renderRoute();
      });
      filters.append(button);
    }

    for (const project of caseStudies) {
      if (project.galleryOnly) continue;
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
    setText("screen-text", screen.text || "");
    document.querySelector("#screen-text").hidden = !screen.text;
    setText("screen-source", screen.source);
    status.textContent = "Экран " + (activeScreen + 1) + " из " + screens.length + ". " + screen.title;
    for (const [position, button] of menuButtons.entries()) {
      button.setAttribute("aria-pressed", String(position === activeScreen));
    }
    if (focus && !tabs.hidden) menuButtons[activeScreen].focus({ preventScroll: true });
  }

  function showPhoto(position) {
    const screens = activeProject.screens;
    viewerPosition = (position + screens.length) % screens.length;
    const screen = screens[viewerPosition];
    viewerImage.src = "assets/cases/" + screen.image;
    viewerImage.alt = screen.alt;
    const label = activeProject.gridGallery ? "Фото" : "Изображение";
    setText("photo-viewer-position", label + " " + (viewerPosition + 1) + " из " + screens.length);
    setText("photo-viewer-caption", screen.title);
  }

  function bindImageViewer(link, getPosition) {
    if (typeof photoViewer.showModal !== "function") return;
    link.setAttribute("aria-haspopup", "dialog");
    link.addEventListener("click", event => {
      if (event.button !== 0 || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
      event.preventDefault();
      viewerTrigger = link;
      showPhoto(getPosition());
      photoViewer.showModal();
    });
  }

  function renderImageGrid(project) {
    imageGrid.replaceChildren(...project.screens.map((screen, position) => {
      const item = element("li");
      const link = element("a");
      const thumbnail = element("img");
      link.href = "assets/cases/" + screen.image;
      bindImageViewer(link, () => position);
      thumbnail.src = link.href;
      thumbnail.alt = screen.alt;
      thumbnail.loading = "lazy";
      thumbnail.decoding = "async";
      link.append(thumbnail, element("span", "", screen.title));
      item.append(link);
      return item;
    }));
  }

  function openProject(project) {
    viewerTrigger = null;
    if (photoViewer.open) photoViewer.close();
    if (activeProject?.video) player.pause();
    activeProject = project;
    intro.hidden = true;
    catalog.hidden = true;
    detail.hidden = false;
    const construction = project.group === "construction" || project.id === "construction-audit";
    markNavigation(construction);
    document.title = project.title + " — Михаил Кривошеин";
    title.textContent = project.title;
    const directConstruction = !history.state?.portfolioCase && construction;
    const returnGroup = directConstruction ? "construction" : activeGroup;
    back.href = catalogUrl(returnGroup);
    back.textContent = returnGroup === "all" ? "Вернуться ко всем проектам" : "Вернуться в раздел «" + caseGroups[returnGroup] + "»";
    setText("case-context", project.context);
    facts.hidden = !!project.galleryOnly;
    galleryTitle.textContent = project.galleryOnly ? "Фотографии" : construction ? "Фото и иллюстрации" : "Экраны проекта";
    setText("case-problem", project.problem || "");
    setText("case-solution", project.solution || "");
    setText("case-outcome-label", project.outcomeLabel || "Что это даёт");
    setText("case-outcome", project.benefit || "");
    impact.hidden = !project.impact;
    setText("impact-text", project.impact || "");
    constructionProjects.hidden = project.id !== "construction-audit";
    videoSection.hidden = !project.video;
    if (project.video) {
      player.poster = "assets/cases/" + project.screens[0].image;
      player.src = "assets/cases/" + project.video;
    }
    gallery.hidden = !!project.gridGallery;
    imageGrid.hidden = !project.gridGallery;
    if (project.gridGallery) {
      renderImageGrid(project);
    } else {
      imageGrid.replaceChildren();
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
    }
    window.scrollTo(0, 0);
    title.focus({ preventScroll: true });
  }

  function renderRoute() {
    const route = location.hash.slice(1);
    const project = projects.get(route);
    if (project) {
      if (project !== activeProject) openProject(project);
      return;
    }
    filterProjects(Object.hasOwn(caseGroups, route) ? route : "all");
    if (activeProject) {
      viewerTrigger = null;
      if (photoViewer.open) photoViewer.close();
      const previous = activeProject;
      if (previous.video) player.pause();
      activeProject = null;
      intro.hidden = false;
      catalog.hidden = false;
      detail.hidden = true;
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
      history.replaceState(null, "", back.href);
      renderRoute();
    }
  });

  gallery.addEventListener("keydown", event => {
    if (!activeProject || activeProject.screens.length < 2) return;
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    showScreen(activeScreen + (event.key === "ArrowRight" ? 1 : -1), !!event.target.closest("#screen-menu"));
  });
  function onHorizontalSwipe(target, move) {
    let start;
    target.addEventListener("touchstart", event => {
      start = event.touches.length === 1 ? event.touches[0] : null;
    }, { passive: true });
    target.addEventListener("touchcancel", () => { start = null; });
    target.addEventListener("touchend", event => {
      if (!start) return;
      const point = event.changedTouches[0];
      const x = point.clientX - start.clientX;
      const y = point.clientY - start.clientY;
      start = null;
      if (Math.abs(x) > 48 && Math.abs(x) > Math.abs(y) * 1.5) move(x < 0 ? 1 : -1);
    }, { passive: true });
  }

  bindImageViewer(imageLink, () => activeScreen);
  onHorizontalSwipe(image, direction => {
    if (activeProject?.screens.length > 1) showScreen(activeScreen + direction);
  });
  onHorizontalSwipe(viewerImage, direction => {
    if (photoViewer.open) showPhoto(viewerPosition + direction);
  });
  document.querySelector("#photo-viewer-close").addEventListener("click", () => photoViewer.close());
  document.querySelector("#photo-viewer-previous").addEventListener("click", () => showPhoto(viewerPosition - 1));
  document.querySelector("#photo-viewer-next").addEventListener("click", () => showPhoto(viewerPosition + 1));
  photoViewer.addEventListener("keydown", event => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    showPhoto(viewerPosition + (event.key === "ArrowRight" ? 1 : -1));
  });
  photoViewer.addEventListener("close", () => {
    const link = viewerTrigger;
    viewerTrigger = null;
    if (link?.isConnected && !link.closest("[hidden]")) link.focus({ preventScroll: true });
  });
  window.addEventListener("hashchange", renderRoute);
  window.addEventListener("popstate", renderRoute);

  renderCatalog();
  renderRoute();
})();
