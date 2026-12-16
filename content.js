/**
 * Curated methods, question library and guidance helpers.
 * Transparent, rule-based – not AI.
 */
window.GW_CONTENT = {
  methods: {
    individual: {
      id: "individual",
      labelKey: "methodIndividual",
      reveals: {
        en: "Personal experiences, detailed stories, sensitive topics that people may not share in groups.",
        mk: "Лични искуства, детални приказни, чувствителни теми што луѓето можеби не би ги споделиле во група."
      },
      misses: {
        en: "Group dynamics, collective priorities, how people influence one another.",
        mk: "Групна динамика, колективни приоритети, како луѓето влијаат еден на друг."
      },
      prep: {
        en: "Quiet space or private call, clear introduction of purpose and choice, note-taking plan, time buffer.",
        mk: "Тивок простор или приватен повик, јасен вовед за целта и изборот, план за бележење, временски резерва."
      },
      cautions: {
        en: "Do not promise confidentiality you cannot keep. Avoid leading questions. Respect when someone declines.",
        mk: "Не ветувајте доверливост што не можете да ја одржите. Избегнувајте водечки прашања. Почитувајте кога некој одбива."
      }
    },
    smallGroup: {
      id: "smallGroup",
      labelKey: "methodSmallGroup",
      reveals: {
        en: "Shared experiences, points of agreement and disagreement, how people talk about priorities together.",
        mk: "Заеднички искуства, точки на согласност и несогласување, како луѓето заедно зборуваат за приоритети."
      },
      misses: {
        en: "Quieter voices, highly personal or stigmatised experiences.",
        mk: "Пoтивките гласови, високо лични или стигматизирани искуства."
      },
      prep: {
        en: "Small number of participants, facilitation plan, ground rules, accessible venue or platform, timekeeper.",
        mk: "Мал број учесници, план за фасилитирање, основни правила, пристапен простор или платформа, чувар на време."
      },
      cautions: {
        en: "Watch for dominant speakers. Offer alternative ways to contribute. Do not pressure consensus.",
        mk: "Внимавајте на доминантни говорници. Понудете алтернативни начини за придонес. Не притискајте консензус."
      }
    },
    observation: {
      id: "observation",
      labelKey: "methodObservation",
      reveals: {
        en: "How spaces are used, routines, informal interactions, barriers that are hard to put into words.",
        mk: "Како се користат просторите, рутини, неформални интеракции, бариери што е тешко да се опишат со зборови."
      },
      misses: {
        en: "People’s own meanings, history, and reasons behind what you see.",
        mk: "Сопствените значења на луѓето, историјата и причините зад она што го гледате."
      },
      prep: {
        en: "Clear focus, permission where needed, note structure (what / where / when), short sessions.",
        mk: "Јасен фокус, дозвола каде што е потребна, структура на белешки (што / каде / кога), кратки сесии."
      },
      cautions: {
        en: "Observation is partial. Avoid interpreting behaviour as proof of need without asking people.",
        mk: "Набљудувањето е делумно. Избегнувајте да го толкувате однесувањето како доказ за потреба без да прашате луѓе."
      }
    },
    questionnaire: {
      id: "questionnaire",
      labelKey: "methodQuestionnaire",
      reveals: {
        en: "Patterns across more people when questions are clear and the sample is appropriate.",
        mk: "Обрасци кај повеќе луѓе кога прашањата се јасни и примерокот е соодветен."
      },
      misses: {
        en: "Nuance, unexpected themes, reasons behind answers, people who do not complete forms.",
        mk: "Нијанси, неочекувани теми, причини зад одговорите, луѓе што не пополнуваат формулари."
      },
      prep: {
        en: "Short form, plain language, pilot with a few people, accessible formats, clear purpose statement.",
        mk: "Краток формулар, едноставен јазик, проба со неколку луѓе, пристапни формати, јасна изјава за цел."
      },
      cautions: {
        en: "Do not treat low response as silence of the whole community. Keep questionnaires distinct from interview prompts.",
        mk: "Не третирајте низок одговор како молк на целата заедница. Држете ги прашалниците одвоени од интервју прашањата."
      }
    },
    review: {
      id: "review",
      labelKey: "methodReview",
      reveals: {
        en: "What has already been documented, previous recommendations, gaps in existing material.",
        mk: "Што веќе е документирано, претходни препораки, празнини во постоечкиот материјал."
      },
      misses: {
        en: "Lived experience since the documents were written, informal knowledge, excluded voices.",
        mk: "Живеено искуство откако се напишани документите, неформално знаење, исклучени гласови."
      },
      prep: {
        en: "List sources, note dates and limitations, extract relevant points, mark what needs updating.",
        mk: "Наведете извори, забележете датуми и ограничувања, извлечете релевантни точки, означете што треба ажурирање."
      },
      cautions: {
        en: "Old reports may not reflect current reality. Check who was included and who was not.",
        mk: "Старите извештаи можеби не ја одразуваат тековната реалност. Проверете кој бил вклучен и кој не."
      }
    },
    mapping: {
      id: "mapping",
      labelKey: "methodMapping",
      reveals: {
        en: "Spatial patterns, relative priorities, relationships between places, services or issues.",
        mk: "Просторни обрасци, релативни приоритети, односи меѓу места, услуги или прашања."
      },
      misses: {
        en: "Deep personal stories, reasons that are not easy to place on a map or ranking.",
        mk: "Длабоки лични приказни, причини што не е лесно да се стават на мапа или ранг."
      },
      prep: {
        en: "Simple materials or digital board, clear instructions, time for discussion after ranking or mapping.",
        mk: "Едноставни материјали или дигитална табла, јасни инструкции, време за дискусија по рангирање или мапирање."
      },
      cautions: {
        en: "Rankings can hide disagreement. Record minority views. Keep the activity light and voluntary.",
        mk: "Рангирањата можат да го сокријат несогласувањето. Запишете ги малцинските гледишта. Држете ја активноста лесна и доброволна."
      }
    }
  },

  questionLibrary: {
    strengths: {
      en: [
        "What already works well here that people rely on?",
        "Which local strengths or relationships help people manage everyday challenges?",
        "What spaces, skills or networks feel important to protect or build on?"
      ],
      mk: [
        "Што веќе добро функционира овде и на што луѓето се потпираат?",
        "Кои локални силни страни или односи им помагаат на луѓето да се справат со секојдневните предизвици?",
        "Кои простори, вештини или мрежи се важни да се заштитат или да се гради врз нив?"
      ]
    },
    everyday: {
      en: [
        "What does a typical day or week look like in relation to this concern?",
        "When does this issue show up most clearly in daily life?",
        "What do people already do to cope or adapt?"
      ],
      mk: [
        "Како изгледа типичен ден или недела во однос на оваа загриженост?",
        "Кога ова прашање најјасно се појавува во секојдневниот живот?",
        "Што веќе прават луѓето за да се справат или прилагодат?"
      ]
    },
    barriers: {
      en: [
        "What makes it harder for people to access support or take part?",
        "Are there practical, social or information barriers that come up often?",
        "Who tends to be left out, and what gets in the way?"
      ],
      mk: [
        "Што им отежнува на луѓето да пристапат до поддршка или да учествуваат?",
        "Дали има практични, социјални или информациски бариери што често се појавуваат?",
        "Кој обично останува надвор, и што стои на патот?"
      ]
    },
    differences: {
      en: [
        "Do different groups experience this differently? In what ways?",
        "Where do people’s accounts agree, and where do they diverge?",
        "What might explain those differences?"
      ],
      mk: [
        "Дали различни групи го доживуваат ова различно? На кои начини?",
        "Каде се согласуваат сметките на луѓето, а каде се разминуваат?",
        "Што би можело да ги објасни тие разлики?"
      ]
    },
    overlooked: {
      en: [
        "Whose experience is rarely heard when this topic is discussed?",
        "What would someone who is not usually invited say about this?",
        "Are there quieter or less visible perspectives we should actively seek?"
      ],
      mk: [
        "Чие искуство ретко се слуша кога се дискутира оваа тема?",
        "Што би рекол некој што обично не е поканет за ова?",
        "Дали има потивки или помалку видливи перспективи што активно треба да ги бараме?"
      ]
    },
    priorities: {
      en: [
        "If people could change one thing related to this concern, what would matter most?",
        "How do people rank the importance of different aspects of this issue?",
        "What would “better” look like in practical terms?"
      ],
      mk: [
        "Ако луѓето би можеле да сменат една работа поврзана со оваа загриженост, што би било најважно?",
        "Како луѓето ги рангираат важностите на различни аспекти на ова прашање?",
        "Како би изгледало „подобро“ во практични термини?"
      ]
    },
    responses: {
      en: [
        "What existing efforts already help, even a little?",
        "What kinds of response would feel realistic and respectful here?",
        "What should be avoided because it has not worked or caused harm?"
      ],
      mk: [
        "Кои постоечки напори веќе помагаат, дури и малку?",
        "Какви одговори би биле реални и почитувачки овде?",
        "Што треба да се избегнува затоа што не функционирало или предизвикало штета?"
      ]
    },
    followup: {
      en: [
        "Can you say more about that?",
        "What would help me understand that better?",
        "Is there an example you are willing to share?",
        "How does that compare with other people’s experiences you know of?"
      ],
      mk: [
        "Можете ли да кажете повеќе за тоа?",
        "Што би ми помогнало подобро да го разберам тоа?",
        "Дали има пример што сте подготвени да го споделите?",
        "Како тоа се споредува со искуствата на други луѓе што ги знаете?"
      ]
    }
  },

  /**
   * Rule-based guidance. Returns array of { id, messageKey, whyKey }.
   * Dismissible; never claims verification.
   */
  getGuidance(project) {
    const tips = [];
    const a = project.stageA || {};
    const c = project.stageC || {};
    const e = project.stageE || {};
    const b = project.stageB || {};

    if (!a.concern || !String(a.concern).trim()) {
      tips.push({ id: "empty-concern", messageKey: "gEmptyConcern", whyKey: "guidanceWhy" });
    }

    const evidenceCount = (e.notes || []).length;
    if (evidenceCount === 0) {
      tips.push({ id: "no-evidence", messageKey: "gNoEvidence", whyKey: "guidanceWhy" });
    }

    const perspectives = c.perspectives || [];
    if (perspectives.length > 0) {
      const onlyYes = perspectives.every((p) => p.currentlyParticipate === "yes");
      if (onlyYes) {
        tips.push({ id: "only-participants", messageKey: "gOnlyParticipants", whyKey: "guidanceWhy" });
      }
    }

    const sources = b.sources || [];
    if (sources.some((s) => s.dateUnknown || !s.date)) {
      tips.push({ id: "unknown-dates", messageKey: "gUnknownDates", whyKey: "guidanceWhy" });
    }

    // Simple theme frequency (user tags)
    const themeCounts = {};
    (e.notes || []).forEach((n) => {
      (n.themeTags || [])
        .split(/[,;]/)
        .map((t) => t.trim().toLowerCase())
        .filter(Boolean)
        .forEach((t) => {
          themeCounts[t] = (themeCounts[t] || 0) + 1;
        });
    });
    const singleThemes = Object.keys(themeCounts).filter((t) => themeCounts[t] === 1);
    if (evidenceCount >= 1 && singleThemes.length > 0 && evidenceCount < 4) {
      tips.push({ id: "single-account", messageKey: "gSingleAccount", whyKey: "guidanceWhy" });
    }

    if (a.proposedSolution && String(a.proposedSolution).trim() && evidenceCount === 0) {
      tips.push({ id: "solution-without-need", messageKey: "gSolutionWithoutNeed", whyKey: "guidanceWhy" });
    }

    // Conflicting: user marked related IDs or alternative explanations present
    const hasConflict = (e.notes || []).some(
      (n) =>
        (n.alternatives && String(n.alternatives).trim()) ||
        (n.relatedIds && String(n.relatedIds).trim())
    );
    if (hasConflict) {
      tips.push({ id: "conflicting", messageKey: "gConflicting", whyKey: "guidanceWhy" });
    }

    return tips;
  }
};
