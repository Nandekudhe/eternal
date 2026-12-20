/* ==========================================================================
   Eternal Luxury Unisex Salon — Vanilla JS Interactions
   Zero external dependencies
   ========================================================================== */

(() => {
  "use strict";

  const WA_BASE = "https://wa.me/917039076766";

  const SERVICE_CATALOG = {
    "cut-styling": {
      title: "Cut & Styling",
      intro: "Precision cuts, effortless waves, and tailored men's grooming designed to suit your face shape and daily routine.",
      items: [
        { name: "Signature Haircut & Blowdry", desc: "Consultation, soothing wash, precision cut, and polished salon finish.", tag: "Unisex" },
        { name: "Layered & Texture Cuts", desc: "Feather, butterfly, wolf, or custom modern layers with natural movement.", tag: "Women" },
        { name: "Men's Grooming & Fade", desc: "Scissor or taper fade haircut paired with beard sculpting & conditioning.", tag: "Men" },
        { name: "Editorial Waves & Styling", desc: "Soft Hollywood waves, sleek straight finish, or occasion-ready blowouts.", tag: "Occasion" }
      ]
    },
    "colour-correction": {
      title: "Colour & Correction",
      intro: "Rich dimensional tones, ammonia-free global colour, and expert tone correction for healthy, luminous hair.",
      items: [
        { name: "Global Hair Colour", desc: "Seamless root-to-tip coverage using salon-grade conditioning pigments.", tag: "Popular" },
        { name: "Highlights & Balayage", desc: "Hand-painted caramel, mocha, honey, and subtle sun-kissed dimension.", tag: "Signature" },
        { name: "Colour Correction", desc: "Thoughtful tonal balancing for brassiness, patchiness, or uneven dye jobs.", tag: "Specialist" },
        { name: "Root Touch-Up & Gloss", desc: "Quick refresh and mirror-shine toning between full colour sessions.", tag: "Maintenance" }
      ]
    },
    "hair-treatments": {
      title: "Hair Treatments",
      intro: "Restorative rituals that smooth frizz, replenish lost keratin and protein, and revive scalp health.",
      items: [
        { name: "Nano Plastia Therapy", desc: "Formaldehyde-free amino smoothing for silky, glassy, manageable hair.", tag: "Bestseller" },
        { name: "Keratin & Protein Infusion", desc: "Deep structural repair that calms humidity frizz and restores softness.", tag: "Repair" },
        { name: "Korean Hair Spa", desc: "Multi-step scalp detox, steam infusion, relaxing massage & hydration mask.", tag: "Wellness" },
        { name: "Bond Repair Ritual", desc: "Targeted bond-building care for chemically treated or colour-damaged strands.", tag: "Intensive" }
      ]
    },
    "beauty-more": {
      title: "Beauty & More",
      intro: "Beyond hair—complete self-care under one roof in Vidyavihar West, Mumbai.",
      items: [
        { name: "Trichoscopy Scalp Analysis", desc: "Diagnostic scalp & follicle imaging to build your custom care plan.", tag: "Diagnostic" },
        { name: "Skincare & Glow Facials", desc: "Hydrating, brightening, and clarifying facials tailored to your skin.", tag: "Skin" },
        { name: "Bridal & Occasion Makeup", desc: "Refined, long-wear makeup artistry for weddings, parties, and shoots.", tag: "Makeup" },
        { name: "Nail Art & Custom Tattoos", desc: "Gel extensions, clean manicures, pedicures, and bespoke fine-line tattoos.", tag: "Studio" }
      ]
    }
  };

  /* ------------------------------------------------------------------------
     1. Sticky Navbar & Active Section Highlighting
     ------------------------------------------------------------------------ */
  const navbar = document.getElementById("navbar");
  const navLinks = Array.from(document.querySelectorAll(".nav-link"));
  const sections = navLinks
    .map((link) => {
      const id = link.getAttribute("href");
      return id && id.startsWith("#") ? document.querySelector(id) : null;
    })
    .filter(Boolean);

  function updateNavbarScroll() {
    if (!navbar) return;
    navbar.classList.toggle("is-scrolled", window.scrollY > 18);
  }

  function updateActiveNavLink() {
    if (!sections.length) return;
    const atBottom =
      window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 24;
    if (atBottom) {
      const lastId = `#${sections[sections.length - 1].id}`;
      navLinks.forEach((link) => {
        link.classList.toggle("is-active", link.getAttribute("href") === lastId);
      });
      return;
    }
    const probeY = window.scrollY + window.innerHeight * 0.36;
    let activeId = `#${sections[0].id}`;
    sections.forEach((sec) => {
      if (sec.offsetTop <= probeY) {
        activeId = `#${sec.id}`;
      }
    });
    navLinks.forEach((link) => {
      link.classList.toggle("is-active", link.getAttribute("href") === activeId);
    });
  }

  window.addEventListener(
    "scroll",
    () => {
      updateNavbarScroll();
      updateActiveNavLink();
    },
    { passive: true }
  );
  updateNavbarScroll();
  updateActiveNavLink();

  /* ------------------------------------------------------------------------
     2. Mobile Navigation Drawer
     ------------------------------------------------------------------------ */
  const menuToggle = document.getElementById("menuToggle");
  const mobileDrawer = document.getElementById("mobileDrawer");

  function setDrawerOpen(open) {
    if (!menuToggle || !mobileDrawer) return;
    menuToggle.setAttribute("aria-expanded", String(open));
    mobileDrawer.classList.toggle("is-open", open);
    mobileDrawer.setAttribute("aria-hidden", String(!open));
  }

  if (menuToggle && mobileDrawer) {
    menuToggle.addEventListener("click", () => {
      const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
      setDrawerOpen(!isOpen);
    });

    mobileDrawer.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setDrawerOpen(false));
    });

    document.addEventListener("click", (e) => {
      if (
        mobileDrawer.classList.contains("is-open") &&
        !mobileDrawer.contains(e.target) &&
        !menuToggle.contains(e.target)
      ) {
        setDrawerOpen(false);
      }
    });
  }

  /* ------------------------------------------------------------------------
     3. Before & After Comparison Slider (Pointer + Touch + Keyboard)
     ------------------------------------------------------------------------ */
  const slider = document.getElementById("baSlider");
  const beforeLabel = slider ? slider.querySelector(".ba-label--before") : null;
  const afterLabel = slider ? slider.querySelector(".ba-label--after") : null;
  const handle = slider ? slider.querySelector(".ba-handle") : null;

  if (slider) {
    let currentPercent = 50;
    let isDragging = false;
    let hasInteracted = false;

    const clamp = (val, min, max) => Math.min(max, Math.max(min, val));

    function renderSlider(percent) {
      currentPercent = clamp(percent, 2, 98);
      slider.style.setProperty("--position", `${currentPercent}%`);
      if (handle) {
        handle.setAttribute("aria-valuenow", String(Math.round(currentPercent)));
      }
      // Fade pill labels gently if divider sweeps right across them
      if (beforeLabel) {
        beforeLabel.style.opacity = currentPercent < 17 ? "0" : "1";
      }
      if (afterLabel) {
        afterLabel.style.opacity = currentPercent > 83 ? "0" : "1";
      }
    }

    function markInteracted() {
      if (!hasInteracted) {
        hasInteracted = true;
        slider.classList.add("has-interacted");
      }
    }

    function getPercentFromClientX(clientX) {
      const rect = slider.getBoundingClientRect();
      if (!rect.width) return 50;
      return ((clientX - rect.left) / rect.width) * 100;
    }

    function onPointerDown(e) {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      isDragging = true;
      markInteracted();
      slider.classList.add("is-dragging");
      slider.setPointerCapture?.(e.pointerId);
      renderSlider(getPercentFromClientX(e.clientX));
    }

    function onPointerMove(e) {
      if (!isDragging) return;
      renderSlider(getPercentFromClientX(e.clientX));
    }

    function onPointerUp(e) {
      if (!isDragging) return;
      isDragging = false;
      slider.classList.remove("is-dragging");
      slider.releasePointerCapture?.(e.pointerId);
    }

    slider.addEventListener("pointerdown", onPointerDown);
    slider.addEventListener("pointermove", onPointerMove);
    slider.addEventListener("pointerup", onPointerUp);
    slider.addEventListener("pointercancel", onPointerUp);

    // Keyboard support for accessibility
    if (handle) {
      handle.addEventListener("keydown", (e) => {
        const step = e.shiftKey ? 10 : 4;
        if (e.key === "ArrowLeft") {
          e.preventDefault();
          markInteracted();
          renderSlider(currentPercent - step);
        } else if (e.key === "ArrowRight") {
          e.preventDefault();
          markInteracted();
          renderSlider(currentPercent + step);
        } else if (e.key === "Home") {
          e.preventDefault();
          markInteracted();
          renderSlider(5);
        } else if (e.key === "End") {
          e.preventDefault();
          markInteracted();
          renderSlider(95);
        }
      });
    }

    // Gentle one-time intro glide when scrolled into view
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!prefersReducedMotion && "IntersectionObserver" in window) {
      let playedHint = false;
      const hintObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting && !playedHint && !hasInteracted) {
              playedHint = true;
              const start = performance.now();
              const duration = 1400;

              function tick(now) {
                if (hasInteracted) return;
                const t = clamp((now - start) / duration, 0, 1);
                // Smooth sine oscillation: 50 -> 34 -> 62 -> 50
                const offset = Math.sin(t * Math.PI * 2) * 14 * (1 - t * 0.25);
                renderSlider(50 - offset);
                if (t < 1) {
                  requestAnimationFrame(tick);
                } else {
                  renderSlider(50);
                }
              }

              setTimeout(() => {
                if (!hasInteracted) requestAnimationFrame(tick);
              }, 350);
              hintObserver.disconnect();
            }
          });
        },
        { threshold: 0.45 }
      );
      hintObserver.observe(slider);
    }

    renderSlider(50);
  }

  /* ------------------------------------------------------------------------
     4. Scroll Reveal Animations
     ------------------------------------------------------------------------ */
  const revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && revealEls.length) {
    const revealObserver = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14, rootMargin: "0px 0px -40px 0px" }
    );
    revealEls.forEach((el) => revealObserver.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }

  /* ------------------------------------------------------------------------
     5. Services Menu & Our Story Modals
     ------------------------------------------------------------------------ */
  const servicesModal = document.getElementById("servicesModal");
  const storyModal = document.getElementById("storyModal");
  const modalTabs = Array.from(document.querySelectorAll(".tab-btn"));
  const menuListEl = document.getElementById("serviceMenuList");
  const menuIntroEl = document.getElementById("serviceMenuIntro");
  const menuBookBtn = document.getElementById("serviceBookBtn");
  let activeModal = null;
  let lastFocusedEl = null;

  function renderServiceCategory(key) {
    const cat = SERVICE_CATALOG[key] || SERVICE_CATALOG["cut-styling"];
    if (!menuListEl) return;

    modalTabs.forEach((btn) => {
      const isMatch = btn.dataset.category === key;
      btn.classList.toggle("is-active", isMatch);
      btn.setAttribute("aria-selected", String(isMatch));
    });

    if (menuIntroEl) menuIntroEl.textContent = cat.intro;
    if (menuBookBtn) {
      const msg = encodeURIComponent(
        `Hi Eternal Luxury Unisex Salon, I would like to enquire and book an appointment for ${cat.title}.`
      );
      menuBookBtn.href = `${WA_BASE}?text=${msg}`;
    }

    menuListEl.innerHTML = cat.items
      .map(
        (item) => `
          <div class="service-menu-row">
            <div>
              <div class="menu-item-name">${item.name}</div>
              <p class="menu-item-desc">${item.desc}</p>
            </div>
            <span class="menu-item-tag">${item.tag}</span>
          </div>
        `
      )
      .join("");
  }

  function openModal(modal, triggerEl) {
    if (!modal) return;
    lastFocusedEl = triggerEl || document.activeElement;
    activeModal = modal;
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    const closeBtn = modal.querySelector(".modal-close");
    if (closeBtn) closeBtn.focus();
  }

  function closeModal() {
    if (!activeModal) return;
    activeModal.classList.remove("is-open");
    activeModal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    activeModal = null;
    if (lastFocusedEl && typeof lastFocusedEl.focus === "function") {
      lastFocusedEl.focus();
    }
  }

  document.querySelectorAll("[data-open-services]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      const cat = btn.dataset.openServices || "cut-styling";
      renderServiceCategory(cat);
      openModal(servicesModal, btn);
    });
  });

  document.querySelectorAll("[data-open-story]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      openModal(storyModal, btn);
    });
  });

  modalTabs.forEach((btn) => {
    btn.addEventListener("click", () => {
      renderServiceCategory(btn.dataset.category);
    });
  });

  document.querySelectorAll(".modal-backdrop").forEach((backdrop) => {
    backdrop.addEventListener("click", (e) => {
      if (e.target === backdrop) closeModal();
    });
  });

  document.querySelectorAll(".modal-close").forEach((btn) => {
    btn.addEventListener("click", closeModal);
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (activeModal) closeModal();
      if (mobileDrawer && mobileDrawer.classList.contains("is-open")) {
        setDrawerOpen(false);
      }
    }
  });
})();
