/**
 * Groundwork main application
 * Vanilla JS SPA — stages A–F, import/export, guidance, bilingual.
 */
(function () {
  const C = window.GW_CONFIG;
  const I18N = window.GW_I18N;
  const CONTENT = window.GW_CONTENT;
  const STORAGE = window.GW_STORAGE;
  const EXAMPLE = window.GW_EXAMPLE;

  let lang = "en";
  let view = "landing"; // landing | workspace | about | privacy | export
  let stage = "overview";
  let project = emptyProject();
  let dirty = false;
  let dismissedGuidance = new Set();

  function t(key) {
    return (I18N[lang] && I18N[lang][key]) || (I18N.en && I18N.en[key]) || key;
  }

  function emptyProject() {
    return {
      meta: {
        schemaVersion: C.projectSchemaVersion,
        isExample: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        appVersion: C.version
      },
      stageA: {
        teamName: "",
        projectTitle: "",
        community: "",
        location: "",
        concern: "",
        proposedSolution: "",
        prompt: "",
        known: "",
        assumed: "",
        questions: []
      },
      stageB: {
        sources: [],
        strengths: [],
        initiatives: [],
        collaborators: []
      },
      stageC: { perspectives: [] },
      stageD: {
        researchPurpose: "",
        encounterFormat: "",
        availableTime: "",
        setting: "",
        groupSize: "",
        languageAccess: "",
        childrenInvolved: "",
        sensitiveSubject: "",
        selectedMethods: [],
        selectedQuestions: [],
        customQuestions: [],
        kitIntro: "",
        kitOutline: "",
        kitRoles: "",
        kitReminders: "",
        kitClosing: ""
      },
      stageE: { notes: [] },
      stageF: {
        consideredOutcomes: [],
        considerations: {
          connection: "",
          people: "",
          existing: "",
          resources: "",
          responsibilities: "",
          risks: "",
          feedback: "",
          checkFirst: ""
        },
        nextSteps: []
      },
      ui: { dismissedGuidance: [], lastStage: "overview" }
    };
  }

  function uid(prefix) {
    return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
  }

  function markDirty() {
    dirty = true;
    project.meta.updatedAt = new Date().toISOString();
    if (STORAGE.isOptIn()) STORAGE.saveProject(project);
  }

  function toast(msg) {
    const el = document.getElementById("toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.remove("hidden");
    clearTimeout(toast._timer);
    toast._timer = setTimeout(() => el.classList.add("hidden"), 3200);
  }

  // ——— Render helpers ———
  function el(tag, attrs = {}, children = []) {
    const node = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (k === "class") node.className = v;
      else if (k === "text") node.textContent = v;
      else if (k === "html") node.innerHTML = v; // only for trusted static
      else if (k.startsWith("on") && typeof v === "function") {
        node.addEventListener(k.slice(2).toLowerCase(), v);
      } else if (v !== false && v != null) {
        node.setAttribute(k, v === true ? "" : String(v));
      }
    }
    for (const c of [].concat(children)) {
      if (c == null || c === false) continue;
      node.appendChild(typeof c === "string" ? document.createTextNode(c) : c);
    }
    return node;
  }

  function field(label, inputEl, hint) {
    const wrap = el("div", { class: "field" });
    const lab = el("label", {}, [label]);
    if (inputEl.id) lab.setAttribute("for", inputEl.id);
    wrap.appendChild(lab);
    if (hint) wrap.appendChild(el("span", { class: "hint", text: hint }));
    wrap.appendChild(inputEl);
    return wrap;
  }

  function textInput(id, value, onChange, opts = {}) {
    const input = el(opts.multiline ? "textarea" : "input", {
      id,
      type: opts.multiline ? undefined : opts.type || "text",
      value: opts.multiline ? undefined : value || "",
      placeholder: opts.placeholder || "",
      rows: opts.rows || undefined
    });
    if (opts.multiline) input.value = value || "";
    input.addEventListener("input", () => onChange(input.value));
    return input;
  }

  function selectInput(id, value, options, onChange) {
    const sel = el("select", { id });
    options.forEach((o) => {
      const opt = el("option", { value: o.value, text: o.label });
      if (o.value === value) opt.selected = true;
      sel.appendChild(opt);
    });
    sel.addEventListener("change", () => onChange(sel.value));
    return sel;
  }

  // ——— Header ———
  function renderHeader(root) {
    const header = el("header", { class: "app-header", role: "banner" });
    const brand = el("a", {
      class: "brand",
      href: "#",
      onClick: (e) => {
        e.preventDefault();
        if (view === "workspace" && dirty) {
          if (!confirm(t("storageWarnLeave"))) return;
        }
        view = "landing";
        render();
      }
    });
    brand.appendChild(
      el("img", {
        src: C.assets.ekolitikaLogo,
        alt: "EKOLiTiKA",
        width: 32,
        height: 32
      })
    );
    brand.appendChild(el("span", { class: "brand-text", text: C.appName }));
    header.appendChild(brand);

    const actions = el("div", { class: "header-actions" });

    // Language
    const langSel = el("select", {
      "aria-label": t("language"),
      onChange: (e) => {
        lang = e.target.value;
        render();
      }
    });
    langSel.appendChild(el("option", { value: "en", text: t("langEn") }));
    langSel.appendChild(el("option", { value: "mk", text: t("langMk") }));
    langSel.value = lang;
    actions.appendChild(langSel);

    if (view === "workspace") {
      actions.appendChild(
        el("button", {
          class: "btn btn-sm btn-ghost",
          type: "button",
          text: t("downloadJson"),
          onClick: () => {
            const name =
              (project.stageA.projectTitle || "groundwork-project")
                .replace(/[^\w\-]+/g, "-")
                .slice(0, 40) + ".json";
            STORAGE.downloadJson(project, name);
            dirty = false;
            toast(t("download"));
          }
        })
      );
      actions.appendChild(
        el("button", {
          class: "btn btn-sm btn-primary",
          type: "button",
          text: t("navExport"),
          onClick: () => {
            view = "export";
            render();
          }
        })
      );
    }

    header.appendChild(actions);
    root.appendChild(header);

    if (project.meta && project.meta.isExample) {
      root.appendChild(
        el("div", {
          class: "example-banner",
          role: "status",
          text: project.meta.exampleLabel || "FICTIONAL EXAMPLE"
        })
      );
    }
  }

  // ——— Landing ———
  function renderLanding(main) {
    const wrap = el("div", { class: "landing" });
    const hero = el("div", { class: "landing-hero" });
    hero.appendChild(el("h1", { text: C.appName }));
    hero.appendChild(el("p", { class: "tagline", text: t("landingTagline") }));
    hero.appendChild(el("p", { class: "intro", text: t("landingIntro") }));
    hero.appendChild(el("p", { class: "note", text: t("landingNote") }));
    wrap.appendChild(hero);

    const cards = el("div", { class: "entry-cards" });
    const entries = [
      { key: "entryStartIdea", stage: "a" },
      { key: "entryPrepareTalk", stage: "d" },
      { key: "entryHaveNotes", stage: "e" }
    ];
    entries.forEach((en) => {
      cards.appendChild(
        el("button", {
          class: "entry-card",
          type: "button",
          onClick: () => startNew(en.stage)
        }, [
          el("strong", { text: t(en.key) })
        ])
      );
    });
    wrap.appendChild(cards);

    const actions = el("div", { class: "landing-actions" });
    actions.appendChild(
      el("button", {
        class: "btn btn-primary",
        type: "button",
        text: t("startNew"),
        onClick: () => startNew("overview")
      })
    );
    actions.appendChild(
      el("button", {
        class: "btn btn-ghost",
        type: "button",
        text: t("importProject"),
        onClick: () => document.getElementById("import-file").click()
      })
    );
    actions.appendChild(
      el("button", {
        class: "btn btn-ghost",
        type: "button",
        text: t("exploreExample"),
        onClick: loadExample
      })
    );
    wrap.appendChild(actions);

    // hidden file input
    const fileInput = el("input", {
      type: "file",
      id: "import-file",
      accept: "application/json,.json",
      class: "hidden",
      onChange: handleImport
    });
    wrap.appendChild(fileInput);

    const links = el("div", { class: "row" });
    links.appendChild(
      el("button", {
        class: "btn btn-sm btn-ghost",
        type: "button",
        text: t("aboutLink"),
        onClick: () => {
          view = "about";
          render();
        }
      })
    );
    links.appendChild(
      el("button", {
        class: "btn btn-sm btn-ghost",
        type: "button",
        text: t("privacyLink"),
        onClick: () => {
          view = "privacy";
          render();
        }
      })
    );
    wrap.appendChild(links);

    // Logos
    const logos = el("div", { class: "logo-row" });
    const pair = el("div", { class: "logo-pair" });
    const ekBlock = el("div", { class: "logo-block" });
    ekBlock.appendChild(
      el("img", {
        class: "ekolitika",
        src: C.assets.ekolitikaLogo,
        alt: "EKOLiTiKA logo — creator of Groundwork"
      })
    );
    ekBlock.appendChild(el("span", { text: "Creator" }));
    pair.appendChild(ekBlock);
    const numBlock = el("div", { class: "logo-block" });
    numBlock.appendChild(
      el("img", {
        class: "num",
        src: C.assets.numLogo,
        alt: "NUM logo — inspiration for Groundwork"
      })
    );
    numBlock.appendChild(el("span", { text: "Inspiration" }));
    pair.appendChild(numBlock);
    logos.appendChild(pair);
    logos.appendChild(el("p", { class: "credit", text: C.primaryCredit }));
    wrap.appendChild(logos);

    main.appendChild(wrap);
  }

  function startNew(initialStage) {
    project = emptyProject();
    dismissedGuidance = new Set();
    dirty = false;
    view = "workspace";
    stage = initialStage || "overview";
    maybeAskStorageOptIn();
    render();
  }

  function loadExample() {
    if (view === "workspace" && dirty) {
      if (!confirm(t("exampleWarn"))) return;
    } else if (view === "workspace") {
      if (!confirm(t("exampleWarn"))) return;
    }
    project = JSON.parse(JSON.stringify(EXAMPLE));
    dismissedGuidance = new Set(project.ui.dismissedGuidance || []);
    dirty = false;
    view = "workspace";
    stage = "overview";
    toast(t("exampleLoaded"));
    render();
  }

  async function handleImport(e) {
    const file = e.target.files && e.target.files[0];
    e.target.value = "";
    if (!file) return;
    if (view === "workspace") {
      if (!confirm(t("importOverwriteWarn"))) return;
    }
    const result = await STORAGE.importFromFile(file);
    if (!result.ok) {
      const msg =
        result.error === "size"
          ? t("importSizeError")
          : result.error === "schema"
            ? t("importSchemaError")
            : t("importError");
      toast(msg);
      return;
    }
    project = result.data;
    if (!project.meta) project.meta = {};
    project.meta.isExample = !!(project.meta && project.meta.isExample);
    dismissedGuidance = new Set((project.ui && project.ui.dismissedGuidance) || []);
    dirty = false;
    view = "workspace";
    stage = (project.ui && project.ui.lastStage) || "overview";
    toast(t("importSuccess"));
    render();
  }

  function maybeAskStorageOptIn() {
    if (!STORAGE.storageAvailable()) return;
    if (localStorage.getItem(C.storageOptInKey) != null) return;
    // soft prompt via toast + later settings; skip modal for simplicity
  }

  // ——— Workspace nav ———
  function stageList() {
    return [
      { id: "overview", label: t("navOverview") },
      { id: "a", label: t("navA") },
      { id: "b", label: t("navB") },
      { id: "c", label: t("navC") },
      { id: "d", label: t("navD") },
      { id: "e", label: t("navE") },
      { id: "f", label: t("navF") }
    ];
  }

  function goStage(id) {
    stage = id;
    if (!project.ui) project.ui = {};
    project.ui.lastStage = id;
    markDirty();
    render();
    window.scrollTo(0, 0);
  }

  function renderSideNav(container) {
    const nav = el("nav", {
      class: "side-nav",
      "aria-label": t("ariaStageNav")
    });
    nav.appendChild(el("h2", { text: t("progressLabel") }));
    const ul = el("ul");
    stageList().forEach((s) => {
      const li = el("li");
      li.appendChild(
        el("button", {
          class: "nav-link",
          type: "button",
          "aria-current": stage === s.id ? "page" : undefined,
          text: s.label,
          onClick: () => goStage(s.id)
        })
      );
      ul.appendChild(li);
    });
    nav.appendChild(ul);

    nav.appendChild(el("h2", { text: t("navExport"), style: "margin-top:1.5rem" }));
    const ul2 = el("ul");
    ul2.appendChild(
      el("li", {}, [
        el("button", {
          class: "nav-link",
          type: "button",
          text: t("navExport"),
          onClick: () => {
            view = "export";
            render();
          }
        })
      ])
    );
    ul2.appendChild(
      el("li", {}, [
        el("button", {
          class: "nav-link",
          type: "button",
          text: t("aboutLink"),
          onClick: () => {
            view = "about";
            render();
          }
        })
      ])
    );
    nav.appendChild(ul2);
    container.appendChild(nav);
  }

  function renderMobileNav(main) {
    const bar = el("div", {
      class: "mobile-stage-nav",
      role: "navigation",
      "aria-label": t("ariaStageNav")
    });
    stageList().forEach((s) => {
      bar.appendChild(
        el("button", {
          class: "btn btn-sm" + (stage === s.id ? " btn-primary" : " btn-ghost"),
          type: "button",
          text: s.label,
          onClick: () => goStage(s.id)
        })
      );
    });
    main.appendChild(bar);
  }

  function renderGuidance(main) {
    const tips = CONTENT.getGuidance(project).filter(
      (g) => !dismissedGuidance.has(g.id)
    );
    if (!tips.length) return;
    const panel = el("aside", {
      class: "guidance-panel",
      "aria-label": t("guidanceTitle")
    });
    panel.appendChild(el("h3", { text: t("guidanceTitle") }));
    tips.forEach((g) => {
      const row = el("div", { class: "guidance-item" });
      row.appendChild(el("div", { text: t(g.messageKey) }));
      row.appendChild(
        el("button", {
          class: "btn btn-sm btn-ghost",
          type: "button",
          text: t("guidanceDismiss"),
          onClick: () => {
            dismissedGuidance.add(g.id);
            if (!project.ui) project.ui = {};
            project.ui.dismissedGuidance = Array.from(dismissedGuidance);
            markDirty();
            render();
          }
        })
      );
      panel.appendChild(row);
    });
    main.appendChild(panel);
  }

  // ——— Stages ———
  function renderOverview(main) {
    main.appendChild(el("h1", { text: t("overviewTitle") }));
    main.appendChild(el("p", { class: "help muted", text: t("overviewIntro") }));
    const map = el("div", { class: "overview-map", role: "list" });
    const steps = [
      { id: "a", num: "A", title: t("navA"), desc: t("overviewA") },
      { id: "b", num: "B", title: t("navB"), desc: t("overviewB") },
      { id: "c", num: "C", title: t("navC"), desc: t("overviewC") },
      { id: "d", num: "D", title: t("navD"), desc: t("overviewD") },
      { id: "e", num: "E", title: t("navE"), desc: t("overviewE") },
      { id: "f", num: "F", title: t("navF"), desc: t("overviewF") }
    ];
    steps.forEach((s) => {
      map.appendChild(
        el("button", {
          class: "overview-step",
          type: "button",
          role: "listitem",
          onClick: () => goStage(s.id)
        }, [
          el("span", { class: "num", text: s.num }),
          el("div", {}, [
            el("strong", { text: s.title }),
            el("span", { text: s.desc })
          ])
        ])
      );
    });
    main.appendChild(map);
  }

  function stageActions(main, prev, next) {
    const row = el("div", { class: "stage-actions" });
    if (prev) {
      row.appendChild(
        el("button", {
          class: "btn btn-ghost",
          type: "button",
          text: t("back"),
          onClick: () => goStage(prev)
        })
      );
    }
    if (next) {
      row.appendChild(
        el("button", {
          class: "btn btn-primary",
          type: "button",
          text: t("continue"),
          onClick: () => goStage(next)
        })
      );
    }
    row.appendChild(
      el("button", {
        class: "btn btn-ghost",
        type: "button",
        text: t("skip"),
        onClick: () => goStage(next || "overview")
      })
    );
    main.appendChild(row);
  }

  function renderStageA(main) {
    const a = project.stageA;
    main.appendChild(el("div", { class: "stage-header" }, [
      el("h1", { text: t("stageATitle") }),
      el("p", { class: "help", text: t("stageAHelp") })
    ]));

    const card = el("div", { class: "card" });
    card.appendChild(
      field(
        t("teamName"),
        textInput("a-team", a.teamName, (v) => {
          a.teamName = v;
          markDirty();
        })
      )
    );
    card.appendChild(
      field(
        t("projectTitle"),
        textInput("a-title", a.projectTitle, (v) => {
          a.projectTitle = v;
          markDirty();
        })
      )
    );
    card.appendChild(
      field(
        t("community"),
        textInput("a-community", a.community, (v) => {
          a.community = v;
          markDirty();
        })
      )
    );
    card.appendChild(
      field(
        t("location"),
        textInput("a-location", a.location, (v) => {
          a.location = v;
          markDirty();
        })
      )
    );
    card.appendChild(
      field(
        t("concern"),
        textInput(
          "a-concern",
          a.concern,
          (v) => {
            a.concern = v;
            markDirty();
          },
          { multiline: true, rows: 4 }
        ),
        t("concernHelp")
      )
    );
    card.appendChild(
      field(
        t("proposedSolution"),
        textInput(
          "a-solution",
          a.proposedSolution,
          (v) => {
            a.proposedSolution = v;
            markDirty();
          },
          { multiline: true, rows: 3 }
        ),
        t("proposedSolutionHelp")
      )
    );
    card.appendChild(
      field(
        t("prompt"),
        textInput(
          "a-prompt",
          a.prompt,
          (v) => {
            a.prompt = v;
            markDirty();
          },
          { multiline: true }
        )
      )
    );
    card.appendChild(
      field(
        t("known"),
        textInput(
          "a-known",
          a.known,
          (v) => {
            a.known = v;
            markDirty();
          },
          { multiline: true }
        )
      )
    );
    card.appendChild(
      field(
        t("assumed"),
        textInput(
          "a-assumed",
          a.assumed,
          (v) => {
            a.assumed = v;
            markDirty();
          },
          { multiline: true }
        )
      )
    );

    // Questions list
    const qLabel = el("div", { class: "field" });
    qLabel.appendChild(el("label", { text: t("questions") }));
    qLabel.appendChild(el("span", { class: "hint", text: t("questionsHelp") }));
    const qList = el("div", { class: "item-list" });
    (a.questions || []).forEach((q, i) => {
      const row = el("div", { class: "item-card" });
      const inp = textInput(`a-q-${i}`, q, (v) => {
        a.questions[i] = v;
        markDirty();
      });
      row.appendChild(inp);
      row.appendChild(
        el("button", {
          class: "btn btn-sm btn-danger",
          type: "button",
          text: t("remove"),
          onClick: () => {
            a.questions.splice(i, 1);
            markDirty();
            render();
          }
        })
      );
      qList.appendChild(row);
    });
    qLabel.appendChild(qList);
    qLabel.appendChild(
      el("button", {
        class: "btn btn-sm btn-ghost",
        type: "button",
        text: t("addQuestion"),
        onClick: () => {
          a.questions = a.questions || [];
          a.questions.push("");
          markDirty();
          render();
        }
      })
    );
    card.appendChild(qLabel);
    main.appendChild(card);
    stageActions(main, "overview", "b");
  }

  function renderRepeatableStrings(main, title, addLabel, arr, key) {
    const card = el("div", { class: "card" });
    card.appendChild(el("h3", { text: title }));
    const list = el("div", { class: "item-list" });
    arr.forEach((item, i) => {
      const val = typeof item === "string" ? item : item.label || "";
      const row = el("div", { class: "item-card" });
      row.appendChild(
        textInput(`${key}-${i}`, val, (v) => {
          if (typeof arr[i] === "string") arr[i] = v;
          else arr[i].label = v;
          markDirty();
        })
      );
      row.appendChild(
        el("button", {
          class: "btn btn-sm btn-danger",
          type: "button",
          text: t("remove"),
          onClick: () => {
            arr.splice(i, 1);
            markDirty();
            render();
          }
        })
      );
      list.appendChild(row);
    });
    card.appendChild(list);
    card.appendChild(
      el("button", {
        class: "btn btn-sm btn-ghost",
        type: "button",
        text: addLabel,
        onClick: () => {
          arr.push("");
          markDirty();
          render();
        }
      })
    );
    main.appendChild(card);
  }

  function renderStageB(main) {
    const b = project.stageB;
    main.appendChild(el("div", { class: "stage-header" }, [
      el("h1", { text: t("stageBTitle") }),
      el("p", { class: "help", text: t("stageBHelp") })
    ]));

    // Sources
    const srcCard = el("div", { class: "card" });
    srcCard.appendChild(el("h3", { text: t("sourcesTitle") }));
    const srcList = el("div", { class: "item-list" });
    (b.sources || []).forEach((s, i) => {
      const row = el("div", { class: "item-card" });
      row.appendChild(
        field(
          t("sourceTitle"),
          textInput(`src-t-${i}`, s.title, (v) => {
            s.title = v;
            markDirty();
          })
        )
      );
      const dateRow = el("div", { class: "field-row two" });
      dateRow.appendChild(
        field(
          t("sourceDate"),
          textInput(`src-d-${i}`, s.date, (v) => {
            s.date = v;
            s.dateUnknown = !v;
            markDirty();
          })
        )
      );
      const unk = el("label", {}, [
        el("input", {
          type: "checkbox",
          checked: !!s.dateUnknown,
          onChange: (e) => {
            s.dateUnknown = e.target.checked;
            if (e.target.checked) s.date = "";
            markDirty();
            render();
          }
        }),
        " " + t("dateUnknown")
      ]);
      dateRow.appendChild(el("div", { class: "field" }, [unk]));
      row.appendChild(dateRow);
      row.appendChild(
        field(
          t("sourceLink"),
          textInput(`src-l-${i}`, s.link, (v) => {
            s.link = v;
            markDirty();
          })
        )
      );
      row.appendChild(
        field(
          t("sourceContributes"),
          textInput(
            `src-c-${i}`,
            s.contributes,
            (v) => {
              s.contributes = v;
              markDirty();
            },
            { multiline: true }
          )
        )
      );
      row.appendChild(
        field(
          t("sourceLimitations"),
          textInput(
            `src-lim-${i}`,
            s.limitations,
            (v) => {
              s.limitations = v;
              markDirty();
            },
            { multiline: true }
          )
        )
      );
      row.appendChild(
        field(
          t("sourceNeedsUpdate"),
          textInput(
            `src-u-${i}`,
            s.needsUpdate,
            (v) => {
              s.needsUpdate = v;
              markDirty();
            },
            { multiline: true }
          )
        )
      );
      row.appendChild(
        el("button", {
          class: "btn btn-sm btn-danger",
          type: "button",
          text: t("remove"),
          onClick: () => {
            b.sources.splice(i, 1);
            markDirty();
            render();
          }
        })
      );
      srcList.appendChild(row);
    });
    srcCard.appendChild(srcList);
    srcCard.appendChild(
      el("button", {
        class: "btn btn-sm btn-ghost",
        type: "button",
        text: t("addSource"),
        onClick: () => {
          b.sources = b.sources || [];
          b.sources.push({
            id: uid("src"),
            title: "",
            date: "",
            dateUnknown: false,
            link: "",
            contributes: "",
            limitations: "",
            needsUpdate: ""
          });
          markDirty();
          render();
        }
      })
    );
    main.appendChild(srcCard);

    renderRepeatableStrings(
      main,
      t("strengthsTitle"),
      t("addStrength"),
      b.strengths,
      "str"
    );
    renderRepeatableStrings(
      main,
      t("initiativesTitle"),
      t("addInitiative"),
      b.initiatives,
      "ini"
    );
    renderRepeatableStrings(
      main,
      t("collaboratorsTitle"),
      t("addCollaborator"),
      b.collaborators,
      "col"
    );

    stageActions(main, "a", "c");
  }

  function renderStageC(main) {
    const c = project.stageC;
    main.appendChild(el("div", { class: "stage-header" }, [
      el("h1", { text: t("stageCTitle") }),
      el("p", { class: "help", text: t("stageCHelp") })
    ]));

    const list = el("div", { class: "item-list" });
    (c.perspectives || []).forEach((p, i) => {
      const card = el("div", { class: "card item-card" });
      card.appendChild(
        field(
          t("perspective"),
          textInput(`p-name-${i}`, p.perspective, (v) => {
            p.perspective = v;
            markDirty();
          })
        )
      );
      card.appendChild(
        field(
          t("whyMatters"),
          textInput(
            `p-why-${i}`,
            p.whyMatters,
            (v) => {
              p.whyMatters = v;
              markDirty();
            },
            { multiline: true }
          )
        )
      );
      card.appendChild(
        field(
          t("currentlyParticipate"),
          selectInput(
            `p-part-${i}`,
            p.currentlyParticipate || "",
            [
              { value: "", label: "—" },
              { value: "yes", label: t("yes") },
              { value: "no", label: t("no") },
              { value: "partly", label: t("partly") },
              { value: "unknown", label: t("unknown") }
            ],
            (v) => {
              p.currentlyParticipate = v;
              markDirty();
            }
          )
        )
      );
      card.appendChild(
        field(
          t("invitationApproach"),
          textInput(
            `p-inv-${i}`,
            p.invitationApproach,
            (v) => {
              p.invitationApproach = v;
              markDirty();
            },
            { multiline: true }
          ),
          t("invitationHelp")
        )
      );
      card.appendChild(
        field(
          t("barriers"),
          textInput(
            `p-bar-${i}`,
            p.barriers,
            (v) => {
              p.barriers = v;
              markDirty();
            },
            { multiline: true }
          )
        )
      );
      card.appendChild(
        field(
          t("adjustments"),
          textInput(
            `p-adj-${i}`,
            p.adjustments,
            (v) => {
              p.adjustments = v;
              markDirty();
            },
            { multiline: true }
          )
        )
      );
      card.appendChild(
        field(
          t("methodIntended"),
          textInput(`p-meth-${i}`, p.methodIntended, (v) => {
            p.methodIntended = v;
            markDirty();
          })
        )
      );
      card.appendChild(
        field(
          t("status"),
          selectInput(
            `p-st-${i}`,
            p.status || "not_approached",
            [
              { value: "not_approached", label: t("statusNotApproached") },
              { value: "invited", label: t("statusInvited") },
              { value: "contributed", label: t("statusContributed") },
              { value: "not_reached", label: t("statusNotReached") }
            ],
            (v) => {
              p.status = v;
              markDirty();
            }
          )
        )
      );
      card.appendChild(
        el("button", {
          class: "btn btn-sm btn-danger",
          type: "button",
          text: t("remove"),
          onClick: () => {
            c.perspectives.splice(i, 1);
            markDirty();
            render();
          }
        })
      );
      list.appendChild(card);
    });
    main.appendChild(list);
    main.appendChild(
      el("button", {
        class: "btn btn-ghost",
        type: "button",
        text: t("addPerspective"),
        onClick: () => {
          c.perspectives = c.perspectives || [];
          c.perspectives.push({
            id: uid("p"),
            perspective: "",
            whyMatters: "",
            currentlyParticipate: "",
            invitationApproach: "",
            barriers: "",
            adjustments: "",
            methodIntended: "",
            status: "not_approached"
          });
          markDirty();
          render();
        }
      })
    );
    main.appendChild(
      el("p", { class: "muted text-sm", text: t("missingPrompt") })
    );
    stageActions(main, "b", "d");
  }

  function renderStageD(main) {
    const d = project.stageD;
    main.appendChild(el("div", { class: "stage-header" }, [
      el("h1", { text: t("stageDTitle") }),
      el("p", { class: "help", text: t("stageDHelp") })
    ]));

    const card = el("div", { class: "card" });
    card.appendChild(
      field(
        t("researchPurpose"),
        textInput(
          "d-purpose",
          d.researchPurpose,
          (v) => {
            d.researchPurpose = v;
            markDirty();
          },
          { multiline: true }
        )
      )
    );
    card.appendChild(
      field(
        t("encounterFormat"),
        textInput("d-format", d.encounterFormat, (v) => {
          d.encounterFormat = v;
          markDirty();
        })
      )
    );
    card.appendChild(
      field(
        t("availableTime"),
        textInput("d-time", d.availableTime, (v) => {
          d.availableTime = v;
          markDirty();
        })
      )
    );
    card.appendChild(
      field(
        t("setting"),
        selectInput(
          "d-setting",
          d.setting || "",
          [
            { value: "", label: "—" },
            { value: "in_person", label: t("settingInPerson") },
            { value: "remote", label: t("settingRemote") },
            { value: "mixed", label: t("settingMixed") }
          ],
          (v) => {
            d.setting = v;
            markDirty();
          }
        )
      )
    );
    card.appendChild(
      field(
        t("groupSize"),
        textInput("d-size", d.groupSize, (v) => {
          d.groupSize = v;
          markDirty();
        })
      )
    );
    card.appendChild(
      field(
        t("languageAccess"),
        textInput(
          "d-lang",
          d.languageAccess,
          (v) => {
            d.languageAccess = v;
            markDirty();
          },
          { multiline: true }
        )
      )
    );
    card.appendChild(
      field(
        t("childrenInvolved"),
        selectInput(
          "d-child",
          d.childrenInvolved || "",
          [
            { value: "", label: "—" },
            { value: "yes", label: t("yes") },
            { value: "no", label: t("no") }
          ],
          (v) => {
            d.childrenInvolved = v;
            markDirty();
            render();
          }
        )
      )
    );
    card.appendChild(
      field(
        t("sensitiveSubject"),
        selectInput(
          "d-sens",
          d.sensitiveSubject || "",
          [
            { value: "", label: "—" },
            { value: "yes", label: t("yes") },
            { value: "no", label: t("no") }
          ],
          (v) => {
            d.sensitiveSubject = v;
            markDirty();
            render();
          }
        )
      )
    );
    if (d.childrenInvolved === "yes" || d.sensitiveSubject === "yes") {
      card.appendChild(
        el("p", { class: "note", text: t("safeguardingNote") })
      );
    }
    main.appendChild(card);

    // Methods
    const methCard = el("div", { class: "card" });
    methCard.appendChild(el("h3", { text: t("methodsTitle") }));
    Object.values(CONTENT.methods).forEach((m) => {
      const id = `meth-${m.id}`;
      const checked = (d.selectedMethods || []).includes(m.id);
      const row = el("div", { class: "field" });
      const lab = el("label", {}, [
        el("input", {
          type: "checkbox",
          id,
          checked,
          onChange: (e) => {
            d.selectedMethods = d.selectedMethods || [];
            if (e.target.checked) {
              if (!d.selectedMethods.includes(m.id)) d.selectedMethods.push(m.id);
            } else {
              d.selectedMethods = d.selectedMethods.filter((x) => x !== m.id);
            }
            markDirty();
            render();
          }
        }),
        " " + t(m.labelKey)
      ]);
      row.appendChild(lab);
      if (checked) {
        const details = el("div", { class: "text-sm muted", style: "margin-left:1.5rem" });
        details.appendChild(
          el("p", { text: t("methodReveals") + ": " + (m.reveals[lang] || m.reveals.en) })
        );
        details.appendChild(
          el("p", { text: t("methodMisses") + ": " + (m.misses[lang] || m.misses.en) })
        );
        details.appendChild(
          el("p", { text: t("methodPrep") + ": " + (m.prep[lang] || m.prep.en) })
        );
        details.appendChild(
          el("p", { text: t("methodCautions") + ": " + (m.cautions[lang] || m.cautions.en) })
        );
        row.appendChild(details);
      }
      methCard.appendChild(row);
    });
    main.appendChild(methCard);

    // Question library
    const qCard = el("div", { class: "card" });
    qCard.appendChild(el("h3", { text: t("questionsLibrary") }));
    qCard.appendChild(el("p", { class: "hint", text: t("reorderHint") }));
    const cats = [
      ["strengths", "qCatStrengths"],
      ["everyday", "qCatEveryday"],
      ["barriers", "qCatBarriers"],
      ["differences", "qCatDifferences"],
      ["overlooked", "qCatOverlooked"],
      ["priorities", "qCatPriorities"],
      ["responses", "qCatResponses"],
      ["followup", "qCatFollowup"]
    ];
    cats.forEach(([cat, labelKey]) => {
      const block = el("div", { class: "q-cat" });
      block.appendChild(el("h4", { text: t(labelKey) }));
      const ul = el("ul", { class: "q-list" });
      const questions = (CONTENT.questionLibrary[cat] &&
        (CONTENT.questionLibrary[cat][lang] || CONTENT.questionLibrary[cat].en)) ||
        [];
      questions.forEach((q) => {
        const selected = (d.selectedQuestions || []).includes(q);
        const li = el("li");
        li.appendChild(
          el("label", {}, [
            el("input", {
              type: "checkbox",
              checked: selected,
              onChange: (e) => {
                d.selectedQuestions = d.selectedQuestions || [];
                if (e.target.checked) {
                  if (!d.selectedQuestions.includes(q)) d.selectedQuestions.push(q);
                } else {
                  d.selectedQuestions = d.selectedQuestions.filter((x) => x !== q);
                }
                markDirty();
                render();
              }
            }),
            " " + q
          ])
        );
        ul.appendChild(li);
      });
      block.appendChild(ul);
      qCard.appendChild(block);
    });

    // Selected + custom
    qCard.appendChild(el("h4", { text: t("selectedQuestions") }));
    const selList = el("div", { class: "item-list" });
    (d.selectedQuestions || []).forEach((q, i) => {
      const row = el("div", { class: "item-card row" });
      row.appendChild(el("span", { text: q, style: "flex:1" }));
      row.appendChild(
        el("button", {
          class: "btn btn-sm btn-ghost",
          type: "button",
          text: t("moveUp"),
          disabled: i === 0,
          onClick: () => {
            if (i > 0) {
              const tmp = d.selectedQuestions[i - 1];
              d.selectedQuestions[i - 1] = d.selectedQuestions[i];
              d.selectedQuestions[i] = tmp;
              markDirty();
              render();
            }
          }
        })
      );
      row.appendChild(
        el("button", {
          class: "btn btn-sm btn-ghost",
          type: "button",
          text: t("moveDown"),
          disabled: i === d.selectedQuestions.length - 1,
          onClick: () => {
            if (i < d.selectedQuestions.length - 1) {
              const tmp = d.selectedQuestions[i + 1];
              d.selectedQuestions[i + 1] = d.selectedQuestions[i];
              d.selectedQuestions[i] = tmp;
              markDirty();
              render();
            }
          }
        })
      );
      row.appendChild(
        el("button", {
          class: "btn btn-sm btn-danger",
          type: "button",
          text: t("remove"),
          onClick: () => {
            d.selectedQuestions.splice(i, 1);
            markDirty();
            render();
          }
        })
      );
      selList.appendChild(row);
    });
    qCard.appendChild(selList);

    const customWrap = el("div", { class: "field" });
    const customInput = textInput("d-custom-q", "", () => {}, { placeholder: t("addOwnQuestion") });
    customWrap.appendChild(customInput);
    customWrap.appendChild(
      el("button", {
        class: "btn btn-sm btn-ghost",
        type: "button",
        text: t("addOwnQuestion"),
        onClick: () => {
          const v = customInput.value.trim();
          if (!v) return;
          d.selectedQuestions = d.selectedQuestions || [];
          d.selectedQuestions.push(v);
          d.customQuestions = d.customQuestions || [];
          d.customQuestions.push(v);
          markDirty();
          render();
        }
      })
    );
    qCard.appendChild(customWrap);
    main.appendChild(qCard);

    // Kit outline fields
    const kit = el("div", { class: "card" });
    kit.appendChild(el("h3", { text: t("generateKit") }));
    [
      ["kitIntro", "kitIntro"],
      ["kitOutline", "kitOutline"],
      ["kitRoles", "kitRoles"],
      ["kitReminders", "kitReminders"],
      ["kitClosing", "kitClosing"]
    ].forEach(([key, labelKey]) => {
      kit.appendChild(
        field(
          t(labelKey),
          textInput(
            `d-${key}`,
            d[key],
            (v) => {
              d[key] = v;
              markDirty();
            },
            { multiline: true }
          )
        )
      );
    });
    main.appendChild(kit);

    stageActions(main, "c", "e");
  }

  function renderStageE(main) {
    const e = project.stageE;
    main.appendChild(el("div", { class: "stage-header" }, [
      el("h1", { text: t("stageETitle") }),
      el("p", { class: "help", text: t("stageEHelp") })
    ]));
    main.appendChild(
      el("p", { class: "muted text-sm", text: t("anonymiseReminder") })
    );
    main.appendChild(
      el("p", { class: "muted text-sm", text: t("conflictNote") })
    );

    const list = el("div", { class: "item-list" });
    (e.notes || []).forEach((n, i) => {
      const card = el("div", { class: "card item-card" });
      card.appendChild(el("span", { class: "chip", text: n.id || `ev-${i + 1}` }));
      card.appendChild(
        field(
          t("evidenceDate"),
          textInput(`e-date-${i}`, n.date, (v) => {
            n.date = v;
            n.dateUnknown = !v;
            markDirty();
          })
        )
      );
      card.appendChild(
        field(
          t("evidenceMethod"),
          textInput(`e-meth-${i}`, n.method, (v) => {
            n.method = v;
            markDirty();
          })
        )
      );
      card.appendChild(
        field(
          t("participantDesc"),
          textInput(`e-part-${i}`, n.participantDesc, (v) => {
            n.participantDesc = v;
            markDirty();
          })
        )
      );
      card.appendChild(
        field(
          t("reported"),
          textInput(
            `e-rep-${i}`,
            n.reported,
            (v) => {
              n.reported = v;
              markDirty();
            },
            { multiline: true, rows: 4 }
          )
        )
      );
      card.appendChild(
        field(
          t("paraphraseOrQuote"),
          selectInput(
            `e-pq-${i}`,
            n.paraphraseOrQuote || "paraphrase",
            [
              { value: "paraphrase", label: t("paraphrase") },
              { value: "directQuote", label: t("directQuote") }
            ],
            (v) => {
              n.paraphraseOrQuote = v;
              markDirty();
            }
          )
        )
      );
      card.appendChild(
        field(
          t("themeTags"),
          textInput(`e-tags-${i}`, n.themeTags, (v) => {
            n.themeTags = v;
            markDirty();
          })
        )
      );
      card.appendChild(
        field(
          t("interpretation"),
          textInput(
            `e-int-${i}`,
            n.interpretation,
            (v) => {
              n.interpretation = v;
              markDirty();
            },
            { multiline: true }
          )
        )
      );
      card.appendChild(
        field(
          t("alternatives"),
          textInput(
            `e-alt-${i}`,
            n.alternatives,
            (v) => {
              n.alternatives = v;
              markDirty();
            },
            { multiline: true }
          )
        )
      );
      card.appendChild(
        field(
          t("relatedIds"),
          textInput(`e-rel-${i}`, n.relatedIds, (v) => {
            n.relatedIds = v;
            markDirty();
          })
        )
      );
      card.appendChild(
        field(
          t("openQuestions"),
          textInput(
            `e-open-${i}`,
            n.openQuestions,
            (v) => {
              n.openQuestions = v;
              markDirty();
            },
            { multiline: true }
          )
        )
      );
      card.appendChild(
        el("button", {
          class: "btn btn-sm btn-danger",
          type: "button",
          text: t("remove"),
          onClick: () => {
            e.notes.splice(i, 1);
            markDirty();
            render();
          }
        })
      );
      list.appendChild(card);
    });
    main.appendChild(list);
    main.appendChild(
      el("button", {
        class: "btn btn-ghost",
        type: "button",
        text: t("addEvidence"),
        onClick: () => {
          e.notes = e.notes || [];
          e.notes.push({
            id: uid("ev"),
            date: "",
            dateUnknown: false,
            method: "",
            participantDesc: "",
            reported: "",
            paraphraseOrQuote: "paraphrase",
            themeTags: "",
            interpretation: "",
            alternatives: "",
            relatedIds: "",
            openQuestions: ""
          });
          markDirty();
          render();
        }
      })
    );
    stageActions(main, "d", "f");
  }

  function renderStageF(main) {
    const f = project.stageF;
    main.appendChild(el("div", { class: "stage-header" }, [
      el("h1", { text: t("stageFTitle") }),
      el("p", { class: "help", text: t("stageFHelp") })
    ]));

    const outCard = el("div", { class: "card" });
    outCard.appendChild(el("h3", { text: t("outcomesTitle") }));
    const outcomes = [
      ["investigate", "outcomeInvestigate"],
      ["share", "outcomeShare"],
      ["support", "outcomeSupport"],
      ["adapt", "outcomeAdapt"],
      ["connect", "outcomeConnect"],
      ["test", "outcomeTest"],
      ["pause", "outcomePause"]
    ];
    outcomes.forEach(([id, key]) => {
      const checked = (f.consideredOutcomes || []).includes(id);
      outCard.appendChild(
        el("label", { style: "display:block;margin-bottom:0.4rem" }, [
          el("input", {
            type: "checkbox",
            checked,
            onChange: (e) => {
              f.consideredOutcomes = f.consideredOutcomes || [];
              if (e.target.checked) {
                if (!f.consideredOutcomes.includes(id)) f.consideredOutcomes.push(id);
              } else {
                f.consideredOutcomes = f.consideredOutcomes.filter((x) => x !== id);
              }
              markDirty();
            }
          }),
          " " + t(key)
        ])
      );
    });
    main.appendChild(outCard);

    const cons = f.considerations || {};
    const consCard = el("div", { class: "card" });
    [
      ["connection", "considerConnection"],
      ["people", "considerPeople"],
      ["existing", "considerExisting"],
      ["resources", "considerResources"],
      ["responsibilities", "considerResponsibilities"],
      ["risks", "considerRisks"],
      ["feedback", "considerFeedback"],
      ["checkFirst", "considerCheckFirst"]
    ].forEach(([key, labelKey]) => {
      consCard.appendChild(
        field(
          t(labelKey),
          textInput(
            `f-${key}`,
            cons[key] || "",
            (v) => {
              f.considerations = f.considerations || {};
              f.considerations[key] = v;
              markDirty();
            },
            { multiline: true }
          )
        )
      );
    });
    main.appendChild(consCard);

    const nsCard = el("div", { class: "card" });
    nsCard.appendChild(el("h3", { text: t("nextStepsTitle") }));
    (f.nextSteps || []).forEach((ns, i) => {
      const row = el("div", { class: "item-card" });
      row.appendChild(
        field(
          t("action"),
          textInput(
            `ns-a-${i}`,
            ns.action,
            (v) => {
              ns.action = v;
              markDirty();
            },
            { multiline: true }
          )
        )
      );
      row.appendChild(
        field(
          t("responsible"),
          textInput(`ns-r-${i}`, ns.responsible, (v) => {
            ns.responsible = v;
            markDirty();
          })
        )
      );
      row.appendChild(
        field(
          t("timing"),
          textInput(`ns-t-${i}`, ns.timing, (v) => {
            ns.timing = v;
            markDirty();
          })
        )
      );
      row.appendChild(
        field(
          t("consult"),
          textInput(`ns-c-${i}`, ns.consult, (v) => {
            ns.consult = v;
            markDirty();
          })
        )
      );
      row.appendChild(
        field(
          t("learn"),
          textInput(
            `ns-l-${i}`,
            ns.learn,
            (v) => {
              ns.learn = v;
              markDirty();
            },
            { multiline: true }
          )
        )
      );
      row.appendChild(
        field(
          t("shareBack"),
          textInput(
            `ns-s-${i}`,
            ns.shareBack,
            (v) => {
              ns.shareBack = v;
              markDirty();
            },
            { multiline: true }
          )
        )
      );
      row.appendChild(
        el("button", {
          class: "btn btn-sm btn-danger",
          type: "button",
          text: t("remove"),
          onClick: () => {
            f.nextSteps.splice(i, 1);
            markDirty();
            render();
          }
        })
      );
      nsCard.appendChild(row);
    });
    nsCard.appendChild(
      el("button", {
        class: "btn btn-sm btn-ghost",
        type: "button",
        text: t("addNextStep"),
        onClick: () => {
          f.nextSteps = f.nextSteps || [];
          f.nextSteps.push({
            id: uid("ns"),
            action: "",
            responsible: "",
            timing: "",
            consult: "",
            learn: "",
            shareBack: ""
          });
          markDirty();
          render();
        }
      })
    );
    main.appendChild(nsCard);
    stageActions(main, "e", null);
    const exportBtn = el("div", { class: "stage-actions" });
    exportBtn.appendChild(
      el("button", {
        class: "btn btn-primary",
        type: "button",
        text: t("navExport"),
        onClick: () => {
          view = "export";
          render();
        }
      })
    );
    main.appendChild(exportBtn);
  }

  // ——— Export view ———
  function renderExport(main) {
    main.appendChild(el("h1", { text: t("exportTitle") }));
    main.appendChild(el("p", { text: t("exportChoose") }));

    const evidenceCount = ((project.stageE && project.stageE.notes) || []).length;

    const planCard = el("div", { class: "card" });
    planCard.appendChild(el("h3", { text: t("exportListeningPlan") }));
    planCard.appendChild(el("p", { class: "muted", text: t("exportListeningPlanDesc") }));
    planCard.appendChild(
      el("button", {
        class: "btn btn-primary",
        type: "button",
        text: t("exportPdf"),
        onClick: () => doPdf("listening", false)
      })
    );
    main.appendChild(planCard);

    const briefCard = el("div", { class: "card" });
    briefCard.appendChild(el("h3", { text: t("exportNeedsBrief") }));
    briefCard.appendChild(el("p", { class: "muted", text: t("exportNeedsBriefDesc") }));
    if (evidenceCount === 0) {
      briefCard.appendChild(
        el("p", { class: "chip chip-warn", text: t("exportNeedsBriefWarning") })
      );
      briefCard.appendChild(
        el("button", {
          class: "btn btn-ghost",
          type: "button",
          text: t("exportPdf") + " (" + t("exportDraftLabel") + ")",
          onClick: () => doPdf("needs", true)
        })
      );
    } else {
      briefCard.appendChild(
        el("button", {
          class: "btn btn-primary",
          type: "button",
          text: t("exportPdf"),
          onClick: () => doPdf("needs", false)
        })
      );
    }
    main.appendChild(briefCard);

    // Social
    const socialCard = el("div", { class: "card" });
    socialCard.appendChild(el("h3", { text: t("exportSocial") }));
    socialCard.appendChild(el("p", { class: "muted", text: t("exportSocialDesc") }));
    const purposes = [
      ["planned", "purposePlanned"],
      ["assumptions", "purposeAssumptions"],
      ["organised", "purposeOrganised"],
      ["checking", "purposeChecking"],
      ["brief", "purposeBrief"]
    ];
    let selectedPurpose = "purposePlanned";
    const purposeSel = selectInput(
      "social-purpose",
      "purposePlanned",
      purposes.map(([id, key]) => ({ value: key, label: t(key) })),
      (v) => {
        selectedPurpose = v;
      }
    );
    socialCard.appendChild(field(t("exportSocialPurpose"), purposeSel));
    let hideOrg = false;
    const hideCheck = el("label", {}, [
      el("input", {
        type: "checkbox",
        onChange: (e) => {
          hideOrg = e.target.checked;
        }
      }),
      " " + t("hideOrgName")
    ]);
    socialCard.appendChild(el("div", { class: "field" }, [hideCheck]));
    socialCard.appendChild(
      el("button", {
        class: "btn btn-primary",
        type: "button",
        text: t("downloadPng"),
        onClick: async () => {
          try {
            const blob = await window.GW_SOCIAL.generateSocialImage({
              purpose: t(selectedPurpose),
              orgName: project.stageA.teamName || "",
              hideOrg,
              lang
            });
            window.GW_SOCIAL.downloadBlob(blob, "groundwork-share.png");
            toast(t("download"));
          } catch (err) {
            console.error(err);
            toast(t("errorGeneric"));
          }
        }
      })
    );
    const caption = t("socialCaptionDefault");
    socialCard.appendChild(el("p", { class: "text-sm muted", text: t("socialCaption") }));
    const capRow = el("div", { class: "row" });
    const capInput = textInput("caption", caption, () => {}, { multiline: true });
    capRow.appendChild(capInput);
    capRow.appendChild(
      el("button", {
        class: "btn btn-sm btn-ghost",
        type: "button",
        text: t("copy"),
        onClick: async () => {
          try {
            await navigator.clipboard.writeText(capInput.value);
            toast(t("copied"));
          } catch {
            toast(t("errorGeneric"));
          }
        }
      })
    );
    socialCard.appendChild(capRow);
    main.appendChild(socialCard);

    // JSON + storage
    const util = el("div", { class: "card" });
    util.appendChild(
      el("button", {
        class: "btn btn-ghost",
        type: "button",
        text: t("downloadJson"),
        onClick: () => {
          STORAGE.downloadJson(project, "groundwork-project.json");
          dirty = false;
        }
      })
    );
    if (STORAGE.storageAvailable()) {
      util.appendChild(
        el("button", {
          class: "btn btn-ghost",
          type: "button",
          text: STORAGE.isOptIn() ? t("clearData") : t("saveLocal"),
          onClick: () => {
            if (STORAGE.isOptIn()) {
              STORAGE.setOptIn(false);
              toast(t("storageCleared"));
            } else {
              STORAGE.setOptIn(true);
              STORAGE.saveProject(project);
              toast(t("saveLocal"));
            }
            render();
          }
        })
      );
    } else {
      util.appendChild(el("p", { class: "muted text-sm", text: t("storageDenied") }));
    }
    main.appendChild(util);

    main.appendChild(
      el("button", {
        class: "btn btn-ghost",
        type: "button",
        text: t("back"),
        onClick: () => {
          view = "workspace";
          render();
        }
      })
    );
  }

  async function doPdf(docType, isDraft) {
    try {
      toast(t("loading"));
      const bytes = await window.GW_PDF.generatePdf({
        project,
        docType,
        isDraft,
        lang,
        t
      });
      const title = (project.stageA.projectTitle || "groundwork")
        .replace(/[^\w\-]+/g, "-")
        .slice(0, 40);
      window.GW_PDF.downloadPdfBytes(
        bytes,
        `${title}-${docType}.pdf`
      );
      toast(t("download"));
    } catch (err) {
      console.error(err);
      toast(t("errorGeneric"));
    }
  }

  // ——— About & Privacy ———
  function renderAbout(main) {
    main.appendChild(el("h1", { text: t("aboutTitle") }));
    const story = t("aboutStory").split("\n\n");
    story.forEach((p) => main.appendChild(el("p", { text: p })));

    const logos = el("div", { class: "about-logos" });
    const ek = el("div", { class: "block" });
    ek.appendChild(
      el("img", {
        class: "ekolitika",
        src: C.assets.ekolitikaLogo,
        alt: "EKOLiTiKA — creator"
      })
    );
    ek.appendChild(el("small", { text: "Creator" }));
    logos.appendChild(ek);
    const num = el("div", { class: "block" });
    num.appendChild(
      el("img", {
        class: "num",
        src: C.assets.numLogo,
        alt: "NUM — inspiration"
      })
    );
    num.appendChild(el("small", { text: "Inspiration" }));
    logos.appendChild(num);
    main.appendChild(logos);

    main.appendChild(el("h2", { text: t("aboutRequestTitle") }));
    t("aboutRequest")
      .split("\n\n")
      .forEach((p) => main.appendChild(el("p", { text: p })));
    main.appendChild(el("h3", { text: t("aboutCopyWording") }));
    const copyRow = el("div", { class: "row" });
    const copyText = el("code", {
      text: t("aboutCopyText"),
      style: "flex:1;padding:0.5rem;background:var(--surface-2);border-radius:6px"
    });
    copyRow.appendChild(copyText);
    copyRow.appendChild(
      el("button", {
        class: "btn btn-sm btn-ghost",
        type: "button",
        text: t("copy"),
        onClick: async () => {
          try {
            await navigator.clipboard.writeText(t("aboutCopyText"));
            toast(t("copied"));
          } catch {
            toast(t("errorGeneric"));
          }
        }
      })
    );
    main.appendChild(copyRow);
    main.appendChild(el("p", { class: "muted text-sm", text: t("aboutCreditNote") }));
    main.appendChild(
      el("button", {
        class: "btn btn-ghost",
        type: "button",
        text: t("back"),
        onClick: () => {
          view = project.meta ? "workspace" : "landing";
          if (view === "workspace" && !project.stageA) view = "landing";
          render();
        }
      })
    );
  }

  function renderPrivacy(main) {
    main.appendChild(el("h1", { text: t("privacyTitle") }));
    t("privacyBody")
      .split("\n\n")
      .forEach((p) => main.appendChild(el("p", { text: p })));
    main.appendChild(
      el("button", {
        class: "btn btn-ghost",
        type: "button",
        text: t("back"),
        onClick: () => {
          view = "landing";
          render();
        }
      })
    );
  }

  // ——— Main render ———
  function render() {
    const root = document.getElementById("app");
    root.innerHTML = "";
    document.title = t("appTitle");
    document.documentElement.lang = lang === "mk" ? "mk" : "en";

    renderHeader(root);

    const shell = el("div", {
      class: "app-shell" + (view === "workspace" ? " has-nav" : "")
    });

    if (view === "workspace") {
      renderSideNav(shell);
    }

    const main = el("main", { class: "main", id: "main", tabindex: "-1" });

    if (view === "landing") {
      renderLanding(main);
    } else if (view === "about") {
      renderAbout(main);
    } else if (view === "privacy") {
      renderPrivacy(main);
    } else if (view === "export") {
      renderExport(main);
    } else if (view === "workspace") {
      renderMobileNav(main);
      renderGuidance(main);
      if (stage === "overview") renderOverview(main);
      else if (stage === "a") renderStageA(main);
      else if (stage === "b") renderStageB(main);
      else if (stage === "c") renderStageC(main);
      else if (stage === "d") renderStageD(main);
      else if (stage === "e") renderStageE(main);
      else if (stage === "f") renderStageF(main);
    }

    shell.appendChild(main);
    root.appendChild(shell);

    // Footer
    const footer = el("footer", { class: "app-footer" });
    footer.appendChild(el("div", { text: C.primaryCredit }));
    const mini = el("div", { class: "logo-mini" });
    mini.appendChild(
      el("img", {
        class: "ekolitika",
        src: C.assets.ekolitikaLogo,
        alt: "EKOLiTiKA"
      })
    );
    mini.appendChild(
      el("img", { class: "num", src: C.assets.numLogo, alt: "NUM" })
    );
    footer.appendChild(mini);
    root.appendChild(footer);

    // Toast host
    if (!document.getElementById("toast")) {
      const toastEl = el("div", {
        id: "toast",
        class: "toast hidden",
        role: "status",
        "aria-live": "polite"
      });
      document.body.appendChild(toastEl);
    }
  }

  // Boot
  function boot() {
    // Restore local project if opted in
    const saved = STORAGE.loadProject();
    if (saved && saved.meta) {
      project = saved;
      dismissedGuidance = new Set(
        (project.ui && project.ui.dismissedGuidance) || []
      );
      view = "workspace";
      stage = (project.ui && project.ui.lastStage) || "overview";
    }

    // Warn before leave if dirty and no opt-in
    window.addEventListener("beforeunload", (e) => {
      if (dirty && !STORAGE.isOptIn()) {
        e.preventDefault();
        e.returnValue = t("storageWarnLeave");
      }
    });

    render();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
