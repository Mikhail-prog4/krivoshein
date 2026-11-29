(() => {
  const home = document.querySelector("#catalog-home");
  const catalog = document.querySelector("#case-catalog");
  const detail = document.querySelector("#case-detail");
  const index = document.querySelector("#case-index");
  const categoryBack = document.querySelector("#category-back");
  const categoryTitle = document.querySelector("#category-title");
  const caseTitle = document.querySelector("#case-title");
  const navPortfolio = document.querySelector("#nav-portfolio");
  const navConstruction = document.querySelector("#nav-construction");
  const constructionOverview = document.querySelector("#construction-overview");
  const facts = document.querySelector("#case-facts");
  const impact = document.querySelector("#case-impact");
  const videoSection = document.querySelector("#case-video");
  const player = document.querySelector("#case-player");
  const gallery = document.querySelector("#case-view");
  const imageGrid = document.querySelector("#case-image-grid");
  const image = document.querySelector("#screen-image");
  const imageLink = document.querySelector("#screen-large");
  const photoViewer = document.querySelector("#photo-viewer");
  const viewerImage = document.querySelector("#photo-viewer-image");
  const closeButton = document.querySelector("#photo-viewer-close");
  const cases = new Map(caseStudies.map(project => [project.id, project]));
  const cards = new Map();
  let renderedRoute;
  let activeProject;
  let activeScreen = 0;
  let viewerPosition = 0;
  let viewerTrigger;

  history.scrollRestoration = "manual";

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  function setText(id, value) {
    document.getElementById(id).textContent = value;
  }

  function routeAt(url) {
    const hash = new URL(url, location.href).hash.slice(1);
    return cases.has(hash) || Object.hasOwn(caseGroups, hash) ? hash : "";
  }

  function portfolioUrl(route) {
    return location.pathname + location.search + (route ? "#" + route : "");
  }

  function rememberHomeEntry() {
    const url = new URL(location.href);
    const entry = url.searchParams.get("from");
    if (entry !== "home" && entry !== "services") return;

    const referrer = document.referrer ? new URL(document.referrer) : null;
    const returnViaHistory = history.length > 1 && referrer?.origin === url.origin &&
      (referrer.pathname === "/" || referrer.pathname === "/index.html");
    const homeReturn = entry === "services" ? "index.html#services" : "index.html";
    url.searchParams.delete("from");
    history.replaceState({ ...history.state, homeReturn, returnViaHistory }, "", url);
  }

  function setBackLink(link, href, label) {
    link.href = href;
    link.lastChild.textContent = " " + label;
  }

  function renderCatalog() {
    for (const project of caseStudies) {
      if (project.galleryOnly) continue;
      const card = element("article", "project-card");
      const link = element("a", "project-link");
      link.id = "project-link-" + project.id;
      link.href = "#" + project.id;
      link.setAttribute("data-route", "");

      const media = element("div", "project-cover");
      const cover = element("img");
      cover.src = "assets/cases/" + (project.cover || project.screens[0].image);
      cover.alt = "";
      cover.loading = "lazy";
      cover.decoding = "async";
      media.append(cover);

      const copy = element("div", "project-copy");
      const heading = element("h2", "project-name", project.title);
      heading.id = "project-name-" + project.id;
      link.setAttribute("aria-labelledby", heading.id);
      copy.append(heading, element("p", "", project.benefit));
      const action = element("span", "entry-action", "Смотреть кейс");
      const arrow = element("span", "arrow");
      arrow.setAttribute("aria-hidden", "true");
      action.append(arrow);
      link.append(media, copy, action);
      card.append(link);
      cards.set(project.id, card);
      index.append(card);
    }
  }

  function showCategory(group) {
    categoryTitle.textContent = caseGroups[group];
    const { homeReturn, from } = history.state || {};
    if (homeReturn) {
      setBackLink(categoryBack, homeReturn, "Назад на главную");
    } else if (cases.has(from)) {
      setBackLink(categoryBack, portfolioUrl(from), "Назад к кейсу");
    } else if (Object.hasOwn(caseGroups, from)) {
      setBackLink(categoryBack, portfolioUrl(from), "Назад к разделу");
    } else {
      setBackLink(categoryBack, portfolioUrl(""), "Все направления");
    }
    for (const [id, card] of cards) card.hidden = cases.get(id).group !== group;
    constructionOverview.hidden = group !== "construction";
  }

  function circularPosition(position) {
    const length = activeProject.screens.length;
    return (position + length) % length;
  }

  function showScreen(position) {
    activeScreen = circularPosition(position);
    const screen = activeProject.screens[activeScreen];
    const url = "assets/cases/" + screen.image;
    image.src = url;
    image.alt = screen.alt;
    imageLink.href = url;
    imageLink.setAttribute("aria-label", "Открыть крупно «" + screen.title + "»");
    setText("screen-title", screen.title);
    setText("screen-text", screen.text || "");
    document.querySelector("#screen-text").hidden = !screen.text;
    setText("screen-source", screen.source);
    document.querySelector("#screen-source").hidden = !screen.source;
    setText("screen-position", "Кадр " + (activeScreen + 1) + " из " + activeProject.screens.length);
    for (const [index, thumbnail] of [...imageGrid.querySelectorAll("a")].entries()) {
      if (index === activeScreen) thumbnail.setAttribute("aria-current", "true");
      else thumbnail.removeAttribute("aria-current");
    }
  }

  function showPhoto(position) {
    viewerPosition = circularPosition(position);
    const screen = activeProject.screens[viewerPosition];
    viewerImage.src = "assets/cases/" + screen.image;
    viewerImage.alt = screen.alt;
    setText("photo-viewer-position", "Кадр " + (viewerPosition + 1) + " из " + activeProject.screens.length);
    setText("photo-viewer-caption", screen.title);
  }

  function movePhoto(direction) {
    showPhoto(viewerPosition + direction);
    history.replaceState({ ...history.state, viewer: viewerPosition }, "");
  }

  function closeViewer() {
    if (Number.isInteger(history.state?.viewer)) history.back();
    else photoViewer.close();
  }

  function modifiedClick(event) {
    return event.button !== 0 || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey;
  }

  function bindImageViewer(link, getPosition) {
    if (typeof photoViewer.showModal !== "function") return;
    link.setAttribute("aria-haspopup", "dialog");
    link.addEventListener("click", event => {
      if (modifiedClick(event)) return;
      event.preventDefault();
      const position = getPosition();
      viewerTrigger = link;
      history.pushState({ ...history.state, viewer: position, opener: link.id }, "");
      showPhoto(position);
      photoViewer.showModal();
    });
  }

  function renderImageGrid(project) {
    imageGrid.replaceChildren(...project.screens.map((screen, position) => {
      const item = element("li");
      const link = element("a");
      const thumbnail = element("img");
      link.id = "case-thumb-" + position;
      link.href = "assets/cases/" + screen.image;
      link.title = screen.title;
      link.setAttribute("aria-label", "Открыть крупно «" + screen.title + "»");
      thumbnail.src = link.href;
      thumbnail.alt = "";
      thumbnail.loading = "lazy";
      thumbnail.decoding = "async";
      bindImageViewer(link, () => position);
      link.append(thumbnail);
      item.append(link);
      return item;
    }));
  }

  function showCase(project) {
    const { homeReturn, from, screen } = history.state || {};
    const returnGroup = from === "" || Object.hasOwn(caseGroups, from) ? from : project.group;
    const backName = homeReturn ? "Назад на главную" : returnGroup ? "Назад к списку" : "Назад к работам";
    for (const link of detail.querySelectorAll("[data-back]")) {
      setBackLink(link, homeReturn || portfolioUrl(returnGroup), backName);
    }
    setText("case-category", caseGroups[project.group]);
    caseTitle.textContent = project.title;
    setText("case-context", project.context);
    facts.hidden = !!project.galleryOnly;
    setText("case-problem", project.problem || "");
    setText("case-solution", project.solution || "");
    setText("case-outcome-label", project.outcomeLabel || "Что это даёт");
    setText("case-outcome", project.benefit || "");
    impact.hidden = !project.impact;
    setText("impact-text", project.impact || "");
    videoSection.hidden = !project.video;
    if (project.video) {
      player.poster = "assets/cases/" + project.screens[0].image;
      player.src = "assets/cases/" + project.video;
    }
    const singleFrame = project.screens.length < 2;
    document.querySelector("#screen-prev").hidden = singleFrame;
    document.querySelector("#screen-next").hidden = singleFrame;
    imageGrid.hidden = singleFrame;
    document.querySelector("#photo-viewer-previous").hidden = singleFrame;
    document.querySelector("#photo-viewer-next").hidden = singleFrame;
    renderImageGrid(project);
    showScreen(screen ?? 0);
  }

  function renderRoute() {
    const route = routeAt(location.href);
    const state = history.state || {};
    if (route !== renderedRoute) {
      viewerTrigger = null;
      if (photoViewer.open) photoViewer.close();
      if (activeProject?.video) player.pause();
      activeProject = cases.get(route);
      renderedRoute = route;
      home.hidden = !!route;
      catalog.hidden = !route || !!activeProject;
      detail.hidden = !activeProject;

      let heading = document.querySelector("#catalog-title");
      if (activeProject) {
        showCase(activeProject);
        heading = caseTitle;
      } else if (route) {
        showCategory(route);
        heading = categoryTitle;
      }
      document.title = heading.textContent + " — Михаил Кривошеин";
      const construction = (activeProject?.group || route) === "construction";
      (construction ? navPortfolio : navConstruction).removeAttribute("aria-current");
      (construction ? navConstruction : navPortfolio).setAttribute("aria-current", "page");

      const focus = state.focusId ? document.getElementById(state.focusId) : null;
      (focus && !focus.closest("[hidden]") ? focus : heading).focus({ preventScroll: true });
      window.scrollTo(0, state.scrollY || 0);
    }

    if (activeProject && Number.isInteger(state.viewer) && typeof photoViewer.showModal === "function") {
      if (!photoViewer.open) {
        viewerTrigger = document.getElementById(state.opener) || imageLink;
        showPhoto(state.viewer);
        photoViewer.showModal();
      }
    } else if (photoViewer.open) {
      photoViewer.close();
    }
  }

  document.addEventListener("click", event => {
    const link = event.target.closest("a[data-route], a[data-back], a[data-gallery], a.skip-link");
    if (!link || modifiedClick(event)) return;

    if (link.matches(".skip-link, [data-gallery]")) {
      event.preventDefault();
      const section = link.hasAttribute("data-gallery") ? gallery : document.querySelector("#main");
      section.focus({ preventScroll: true });
      section.scrollIntoView();
      return;
    }

    const isBack = link.hasAttribute("data-back");
    if (isBack && history.state?.returnViaHistory) {
      event.preventDefault();
      history.back();
      return;
    }
    if (new URL(link.href).pathname !== location.pathname) return;
    event.preventDefault();

    const target = routeAt(link.href);
    if (target === renderedRoute) return;
    if (isBack) {
      if (history.state?.from === target) {
        history.back();
        return;
      }
      history.replaceState(null, "", link.href);
    } else {
      history.replaceState({
        ...history.state,
        scrollY: window.scrollY,
        focusId: link.id,
        screen: activeProject ? activeScreen : undefined,
      }, "");
      history.pushState({ from: renderedRoute }, "", link.href);
    }
    renderRoute();
  });

  function keyboardDirection(event) {
    if (event.key === "ArrowLeft") return -1;
    if (event.key === "ArrowRight") return 1;
    return 0;
  }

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

  document.querySelector("#screen-prev").addEventListener("click", () => showScreen(activeScreen - 1));
  document.querySelector("#screen-next").addEventListener("click", () => showScreen(activeScreen + 1));
  gallery.addEventListener("keydown", event => {
    const direction = keyboardDirection(event);
    if (!direction || activeProject.screens.length < 2) return;
    event.preventDefault();
    showScreen(activeScreen + direction);
  });

  bindImageViewer(imageLink, () => activeScreen);
  onHorizontalSwipe(image, direction => {
    if (activeProject?.screens.length > 1) showScreen(activeScreen + direction);
  });
  onHorizontalSwipe(viewerImage, direction => {
    if (photoViewer.open && activeProject.screens.length > 1) movePhoto(direction);
  });
  closeButton.addEventListener("click", closeViewer);
  document.querySelector("#photo-viewer-previous").addEventListener("click", () => movePhoto(-1));
  document.querySelector("#photo-viewer-next").addEventListener("click", () => movePhoto(1));
  photoViewer.addEventListener("keydown", event => {
    const direction = keyboardDirection(event);
    if (!direction || activeProject.screens.length < 2) return;
    event.preventDefault();
    movePhoto(direction);
  });
  photoViewer.addEventListener("cancel", event => {
    event.preventDefault();
    closeViewer();
  });
  photoViewer.addEventListener("close", () => {
    if (photoViewer.open) return;
    const link = viewerTrigger;
    viewerTrigger = null;
    if (link?.isConnected && !link.closest("[hidden]")) link.focus({ preventScroll: true });
  });

  window.addEventListener("hashchange", renderRoute);
  window.addEventListener("popstate", renderRoute);

  rememberHomeEntry();
  renderCatalog();
  renderRoute();
})();
