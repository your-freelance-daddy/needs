/**
 * Clearly labelled fictional example project.
 * Never mixed into a real project without explicit user choice.
 */
window.GW_EXAMPLE = {
  meta: {
    schemaVersion: 1,
    isExample: true,
    exampleLabel: "FICTIONAL EXAMPLE — for demonstration only",
    createdAt: "2025-11-12T10:00:00.000Z",
    updatedAt: "2025-11-12T10:00:00.000Z",
    appVersion: "1.0.0"
  },
  stageA: {
    teamName: "Green Corner Collective (example)",
    projectTitle: "Neighbourhood green corners — listening first",
    community: "Residents around the old market square",
    location: "Central Skopje neighbourhood (fictional composite)",
    concern:
      "Some residents say there is nowhere nearby for children and older people to sit outside without traffic noise. Others say the square already has enough seating and that maintenance is the real issue.",
    proposedSolution:
      "A small new planted seating area has been suggested by a volunteer group, but it is not yet clear whether this matches what different residents want or whether existing benches and shade could be improved instead.",
    prompt:
      "A short neighbourhood walk organised by volunteers raised comments about heat, noise and lack of shade. The group paused before designing anything.",
    known:
      "There are three existing benches near the square, one of which is damaged. A municipal plan from 2019 mentioned ‘pocket greening’ but status is unclear. A local school uses the square edge for pickup.",
    assumed:
      "Assumed that more planting is widely wanted. Assumed that the damaged bench is still used. These assumptions need checking.",
    questions: [
      "What do different age groups value about the square today?",
      "Where do people currently sit, rest or wait, and what gets in the way?",
      "What would make the space feel more usable in summer heat?",
      "Are there maintenance or safety concerns that matter more than new features?"
    ]
  },
  stageB: {
    sources: [
      {
        id: "src-1",
        title: "Municipal pocket-greening note (2019)",
        date: "2019",
        dateUnknown: false,
        link: "",
        contributes: "Mentions the square as a possible micro-greening site.",
        limitations: "Outdated; no evidence of implementation or recent consultation.",
        needsUpdate: "Current status of the plan and any budget decisions."
      },
      {
        id: "src-2",
        title: "Informal volunteer walk notes",
        date: "",
        dateUnknown: true,
        link: "",
        contributes: "Raised heat, noise and seating comments from a small mixed group.",
        limitations: "Not systematic; participants were already connected to the volunteer group.",
        needsUpdate: "Broader perspectives, especially people who did not join the walk."
      }
    ],
    strengths: [
      "Active volunteer group already organising small clean-ups",
      "School staff open to short conversations at pickup time",
      "Existing trees on one side of the square provide partial shade",
      "Informal network of older residents who meet near the kiosk"
    ],
    initiatives: [
      "Volunteer clean-up days (seasonal)",
      "School parent chat group (informal)"
    ],
    collaborators: [
      "Local school contact (to be approached carefully)",
      "Kiosk owner (observes daily use)",
      "Municipal green-space desk (status of 2019 note)"
    ]
  },
  stageC: {
    perspectives: [
      {
        id: "p-1",
        perspective: "Parents of young children",
        whyMatters: "Use the square edge at pickup; concerned about traffic and heat while waiting.",
        currentlyParticipate: "partly",
        invitationApproach: "Short conversations at school gate with school agreement; optional written note.",
        barriers: "Time pressure at pickup; may not want long interviews.",
        adjustments: "Very short prompts; option to reply later by message if they choose.",
        methodIntended: "Brief individual conversations",
        status: "not_approached"
      },
      {
        id: "p-2",
        perspective: "Older residents who use the kiosk area",
        whyMatters: "Regular presence; knowledge of how seating and shade are used across the day.",
        currentlyParticipate: "no",
        invitationApproach: "Introduction via a known neighbour; daytime visit to the kiosk area.",
        barriers: "Mobility; possible distrust of ‘projects’.",
        adjustments: "Meet where they already sit; no forms required.",
        methodIntended: "Individual conversations",
        status: "not_approached"
      },
      {
        id: "p-3",
        perspective: "People who pass through but do not stay",
        whyMatters: "May have different needs (e.g. clear paths, lighting) than those who sit.",
        currentlyParticipate: "no",
        invitationApproach: "Short intercept conversations at different times of day.",
        barriers: "In a hurry; may not stop.",
        adjustments: "One or two questions only; clear that participation is optional.",
        methodIntended: "Very short conversations or observation notes",
        status: "not_approached"
      }
    ]
  },
  stageD: {
    researchPurpose:
      "To understand how different residents experience the square and what would make outdoor rest more possible, before deciding whether new planting, repair of existing seating, or another response is appropriate.",
    encounterFormat: "Mostly short individual conversations; some observation of how space is used.",
    availableTime: "Two half-days over two weeks, plus one short school-gate window.",
    setting: "in_person",
    groupSize: "Mostly 1:1; no large groups planned.",
    languageAccess: "Macedonian primary; simple wording; option for a second language if a participant requests and a suitable person is available.",
    childrenInvolved: "yes",
    sensitiveSubject: "no",
    selectedMethods: ["individual", "observation", "review"],
    selectedQuestions: [
      "What already works well here that people rely on?",
      "Where do people currently sit, rest or wait, and what gets in the way?",
      "What would make the space feel more usable in summer heat?",
      "Whose experience is rarely heard when this topic is discussed?"
    ],
    customQuestions: [],
    kitIntro:
      "We are volunteers trying to understand how the square works for different people before suggesting any changes. You do not have to answer anything. If you prefer to stop at any time, that is fine.",
    kitOutline: "Introduction (2 min) → 3–4 open questions (10–15 min) → closing and how findings will be shared (2 min).",
    kitRoles: "One person leads the conversation; one takes brief notes (with permission).",
    kitReminders: "No names in notes. Offer a simple way to hear what happens next. Follow school safeguarding rules at the gate.",
    kitClosing:
      "Thank you. We will share a short summary of themes (not individual stories) with people who took part if they want it. Contact: [team contact to be added]."
  },
  stageE: {
    notes: [
      {
        id: "ev-1",
        date: "2025-11-05",
        dateUnknown: false,
        method: "Individual conversation",
        participantDesc: "Parent waiting at school gate, late afternoon",
        reported:
          "Said the damaged bench is avoided because it feels unsafe. Prefers to stand closer to the road to watch traffic. Shade is the main summer issue for waiting with a small child.",
        paraphraseOrQuote: "paraphrase",
        themeTags: "seating, safety, shade, school pickup",
        interpretation: "Repair and shade may matter more than new decorative planting for this user group.",
        alternatives: "Possibly the person prefers standing for other reasons not stated.",
        relatedIds: "",
        openQuestions: "How many other parents avoid the damaged bench?"
      },
      {
        id: "ev-2",
        date: "2025-11-06",
        dateUnknown: false,
        method: "Individual conversation",
        participantDesc: "Older resident near kiosk, mid-morning",
        reported:
          "Uses the square mainly to meet neighbours. Values the existing trees. Worries that new planting without watering will die and look worse. Thinks noise from traffic has increased.",
        paraphraseOrQuote: "paraphrase",
        themeTags: "trees, maintenance, noise, social use",
        interpretation: "Maintenance capacity and existing social use should be central.",
        alternatives: "",
        relatedIds: "ev-1",
        openQuestions: "Who currently waters or maintains anything in the square?"
      },
      {
        id: "ev-3",
        date: "",
        dateUnknown: true,
        method: "Observation",
        participantDesc: "General use, afternoon",
        reported:
          "Between 15:00 and 16:00 most people passed through without stopping. Two people sat on the intact bench for under five minutes. Damaged bench unused. School-side pavement crowded at pickup.",
        paraphraseOrQuote: "paraphrase",
        themeTags: "use patterns, seating, school pickup",
        interpretation: "Seating may be less used than assumed; pickup congestion is visible.",
        alternatives: "Weather or day of week may affect patterns; single observation only.",
        relatedIds: "ev-1",
        openQuestions: "Patterns on other days and at other times?"
      }
    ]
  },
  stageF: {
    consideredOutcomes: ["investigate", "support", "adapt", "share"],
    considerations: {
      connection:
        "Evidence so far points to shade, bench condition and pickup crowding more than a brand-new planted feature. Sample is still small.",
      people:
        "Parents at pickup and older kiosk users are partially heard. People who only pass through and residents further from the square are not yet included.",
      existing:
        "Volunteer clean-ups and school relationship are assets. 2019 municipal note needs status check before proposing new capital work.",
      resources:
        "Team capacity is limited to listening and light coordination. Any physical work would need municipal or other partners.",
      responsibilities:
        "Clarify who can authorise bench repair or tree work. Do not create expectations the team cannot meet.",
      risks:
        "Raising hopes for a new garden without maintenance plan. Working near school requires safeguarding compliance.",
      feedback:
        "Plan a short public note of themes (no names) for participants who want it, and a conversation with the municipal desk.",
      checkFirst:
        "Status of 2019 plan; who maintains existing benches; whether school permits short gate conversations."
    },
    nextSteps: [
      {
        id: "ns-1",
        action: "Confirm with municipal green-space contact whether the 2019 note is active.",
        responsible: "Team coordinator",
        timing: "Within two weeks",
        consult: "Municipal desk; share only non-personal summary",
        learn: "Whether repair or micro-greening routes exist",
        shareBack: "Update participants who asked to be informed"
      },
      {
        id: "ns-2",
        action: "Two more short conversations with older residents and one observation at a different time.",
        responsible: "Listening pair",
        timing: "Next 10 days",
        consult: "None beyond participants",
        learn: "Whether shade and maintenance themes hold",
        shareBack: "Include in theme summary"
      }
    ]
  },
  ui: {
    dismissedGuidance: [],
    lastStage: "a"
  }
};
