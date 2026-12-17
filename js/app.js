/**
 * Main application controller for Beyond the Scrubs.
 * Handles navigation tabs, Home 3-column grid, Career detail view,
 * Professional Spotlight, Collapsible Q&A accordions, and Edit Mode wiring.
 */
(function () {
  "use strict";

  const cfg = window.SITE_CONFIG;
  const ds = window.DataService;
  const ed = window.TemplateEditor;

  let siteData = null;
  let activeRoute = "home";
  let editMode = ed.isEditMode();

  const els = {
    siteTitle: document.getElementById("site-title"),
    footerBrand: document.getElementById("footer-brand"),
    footerYear: document.getElementById("footer-year"),
    brandLink: document.getElementById("brand-link"),
    navToggle: document.getElementById("nav-toggle"),
    mainNav: document.getElementById("main-nav"),
    dataSourceBadge: document.getElementById("data-source-badge"),
    editToolbar: document.getElementById("edit-toolbar"),
    homeView: document.getElementById("home-view"),
    careerView: document.getElementById("career-view"),
    homeHeadline: document.getElementById("home-headline"),
    homeOverview: document.getElementById("home-overview"),
    homeHeroImg: document.getElementById("home-hero-img"),
    careerCardsGrid: document.getElementById("career-cards-grid"),
    careerTitle: document.getElementById("career-title"),
    careerPills: document.getElementById("career-pills"),
    careerDetailedOverview: document.getElementById("career-detailed-overview"),
    careerImage: document.getElementById("career-image"),
    proAvatar: document.getElementById("pro-avatar"),
    proName: document.getElementById("pro-name"),
    proWorkplace: document.getElementById("pro-workplace"),
    proExperience: document.getElementById("pro-experience"),
    proBio: document.getElementById("pro-bio"),
    qaList: document.getElementById("qa-list"),
    btnExpandAll: document.getElementById("btn-expand-all"),
    btnCollapseAll: document.getElementById("btn-collapse-all"),
    btnAddQa: document.getElementById("btn-add-qa"),
    btnDeleteCareer: document.getElementById("btn-delete-career"),
    btnAddCareer: document.getElementById("btn-add-career"),
    btnDownloadJson: document.getElementById("btn-download-json"),
    btnResetDraft: document.getElementById("btn-reset-draft"),
    btnExitEdit: document.getElementById("btn-exit-edit"),
    btnToggleEdit: document.getElementById("btn-toggle-edit")
  };

  function getInitials(name) {
    const cleaned = (name || "MD").replace(/^(Dr\.|Ms\.|Mr\.)\s+/i, "");
    const parts = cleaned.split(/[\s,]+/).filter(Boolean);
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return cleaned.slice(0, 2).toUpperCase();
  }

  function persistDraft() {
    ds.saveDraft(siteData);
    els.dataSourceBadge.textContent = "Source: Browser Draft (Unsaved)";
  }

  function syncEditUi() {
    document.body.classList.toggle("edit-mode", editMode);
    els.editToolbar.classList.toggle("hidden", !editMode);
    els.btnAddQa.classList.toggle("hidden", !editMode);
    els.btnDeleteCareer.classList.toggle("hidden", !editMode);
    els.btnToggleEdit.textContent = editMode ? "Editing Active" : "Customize / Edit Template";
  }

  function renderBrand() {
    els.siteTitle.textContent = siteData.siteTitle;
    els.footerBrand.textContent = siteData.siteTitle;
    document.title = `${siteData.siteTitle} — Medical Career Exploration`;

    if (editMode) {
      ed.makeEditable(els.siteTitle, (val) => {
        if (val) {
          siteData.siteTitle = val;
          els.footerBrand.textContent = val;
          document.title = `${val} — Medical Career Exploration`;
          persistDraft();
        }
      }, false);
    } else {
      els.siteTitle.removeAttribute("contenteditable");
    }
  }

  function renderNav() {
    els.mainNav.innerHTML = "";

    const tabs = [
      { id: "home", title: "Home" },
      ...siteData.careers.map((c) => ({ id: c.id, title: c.title }))
    ];

    tabs.forEach((tab) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `nav-tab${activeRoute === tab.id ? " active" : ""}`;
      btn.textContent = tab.title;
      btn.addEventListener("click", () => {
        navigateTo(tab.id);
        els.mainNav.classList.remove("open");
        els.navToggle.setAttribute("aria-expanded", "false");
      });
      els.mainNav.appendChild(btn);
    });
  }

  function renderHome() {
    els.homeView.classList.remove("hidden");
    els.careerView.classList.add("hidden");

    els.homeHeadline.textContent = siteData.home.headline;
    els.homeOverview.textContent = siteData.home.overview;
    els.homeHeroImg.src = siteData.home.heroImage;
    els.homeHeroImg.onerror = () => {
      els.homeHeroImg.src = cfg.defaultCareerImage;
    };

    if (editMode) {
      ed.makeEditable(els.homeHeadline, (val) => {
        if (val) {
          siteData.home.headline = val;
          persistDraft();
        }
      }, false);
      ed.makeEditable(els.homeOverview, (val) => {
        siteData.home.overview = val;
        persistDraft();
      }, true);
    } else {
      els.homeHeadline.removeAttribute("contenteditable");
      els.homeOverview.removeAttribute("contenteditable");
    }

    // Render 3-column career cards dynamically (matches nav tabs excluding Home)
    els.careerCardsGrid.innerHTML = "";
    siteData.careers.forEach((career) => {
      const card = document.createElement("article");
      card.className = "career-card";
      card.tabIndex = 0;

      const body = document.createElement("div");
      const titleEl = document.createElement("h3");
      titleEl.textContent = career.title;
      const descEl = document.createElement("p");
      descEl.textContent = career.shortOverview;
      body.appendChild(titleEl);
      body.appendChild(descEl);

      const hint = document.createElement("span");
      hint.className = "card-link-hint";
      hint.textContent = "Explore Career →";

      card.appendChild(body);
      card.appendChild(hint);

      if (editMode) {
        ed.makeEditable(titleEl, (val) => {
          if (val) {
            career.title = val;
            renderNav();
            persistDraft();
          }
        }, false);
        ed.makeEditable(descEl, (val) => {
          career.shortOverview = val;
          persistDraft();
        }, true);

        // In Edit Mode, only navigate when clicking the "Explore Career" hint
        hint.addEventListener("click", (e) => {
          e.stopPropagation();
          navigateTo(career.id);
        });
      } else {
        card.addEventListener("click", () => navigateTo(career.id));
        card.addEventListener("keydown", (e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            navigateTo(career.id);
          }
        });
      }

      els.careerCardsGrid.appendChild(card);
    });

    if (editMode) {
      const addCard = document.createElement("button");
      addCard.type = "button";
      addCard.className = "career-card career-card-add";
      addCard.textContent = "+ Add New Career Tab";
      addCard.addEventListener("click", handleAddCareer);
      els.careerCardsGrid.appendChild(addCard);
    }
  }

  function renderCareer(careerId) {
    const career = siteData.careers.find((c) => c.id === careerId);
    if (!career) {
      navigateTo("home");
      return;
    }

    els.homeView.classList.add("hidden");
    els.careerView.classList.remove("hidden");

    els.careerTitle.textContent = career.title;
    els.careerImage.src = career.image || cfg.defaultCareerImage;
    els.careerImage.alt = `${career.title} illustration`;
    els.careerImage.onerror = () => {
      els.careerImage.src = cfg.defaultCareerImage;
    };

    // At-a-glance pills
    els.careerPills.innerHTML = "";
    [
      { key: "education", label: career.education },
      { key: "setting", label: career.setting },
      { key: "focus", label: career.focus }
    ].forEach((pillInfo) => {
      const pill = document.createElement("span");
      pill.className = "glance-pill";
      pill.textContent = pillInfo.label;
      if (editMode) {
        ed.makeEditable(pill, (val) => {
          if (val) {
            career[pillInfo.key] = val;
            persistDraft();
          }
        }, false);
      }
      els.careerPills.appendChild(pill);
    });

    // Detailed overview paragraphs
    els.careerDetailedOverview.innerHTML = "";
    const paragraphs = (career.detailedOverview || "").split(/\n\s*\n/);
    paragraphs.forEach((pText) => {
      const p = document.createElement("p");
      p.textContent = pText.trim();
      els.careerDetailedOverview.appendChild(p);
    });

    if (editMode) {
      ed.makeEditable(els.careerTitle, (val) => {
        if (val) {
          career.title = val;
          renderNav();
          persistDraft();
        }
      }, false);
      ed.makeEditable(els.careerDetailedOverview, (val) => {
        career.detailedOverview = val;
        persistDraft();
      }, true);
    } else {
      els.careerTitle.removeAttribute("contenteditable");
      els.careerDetailedOverview.removeAttribute("contenteditable");
    }

    // Professional Spotlight
    const pro = career.professional || {};
    els.proAvatar.textContent = getInitials(pro.name);
    els.proName.textContent = pro.name || "";
    els.proWorkplace.textContent = pro.workplace || "";
    els.proExperience.textContent = pro.experience || "";
    els.proBio.textContent = pro.bio || "";

    if (editMode) {
      ed.makeEditable(els.proName, (val) => {
        career.professional.name = val;
        els.proAvatar.textContent = getInitials(val);
        persistDraft();
      }, false);
      ed.makeEditable(els.proWorkplace, (val) => {
        career.professional.workplace = val;
        persistDraft();
      }, false);
      ed.makeEditable(els.proExperience, (val) => {
        career.professional.experience = val;
        persistDraft();
      }, false);
      ed.makeEditable(els.proBio, (val) => {
        career.professional.bio = val;
        persistDraft();
      }, true);
    } else {
      [els.proName, els.proWorkplace, els.proExperience, els.proBio].forEach((el) =>
        el.removeAttribute("contenteditable")
      );
    }

    // Collapsible Q&A List (Pic 2 + Pic 3)
    renderQaList(career);
  }

  function renderQaList(career) {
    els.qaList.innerHTML = "";
    (career.qa || []).forEach((item, idx) => {
      const card = document.createElement("div");
      card.className = "qa-card";

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "qa-question-row";
      btn.setAttribute("aria-expanded", "false");

      const qText = document.createElement("span");
      qText.textContent = item.question;

      const icon = document.createElement("span");
      icon.className = "qa-toggle-icon";
      icon.textContent = "+";
      icon.setAttribute("aria-hidden", "true");

      btn.appendChild(qText);
      btn.appendChild(icon);

      const panel = document.createElement("div");
      panel.className = "qa-answer-panel";

      const aText = document.createElement("div");
      aText.textContent = item.answer;
      panel.appendChild(aText);

      const setOpen = (open) => {
        card.classList.toggle("open", open);
        btn.setAttribute("aria-expanded", String(open));
        icon.textContent = open ? "−" : "+";
      };

      btn.addEventListener("click", (e) => {
        if (editMode && e.target === qText) return;
        setOpen(!card.classList.contains("open"));
      });

      if (editMode) {
        setOpen(true); // Open in edit mode so students can edit answers easily
        ed.makeEditable(qText, (val) => {
          if (val) {
            item.question = val;
            persistDraft();
          }
        }, false);
        ed.makeEditable(aText, (val) => {
          item.answer = val;
          persistDraft();
        }, true);

        const actionRow = document.createElement("div");
        actionRow.className = "qa-edit-actions";
        const delBtn = document.createElement("button");
        delBtn.type = "button";
        delBtn.className = "btn btn-danger-ghost btn-sm";
        delBtn.textContent = "Remove Question";
        delBtn.addEventListener("click", () => {
          career.qa.splice(idx, 1);
          persistDraft();
          renderQaList(career);
        });
        actionRow.appendChild(delBtn);
        panel.appendChild(actionRow);
      }

      card.appendChild(btn);
      card.appendChild(panel);
      els.qaList.appendChild(card);
    });
  }

  function setAllQa(open) {
    els.qaList.querySelectorAll(".qa-card").forEach((card) => {
      card.classList.toggle("open", open);
      const btn = card.querySelector(".qa-question-row");
      const icon = card.querySelector(".qa-toggle-icon");
      if (btn) btn.setAttribute("aria-expanded", String(open));
      if (icon) icon.textContent = open ? "−" : "+";
    });
  }

  function navigateTo(routeId) {
    activeRoute = routeId || "home";
    window.location.hash = activeRoute;
    renderNav();
    if (activeRoute === "home") {
      renderHome();
    } else {
      renderCareer(activeRoute);
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleAddCareer() {
    const title = prompt("Enter the new medical career name (e.g., Physical Therapist):");
    if (!title || !title.trim()) return;
    const newCareer = ed.createBlankCareer(title, siteData.careers);
    siteData.careers.push(newCareer);
    persistDraft();
    navigateTo(newCareer.id);
  }

  function wireControls() {
    els.brandLink.addEventListener("click", (e) => {
      e.preventDefault();
      navigateTo("home");
    });

    els.navToggle.addEventListener("click", () => {
      const isOpen = els.mainNav.classList.toggle("open");
      els.navToggle.setAttribute("aria-expanded", String(isOpen));
    });

    els.btnExpandAll.addEventListener("click", () => setAllQa(true));
    els.btnCollapseAll.addEventListener("click", () => setAllQa(false));

    els.btnAddQa.addEventListener("click", () => {
      const career = siteData.careers.find((c) => c.id === activeRoute);
      if (!career) return;
      career.qa.push({
        question: "New Question (click to edit)",
        answer: "Professional's answer (click to edit)."
      });
      persistDraft();
      renderQaList(career);
    });

    els.btnDeleteCareer.addEventListener("click", () => {
      if (siteData.careers.length <= 1) {
        alert("At least one career must remain on the site.");
        return;
      }
      const career = siteData.careers.find((c) => c.id === activeRoute);
      if (!career || !confirm(`Remove "${career.title}" tab and card?`)) return;
      siteData.careers = siteData.careers.filter((c) => c.id !== activeRoute);
      persistDraft();
      navigateTo("home");
    });

    els.btnAddCareer.addEventListener("click", handleAddCareer);
    els.btnDownloadJson.addEventListener("click", () => ds.downloadCareersJson(siteData));

    els.btnResetDraft.addEventListener("click", async () => {
      if (!confirm("Discard your browser draft edits and reload the published data?")) return;
      ds.clearDraft();
      const loaded = await ds.loadSiteData(false);
      siteData = loaded.data;
      els.dataSourceBadge.textContent = `Source: ${loaded.source}`;
      renderBrand();
      navigateTo("home");
    });

    els.btnExitEdit.addEventListener("click", () => {
      editMode = false;
      ed.setEditMode(false);
      syncEditUi();
      navigateTo(activeRoute);
    });

    els.btnToggleEdit.addEventListener("click", () => {
      editMode = !editMode;
      ed.setEditMode(editMode);
      syncEditUi();
      renderBrand();
      navigateTo(activeRoute);
    });

    window.addEventListener("hashchange", () => {
      const hash = window.location.hash.replace(/^#/, "") || "home";
      if (hash !== activeRoute) {
        navigateTo(hash);
      }
    });
  }

  async function init() {
    els.footerYear.textContent = new Date().getFullYear();
    syncEditUi();
    wireControls();

    try {
      const loaded = await ds.loadSiteData(editMode);
      siteData = loaded.data;
      els.dataSourceBadge.textContent = `Source: ${loaded.source}`;
      renderBrand();

      const initialHash = window.location.hash.replace(/^#/, "") || "home";
      navigateTo(initialHash);
    } catch (err) {
      console.error(err);
      els.homeHeadline.textContent = "Unable to load career data";
      els.homeOverview.textContent = "Please open this site using a local web server (e.g., python -m http.server 8000) or a web host like Netlify Drop / GitHub Pages.";
    }
  }

  init();
})();
