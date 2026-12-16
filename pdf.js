/**
 * Client-side PDF generation with pdf-lib.
 * Embeds Noto Sans for Latin + Cyrillic.
 * Selectable text; no screenshot pages.
 */
(function () {
  const { PDFDocument, rgb, StandardFonts } = PDFLib;

  async function loadFontBytes(url) {
    const res = await fetch(url);
    if (!res.ok) throw new Error("Font load failed");
    return new Uint8Array(await res.arrayBuffer());
  }

  async function loadImageBytes(url) {
    try {
      const res = await fetch(url);
      if (!res.ok) return null;
      return new Uint8Array(await res.arrayBuffer());
    } catch {
      return null;
    }
  }

  function wrapText(text, font, size, maxWidth) {
    const words = String(text || "").split(/\s+/);
    const lines = [];
    let line = "";
    for (const w of words) {
      const test = line ? line + " " + w : w;
      const width = font.widthOfTextAtSize(test, size);
      if (width > maxWidth && line) {
        lines.push(line);
        line = w;
      } else {
        line = test;
      }
    }
    if (line) lines.push(line);
    return lines.length ? lines : [""];
  }

  /**
   * @param {object} opts
   * @param {object} opts.project
   * @param {"listening"|"needs"} opts.docType
   * @param {boolean} opts.isDraft
   * @param {string} opts.lang
   * @param {function} opts.t  translation function
   */
  async function generatePdf(opts) {
    const { project, docType, isDraft, lang, t } = opts;
    const C = window.GW_CONFIG;
    const a = project.stageA || {};
    const b = project.stageB || {};
    const c = project.stageC || {};
    const d = project.stageD || {};
    const e = project.stageE || {};
    const f = project.stageF || {};

    const pdf = await PDFDocument.create();
    // Register fontkit on the document instance for custom TTF embedding
    if (typeof fontkit !== "undefined" && typeof pdf.registerFontkit === "function") {
      pdf.registerFontkit(fontkit);
    }
    const fontBytes = await loadFontBytes(C.assets.fontRegular);
    const fontBoldBytes = await loadFontBytes(C.assets.fontBold);
    const font = await pdf.embedFont(fontBytes);
    const fontBold = await pdf.embedFont(fontBoldBytes);

    let ekolitikaImg = null;
    let numImg = null;
    const ekBytes = await loadImageBytes(C.assets.ekolitikaLogo);
    const numBytes = await loadImageBytes(C.assets.numLogo);
    if (ekBytes) {
      try {
        ekolitikaImg = await pdf.embedPng(ekBytes);
      } catch {
        try {
          ekolitikaImg = await pdf.embedJpg(ekBytes);
        } catch {
          /* skip */
        }
      }
    }
    if (numBytes) {
      try {
        numImg = await pdf.embedPng(numBytes);
      } catch {
        /* skip */
      }
    }

    const pageWidth = 595.28; // A4
    const pageHeight = 841.89;
    const margin = 48;
    const contentWidth = pageWidth - margin * 2;
    const lineH = 14;
    const titleSize = 16;
    const hSize = 12;
    const bodySize = 10;
    const smallSize = 8;

    let page = pdf.addPage([pageWidth, pageHeight]);
    let y = pageHeight - margin;
    let pageNum = 1;

    const dark = rgb(0.1, 0.16, 0.12);
    const muted = rgb(0.35, 0.4, 0.36);
    const primary = rgb(0.18, 0.42, 0.23);
    const lineColor = rgb(0.8, 0.84, 0.8);

    function newPage() {
      page = pdf.addPage([pageWidth, pageHeight]);
      y = pageHeight - margin;
      pageNum += 1;
      // footer later
    }

    function ensureSpace(needed) {
      if (y - needed < margin + 30) {
        drawFooter();
        newPage();
      }
    }

    function drawFooter() {
      const label = `${t("pdfPage")} ${pageNum}`;
      page.drawText(label, {
        x: margin,
        y: 24,
        size: smallSize,
        font,
        color: muted
      });
      page.drawText(C.appName, {
        x: pageWidth - margin - font.widthOfTextAtSize(C.appName, smallSize),
        y: 24,
        size: smallSize,
        font,
        color: muted
      });
    }

    function drawLine() {
      page.drawLine({
        start: { x: margin, y },
        end: { x: pageWidth - margin, y },
        thickness: 0.5,
        color: lineColor
      });
      y -= 12;
    }

    function addTitle(text, size = titleSize) {
      ensureSpace(size + 20);
      const lines = wrapText(text, fontBold, size, contentWidth);
      for (const ln of lines) {
        page.drawText(ln, { x: margin, y: y - size, size, font: fontBold, color: dark });
        y -= size + 4;
      }
      y -= 6;
    }

    function addHeading(text) {
      ensureSpace(hSize + 16);
      y -= 4;
      page.drawText(text, {
        x: margin,
        y: y - hSize,
        size: hSize,
        font: fontBold,
        color: primary
      });
      y -= hSize + 8;
    }

    function addPara(text, opts = {}) {
      if (!text || !String(text).trim()) return;
      const size = opts.size || bodySize;
      const f = opts.bold ? fontBold : font;
      const color = opts.muted ? muted : dark;
      const lines = wrapText(String(text), f, size, contentWidth);
      for (const ln of lines) {
        ensureSpace(size + 4);
        page.drawText(ln, { x: margin, y: y - size, size, font: f, color });
        y -= size + 3;
      }
      y -= 4;
    }

    function addKeyValue(key, value) {
      if (!value || !String(value).trim()) return;
      ensureSpace(bodySize * 2 + 8);
      page.drawText(key, {
        x: margin,
        y: y - bodySize,
        size: bodySize,
        font: fontBold,
        color: dark
      });
      y -= bodySize + 2;
      addPara(value);
    }

    function addBullet(text) {
      if (!text || !String(text).trim()) return;
      const prefix = "• ";
      const lines = wrapText(prefix + String(text), font, bodySize, contentWidth);
      for (let i = 0; i < lines.length; i++) {
        ensureSpace(bodySize + 4);
        page.drawText(lines[i], {
          x: margin,
          y: y - bodySize,
          size: bodySize,
          font,
          color: dark
        });
        y -= bodySize + 3;
      }
      y -= 2;
    }

    // —— Cover ——
    addTitle(
      docType === "listening" ? t("exportListeningPlan") : t("exportNeedsBrief")
    );
    if (isDraft) {
      addPara(t("exportDraftLabel"), { muted: true, size: 9 });
    }
    if (project.meta && project.meta.isExample) {
      addPara(project.meta.exampleLabel || "FICTIONAL EXAMPLE", {
        muted: true,
        size: 9
      });
    }

    y -= 8;
    if (a.projectTitle) addPara(a.projectTitle, { bold: true, size: 13 });
    if (a.teamName) addPara(a.teamName, { muted: true });
    if (a.community) addKeyValue(t("community"), a.community);
    if (a.location) addKeyValue(t("location"), a.location);

    y -= 8;
    drawLine();

    // Logos on cover
    if (ekolitikaImg || numImg) {
      ensureSpace(70);
      let lx = margin;
      if (ekolitikaImg) {
        const h = 40;
        const w = (ekolitikaImg.width / ekolitikaImg.height) * h;
        page.drawImage(ekolitikaImg, { x: lx, y: y - h, width: w, height: h });
        page.drawText("Creator", {
          x: lx,
          y: y - h - 12,
          size: 7,
          font,
          color: muted
        });
        lx += w + 24;
      }
      if (numImg) {
        const h = 24;
        const w = (numImg.width / numImg.height) * h;
        page.drawImage(numImg, { x: lx, y: y - h - 8, width: w, height: h });
        page.drawText("Inspiration", {
          x: lx,
          y: y - h - 20,
          size: 7,
          font,
          color: muted
        });
      }
      y -= 70;
    }

    addPara(C.toolCredit, { size: 9, muted: true });
    addPara(C.primaryCredit, { size: 9, muted: true });
    addPara(t("pdfPreparedBy"), { size: 9, muted: true });

    // —— Summary ——
    drawFooter();
    newPage();
    addHeading(t("pdfSummary"));
    if (a.concern) addKeyValue(t("concern"), a.concern);
    if (a.proposedSolution)
      addKeyValue(t("proposedSolution"), a.proposedSolution);
    if ((a.questions || []).length) {
      addPara(t("questions"), { bold: true });
      a.questions.forEach((q) => addBullet(q));
    }

    // —— Context ——
    addHeading(t("pdfContext"));
    if (a.prompt) addKeyValue(t("prompt"), a.prompt);
    if (a.known) addKeyValue(t("known"), a.known);
    if (a.assumed) addKeyValue(t("assumed"), a.assumed);

    // —— Methods & participation ——
    addHeading(t("pdfMethods"));
    if (d.researchPurpose) addKeyValue(t("researchPurpose"), d.researchPurpose);
    if (d.encounterFormat) addKeyValue(t("encounterFormat"), d.encounterFormat);
    if (d.setting) {
      const map = {
        in_person: t("settingInPerson"),
        remote: t("settingRemote"),
        mixed: t("settingMixed")
      };
      addKeyValue(t("setting"), map[d.setting] || d.setting);
    }
    if (d.languageAccess) addKeyValue(t("languageAccess"), d.languageAccess);
    if (d.childrenInvolved === "yes" || d.sensitiveSubject === "yes") {
      addPara(t("safeguardingNote"), { size: 9, muted: true });
    }
    if ((d.selectedQuestions || []).length) {
      addPara(t("selectedQuestions"), { bold: true });
      d.selectedQuestions.forEach((q) => addBullet(q));
    }
    if ((c.perspectives || []).length) {
      addPara(t("participationPlan"), { bold: true });
      c.perspectives.forEach((p) => {
        addBullet(
          `${p.perspective || "—"} — ${p.status || ""} — ${p.methodIntended || ""}`
        );
      });
    }

    // —— Strengths ——
    addHeading(t("pdfStrengths"));
    (b.strengths || []).forEach((s) => addBullet(typeof s === "string" ? s : s.label || ""));
    (b.initiatives || []).forEach((s) =>
      addBullet(typeof s === "string" ? s : s.label || "")
    );
    if ((b.sources || []).length) {
      addPara(t("sourcesTitle"), { bold: true });
      b.sources.forEach((s) => {
        const date = s.dateUnknown || !s.date ? t("dateUnknown") : s.date;
        addBullet(`${s.title || "—"} (${date})`);
        if (s.limitations) addPara("  " + s.limitations, { size: 9, muted: true });
      });
    }

    // —— Findings (needs brief or when evidence exists) ——
    if (docType === "needs" || (e.notes || []).length) {
      addHeading(t("pdfFindings"));
      if (!(e.notes || []).length) {
        addPara(t("exportDraftLabel"), { muted: true });
      } else {
        e.notes.forEach((n) => {
          ensureSpace(60);
          addPara(
            `${n.id || ""} · ${n.dateUnknown || !n.date ? t("dateUnknown") : n.date} · ${n.method || ""}`,
            { size: 9, muted: true }
          );
          if (n.participantDesc) addPara(n.participantDesc, { size: 9, muted: true });
          addPara(n.reported || "");
          if (n.interpretation)
            addPara(`${t("interpretation")}: ${n.interpretation}`, { size: 9 });
          if (n.alternatives)
            addPara(`${t("alternatives")}: ${n.alternatives}`, {
              size: 9,
              muted: true
            });
          if (n.themeTags) addPara(`${t("themeTags")}: ${n.themeTags}`, { size: 9 });
          y -= 4;
        });
      }
    }

    // —— Differences ——
    addHeading(t("pdfDifferences"));
    addPara(
      "Accounts that differ are retained. Single or limited sources are noted as such. This document does not certify completeness.",
      { size: 9, muted: true }
    );
    (e.notes || []).forEach((n) => {
      if (n.openQuestions) addBullet(`${n.id}: ${n.openQuestions}`);
    });

    // —— Responses ——
    addHeading(t("pdfResponses"));
    if (f.considerations) {
      const cons = f.considerations;
      if (cons.connection) addKeyValue(t("considerConnection"), cons.connection);
      if (cons.people) addKeyValue(t("considerPeople"), cons.people);
      if (cons.existing) addKeyValue(t("considerExisting"), cons.existing);
      if (cons.resources) addKeyValue(t("considerResources"), cons.resources);
      if (cons.risks) addKeyValue(t("considerRisks"), cons.risks);
      if (cons.checkFirst) addKeyValue(t("considerCheckFirst"), cons.checkFirst);
    }

    // —— Next steps ——
    addHeading(t("pdfNext"));
    (f.nextSteps || []).forEach((ns) => {
      addBullet(ns.action || "");
      if (ns.responsible || ns.timing) {
        addPara(
          [ns.responsible, ns.timing].filter(Boolean).join(" · "),
          { size: 9, muted: true }
        );
      }
    });

    // —— Share back ——
    addHeading(t("pdfShare"));
    (f.nextSteps || []).forEach((ns) => {
      if (ns.shareBack) addBullet(ns.shareBack);
    });
    if (d.kitClosing) addPara(d.kitClosing);

    // —— Appendix ——
    if ((e.notes || []).length) {
      addHeading(t("pdfAppendix"));
      e.notes.forEach((n) => {
        addPara(
          `${n.id} | ${n.paraphraseOrQuote || ""} | tags: ${n.themeTags || "—"}`,
          { size: 9 }
        );
      });
    }

    // —— Attribution ——
    y -= 10;
    drawLine();
    addHeading(t("pdfToolOrigin"));
    addPara(C.toolCredit, { size: 9 });
    addPara(C.primaryCredit, { size: 9 });
    addPara(C.disclaimer, { size: 8, muted: true });

    drawFooter();

    const bytes = await pdf.save();
    return bytes;
  }

  function downloadPdfBytes(bytes, filename) {
    const blob = new Blob([bytes], { type: "application/pdf" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename || "groundwork-document.pdf";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 3000);
  }

  window.GW_PDF = { generatePdf, downloadPdfBytes };
})();
