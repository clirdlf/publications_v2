const siteHeader = document.querySelector(".lp-site-header");

if (siteHeader) {
  const menuToggle = siteHeader.querySelector(".lp-menu-toggle");
  const searchForm = siteHeader.querySelector(".lp-header-search-form");
  const searchButton = siteHeader.querySelector(".lp-header-search");
  const searchInput = siteHeader.querySelector(".lp-header-search-input");
  const mobileQuery = window.matchMedia("(max-width: 760px)");
  const HEADROOM_HIDE_OFFSET = 80;
  const HEADROOM_TOP_OFFSET = 16;
  const HEADROOM_DIRECTION_THRESHOLD = 12;

  let lastScrollY = Math.max(window.scrollY, 0);
  let direction = null;
  let directionDistance = 0;
  let frameRequested = false;

  const setHeadroomState = (state) => {
    if (siteHeader.dataset.headroom !== state) {
      siteHeader.dataset.headroom = state;
      siteHeader.inert = state === "hidden";
    }
  };

  const isHeaderPinned = () =>
    siteHeader.dataset.menuOpen === "true" ||
    searchForm?.dataset.open === "true" ||
    siteHeader.contains(document.activeElement);

  const updateHeadroom = () => {
    frameRequested = false;
    const scrollY = Math.max(window.scrollY, 0);
    const delta = scrollY - lastScrollY;

    if (scrollY <= HEADROOM_TOP_OFFSET) {
      direction = null;
      directionDistance = 0;
      setHeadroomState("top");
      lastScrollY = scrollY;
      return;
    }

    if (isHeaderPinned()) {
      direction = null;
      directionDistance = 0;
      setHeadroomState("pinned");
      lastScrollY = scrollY;
      return;
    }

    if (delta !== 0) {
      const nextDirection = delta > 0 ? "down" : "up";
      if (nextDirection !== direction) {
        direction = nextDirection;
        directionDistance = 0;
      }
      directionDistance += Math.abs(delta);
    }

    if (directionDistance >= HEADROOM_DIRECTION_THRESHOLD) {
      if (direction === "up") {
        setHeadroomState("visible");
      } else if (scrollY >= HEADROOM_HIDE_OFFSET) {
        setHeadroomState("hidden");
      }
      directionDistance = 0;
    }

    lastScrollY = scrollY;
  };

  const requestHeadroomUpdate = () => {
    if (!frameRequested) {
      frameRequested = true;
      window.requestAnimationFrame(updateHeadroom);
    }
  };

  setHeadroomState(lastScrollY <= HEADROOM_TOP_OFFSET ? "top" : "hidden");
  window.addEventListener("scroll", requestHeadroomUpdate, { passive: true });

  const setMenuOpen = (isOpen) => {
    siteHeader.dataset.menuOpen = isOpen ? "true" : "false";

    if (menuToggle) {
      menuToggle.setAttribute("aria-expanded", String(isOpen));
      menuToggle.setAttribute(
        "aria-label",
        isOpen ? "Close publications menu" : "Open publications menu",
      );
    }

    requestHeadroomUpdate();
  };

  setMenuOpen(false);

  if (menuToggle) {
    menuToggle.addEventListener("click", () => {
      const isOpen = siteHeader.dataset.menuOpen === "true";
      setMenuOpen(!isOpen);
    });
  }

  const setSearchOpen = (isOpen) => {
    if (!searchForm || !searchButton) return;

    searchForm.dataset.open = isOpen ? "true" : "false";
    searchButton.setAttribute("aria-expanded", String(isOpen));
    searchButton.setAttribute(
      "aria-label",
      isOpen ? "Close publication search" : "Open publication search",
    );

    if (isOpen) {
      searchInput?.focus();
    } else if (document.activeElement === searchInput) {
      searchInput.blur();
    }

    requestHeadroomUpdate();
  };

  setSearchOpen(false);

  searchButton?.addEventListener("click", () => {
    setSearchOpen(searchForm?.dataset.open !== "true");
  });

  searchForm?.addEventListener("submit", (event) => {
    if (!searchInput?.value.trim()) {
      event.preventDefault();
      setSearchOpen(true);
    }
  });

  document.addEventListener("click", (event) => {
    if (searchForm?.dataset.open === "true" && !searchForm.contains(event.target)) {
      setSearchOpen(false);
    }
  });

  document.addEventListener("keydown", (event) => {
    if (
      event.key.toLowerCase() === "k" &&
      (event.ctrlKey || event.metaKey) &&
      !event.altKey &&
      !event.shiftKey
    ) {
      event.preventDefault();
      setSearchOpen(true);
    }
  });

  siteHeader.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && searchForm?.dataset.open === "true") {
      setSearchOpen(false);
      searchButton?.focus();
    }
  });

  siteHeader.addEventListener("focusin", requestHeadroomUpdate);
  siteHeader.addEventListener("focusout", () => {
    window.requestAnimationFrame(requestHeadroomUpdate);
  });

  mobileQuery.addEventListener("change", (event) => {
    if (!event.matches) {
      setMenuOpen(false);
    }
  });
}
