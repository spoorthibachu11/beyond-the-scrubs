/**
 * Data loading, Google Sheets CSV parsing, and local draft persistence.
 */
window.DataService = (function () {
  "use strict";

  const cfg = window.SITE_CONFIG;

  /**
   * Parse RFC-4180 style CSV text into a 2D array of strings.
   */
  function parseCsv(text) {
    const rows = [];
    let row = [];
    let field = "";
    let inQuotes = false;

    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      const next = text[i + 1];

      if (inQuotes) {
        if (ch === '"' && next === '"') {
          field += '"';
          i++;
        } else if (ch === '"') {
          inQuotes = false;
        } else {
          field += ch;
        }
      } else {
        if (ch === '"') {
          inQuotes = true;
        } else if (ch === ",") {
          row.push(field.trim());
          field = "";
        } else if (ch === "\r" && next === "\n") {
          row.push(field.trim());
          rows.push(row);
          row = [];
          field = "";
          i++;
        } else if (ch === "\n" || ch === "\r") {
          row.push(field.trim());
          rows.push(row);
          row = [];
          field = "";
        } else {
          field += ch;
        }
      }
    }
    if (field.length > 0 || row.length > 0) {
      row.push(field.trim());
      rows.push(row);
    }
    return rows;
  }

  /**
   * Convert parsed Google Sheet rows into the site's JSON structure,
   * merging onto local fallback metadata for siteTitle/home.
   */
  function rowsToCareers(rows, baseData) {
    if (!rows || rows.length < 2) return null;
    const headers = rows[0].map((h) => h.toLowerCase());
    const idx = (name) => headers.indexOf(name);

    const careerMap = new Map();
    for (let r = 1; r < rows.length; r++) {
      const cols = rows[r];
      const id = (cols[idx("career_id")] || "").trim();
      if (!id) continue;

      if (!careerMap.has(id)) {
        careerMap.set(id, {
          id,
          title: cols[idx("title")] || id,
          shortOverview: cols[idx("short_overview")] || "",
          detailedOverview: cols[idx("detailed_overview")] || "",
          education: cols[idx("education")] || "Healthcare Degree",
          setting: cols[idx("setting")] || "Clinical Setting",
          focus: cols[idx("focus")] || "Patient Care",
          image: cols[idx("image")] || cfg.defaultCareerImage,
          professional: {
            name: cols[idx("pro_name")] || "Guest Healthcare Professional",
            workplace: cols[idx("pro_workplace")] || "Local Medical Center",
            experience: cols[idx("pro_experience")] || "",
            bio: cols[idx("pro_bio")] || ""
          },
          qa: []
        });
      }

      const q = (cols[idx("question")] || "").trim();
      const a = (cols[idx("answer")] || "").trim();
      if (q) {
        careerMap.get(id).qa.push({ question: q, answer: a });
      }
    }

    if (careerMap.size === 0) return null;
    return {
      siteTitle: baseData.siteTitle,
      home: baseData.home,
      careers: Array.from(careerMap.values())
    };
  }

  function getDraft() {
    try {
      const raw = localStorage.getItem(cfg.draftStorageKey);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  function saveDraft(data) {
    try {
      localStorage.setItem(cfg.draftStorageKey, JSON.stringify(data));
    } catch (err) {
      console.warn("Could not save draft to localStorage:", err);
    }
  }

  function clearDraft() {
    localStorage.removeItem(cfg.draftStorageKey);
  }

  function downloadCareersJson(data) {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "careers.json";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  /**
   * Load site data with priority:
   * 1. Active browser draft (when in Edit Mode or saved draft exists)
   * 2. Optional Google Sheet CSV (with automatic fallback to local JSON)
   * 3. Local data/careers.json
   */
  async function loadSiteData(preferDraft) {
    const draft = getDraft();
    if (preferDraft && draft) {
      return { data: draft, source: "Browser Draft (Edit Mode)" };
    }

    const res = await fetch(`${cfg.localDataPath}?t=${Date.now()}`, { cache: "no-store" });
    if (!res.ok) {
      throw new Error(`Failed to load ${cfg.localDataPath}: ${res.status}`);
    }
    const localData = await res.json();

    if (cfg.googleSheetCsvUrl && cfg.googleSheetCsvUrl.trim() !== "") {
      try {
        const sheetRes = await fetch(cfg.googleSheetCsvUrl, { cache: "no-store" });
        if (sheetRes.ok) {
          const csvText = await sheetRes.text();
          const parsed = rowsToCareers(parseCsv(csvText), localData);
          if (parsed) {
            return { data: parsed, source: "Google Sheet (Live)" };
          }
        }
      } catch (err) {
        console.warn("Google Sheet unreachable, using local careers.json fallback:", err);
      }
    }

    if (draft) {
      return { data: draft, source: "Browser Draft" };
    }

    return { data: localData, source: "Local JSON" };
  }

  return {
    loadSiteData,
    saveDraft,
    clearDraft,
    downloadCareersJson
  };
})();
