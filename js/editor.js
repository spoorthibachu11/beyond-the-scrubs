/**
 * Visual Template Edit Mode (?edit=1) for live in-browser editing and JSON export.
 */
window.TemplateEditor = (function () {
  "use strict";

  const EDIT_SESSION_KEY = "bts_edit_mode";

  function isEditMode() {
    const params = new URLSearchParams(window.location.search);
    if (params.get("edit") === "1") {
      sessionStorage.setItem(EDIT_SESSION_KEY, "1");
      return true;
    }
    if (params.get("edit") === "0") {
      sessionStorage.removeItem(EDIT_SESSION_KEY);
      return false;
    }
    return sessionStorage.getItem(EDIT_SESSION_KEY) === "1";
  }

  function setEditMode(enabled) {
    if (enabled) {
      sessionStorage.setItem(EDIT_SESSION_KEY, "1");
    } else {
      sessionStorage.removeItem(EDIT_SESSION_KEY);
    }
  }

  /**
   * Bind an element for inline editing and persist changes via onCommit(newText).
   */
  function makeEditable(el, onCommit, multiline) {
    if (!el) return;
    el.setAttribute("contenteditable", "true");
    el.setAttribute("spellcheck", "true");

    el.onkeydown = (e) => {
      if (!multiline && e.key === "Enter") {
        e.preventDefault();
        el.blur();
      }
    };

    el.onblur = () => {
      const value = multiline ? el.innerText.trim() : el.textContent.trim();
      onCommit(value);
    };
  }

  function createSlug(title, existingCareers) {
    const base = title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "new-career";
    let slug = base;
    let count = 2;
    while (existingCareers.some((c) => c.id === slug)) {
      slug = `${base}-${count++}`;
    }
    return slug;
  }

  function createBlankCareer(title, existingCareers) {
    return {
      id: createSlug(title, existingCareers),
      title: title.trim(),
      shortOverview: "Click to edit this short career summary for the Home page.",
      detailedOverview: "Click to write a detailed overview of this medical profession, daily responsibilities, and why it matters.",
      education: "Degree / Certification",
      setting: "Hospital / Clinic",
      focus: "Patient Care",
      image: window.SITE_CONFIG.defaultCareerImage,
      professional: {
        name: "Dr. First Last, Credentials",
        workplace: "Hospital or Clinic Name",
        experience: "Years of Experience",
        bio: "Click to add a short bio about the professional who answered these questions."
      },
      qa: [
        {
          question: "What does a typical day look like in this role?",
          answer: "Click to enter the professional's answer here."
        }
      ]
    };
  }

  return {
    isEditMode,
    setEditMode,
    makeEditable,
    createBlankCareer
  };
})();
