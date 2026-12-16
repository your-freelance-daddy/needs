/**
 * Local storage and JSON import/export helpers.
 * Opt-in only. Graceful when storage is denied.
 */
(function () {
  const C = () => window.GW_CONFIG;

  function storageAvailable() {
    try {
      const k = "__gw_test__";
      localStorage.setItem(k, "1");
      localStorage.removeItem(k);
      return true;
    } catch {
      return false;
    }
  }

  function isOptIn() {
    if (!storageAvailable()) return false;
    return localStorage.getItem(C().storageOptInKey) === "1";
  }

  function setOptIn(yes) {
    if (!storageAvailable()) return false;
    if (yes) localStorage.setItem(C().storageOptInKey, "1");
    else {
      localStorage.removeItem(C().storageOptInKey);
      localStorage.removeItem(C().storageKey);
    }
    return true;
  }

  function saveProject(project) {
    if (!isOptIn()) return false;
    try {
      const payload = JSON.stringify(project);
      localStorage.setItem(C().storageKey, payload);
      return true;
    } catch {
      return false;
    }
  }

  function loadProject() {
    if (!isOptIn()) return null;
    try {
      const raw = localStorage.getItem(C().storageKey);
      if (!raw) return null;
      return JSON.parse(raw);
    } catch {
      return null;
    }
  }

  function clearProject() {
    if (!storageAvailable()) return;
    localStorage.removeItem(C().storageKey);
  }

  function downloadJson(project, filename) {
    const blob = new Blob([JSON.stringify(project, null, 2)], {
      type: "application/json"
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename || "groundwork-project.json";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  }

  function validateImported(data) {
    if (!data || typeof data !== "object") {
      return { ok: false, error: "schema" };
    }
    if (data.meta && data.meta.schemaVersion != null) {
      const v = Number(data.meta.schemaVersion);
      if (v !== 1 && v !== C().projectSchemaVersion) {
        // accept v1 for now
        if (v > C().projectSchemaVersion) return { ok: false, error: "schema" };
      }
    }
    // Soft check: expect stage objects or empty
    return { ok: true, data };
  }

  async function importFromFile(file) {
    if (!file) return { ok: false, error: "generic" };
    if (file.size > C().maxJsonImportBytes) {
      return { ok: false, error: "size" };
    }
    try {
      const text = await file.text();
      const data = JSON.parse(text);
      return validateImported(data);
    } catch {
      return { ok: false, error: "generic" };
    }
  }

  /** Escape for safe text insertion (not HTML). */
  function escapeText(s) {
    return String(s ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  /** Allow only http/https links. */
  function safeUrl(url) {
    if (!url || typeof url !== "string") return "";
    const t = url.trim();
    if (/^https?:\/\//i.test(t)) return t;
    return "";
  }

  window.GW_STORAGE = {
    storageAvailable,
    isOptIn,
    setOptIn,
    saveProject,
    loadProject,
    clearProject,
    downloadJson,
    importFromFile,
    escapeText,
    safeUrl
  };
})();
