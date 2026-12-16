/**
 * Groundwork configuration
 * Change names, optional links and feature flags here.
 * Keep empty strings for links you do not want to show.
 */
window.GW_CONFIG = {
  appName: "Groundwork",
  appNameMk: "Groundwork", // keep same or localise if desired
  version: "1.0.0",
  projectSchemaVersion: 1,

  // Optional public links – leave empty to hide
  organisationUrl: "",
  contactEmail: "",
  repositoryUrl: "",

  // Branding
  primaryCredit: "Created and designed by EKOLiTiKA, inspired by NUM.",
  toolCredit: "Prepared using Groundwork.",
  disclaimer:
    "This document was prepared by its users with support from Groundwork. Its findings and conclusions have not been independently verified by EKOLiTiKA or NUM.",

  // Paths relative to index.html (works on GitHub Pages project subpaths)
  assets: {
    ekolitikaLogo: "assets/ekolitika-logo.png",
    numLogo: "assets/num-logo.png",
    fontRegular: "fonts/NotoSans-Regular.ttf",
    fontBold: "fonts/NotoSans-Bold.ttf"
  },

  // Storage key
  storageKey: "groundwork-project-v1",
  storageOptInKey: "groundwork-storage-opt-in",

  // Limits
  maxEvidenceNotes: 200,
  maxPerspectives: 50,
  maxSources: 50,
  maxJsonImportBytes: 2 * 1024 * 1024, // 2 MB

  // Social image
  socialImage: {
    width: 1080,
    height: 1350
  }
};
