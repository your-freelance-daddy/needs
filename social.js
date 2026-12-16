/**
 * Optional social media image via canvas (1080×1350).
 * No research notes or private details.
 */
(function () {
  async function loadImage(src) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = src;
    });
  }

  /**
   * @param {object} opts
   * @param {string} opts.purpose
   * @param {string} [opts.orgName]
   * @param {boolean} opts.hideOrg
   * @param {string} opts.lang
   */
  async function generateSocialImage(opts) {
    const C = window.GW_CONFIG;
    const w = C.socialImage.width;
    const h = C.socialImage.height;
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");

    // Background
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, "#eef5ee");
    grad.addColorStop(1, "#f8f9f3");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Soft accent bar
    ctx.fillStyle = "#2f6b3a";
    ctx.fillRect(0, 0, w, 12);

    // Tool name
    ctx.fillStyle = "#1a2a1c";
    ctx.font = "700 64px system-ui, sans-serif";
    ctx.fillText(C.appName, 72, 140);

    // Purpose
    ctx.fillStyle = "#2f6b3a";
    ctx.font = "500 40px system-ui, sans-serif";
    const purpose = opts.purpose || "";
    wrapCanvasText(ctx, purpose, 72, 220, w - 144, 52);

    // Optional org
    let yAfter = 360;
    if (!opts.hideOrg && opts.orgName) {
      ctx.fillStyle = "#4a5c4e";
      ctx.font = "400 32px system-ui, sans-serif";
      wrapCanvasText(ctx, opts.orgName, 72, 340, w - 144, 40);
      yAfter = 420;
    }

    // Divider
    ctx.strokeStyle = "#d0d8d0";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(72, yAfter);
    ctx.lineTo(w - 72, yAfter);
    ctx.stroke();

    // Attribution
    ctx.fillStyle = "#4a5c4e";
    ctx.font = "400 26px system-ui, sans-serif";
    const credit = "Created and designed by EKOLiTiKA, inspired by NUM.";
    wrapCanvasText(ctx, credit, 72, yAfter + 50, w - 144, 34);

    // Logos
    try {
      const ek = await loadImage(C.assets.ekolitikaLogo);
      const num = await loadImage(C.assets.numLogo);
      const ekH = 90;
      const ekW = (ek.width / ek.height) * ekH;
      const numH = 50;
      const numW = (num.width / num.height) * numH;
      const baseY = h - 160;
      ctx.drawImage(ek, 72, baseY, ekW, ekH);
      ctx.fillStyle = "#6a7a6c";
      ctx.font = "500 18px system-ui, sans-serif";
      ctx.fillText("Creator", 72, baseY + ekH + 22);
      ctx.drawImage(num, 72 + ekW + 48, baseY + (ekH - numH) / 2, numW, numH);
      ctx.fillText("Inspiration", 72 + ekW + 48, baseY + ekH + 22);
    } catch {
      // logos optional for image
    }

    // Bottom bar
    ctx.fillStyle = "#2f6b3a";
    ctx.fillRect(0, h - 12, w, 12);

    return new Promise((resolve) => {
      canvas.toBlob((blob) => resolve(blob), "image/png");
    });
  }

  function wrapCanvasText(ctx, text, x, y, maxWidth, lineHeight) {
    const words = String(text).split(/\s+/);
    let line = "";
    let cy = y;
    for (const word of words) {
      const test = line ? line + " " + word : word;
      if (ctx.measureText(test).width > maxWidth && line) {
        ctx.fillText(line, x, cy);
        line = word;
        cy += lineHeight;
      } else {
        line = test;
      }
    }
    if (line) ctx.fillText(line, x, cy);
    return cy;
  }

  function downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename || "groundwork-share.png";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 3000);
  }

  window.GW_SOCIAL = { generateSocialImage, downloadBlob };
})();
