/**
 * Landing-page copy added with the full landing page. The hero, "How it works"
 * and final call to action keep their strings in `copy.ts`; everything new is
 * here. British English. Only claims that are true of the build.
 */
export const LANDING = {
  hero: {
    /** The same words as COPY.landing.h1, split where the line should break. */
    h1Lines: ["Is it a hot dog?", "A definitive answer, with the evidence."],
    secondary: "See how it works",
  },

  /**
   * The hero's animated demo: two example results played on a loop. Example
   * content only, labelled as such on the page; it makes no request.
   */
  demo: {
    label: "Example result",
    tag: "Illustration",
    ariaLabel: "Animated example of two classifications, shown as an illustration",
    summary:
      "Two example results. A hot dog with mustard meets all four criteria, so the result is Hot Dog. A pizza is real food but has no sausage and no split bun, so the result is Not Hot Dog.",
    pause: "Pause the example",
    play: "Play the example",
    status: { received: "Image received", assessing: "Assessing", complete: "Complete", pending: "Pending" },
    note: "Example content. Not a live classification.",
    scenarios: [
      {
        image: "/samples/thumbs/hotdog-classic.jpg",
        verdict: "hot_dog",
        subject: "Hot dog with mustard",
        criteria: {
          real_food: { met: true, evidence: "A photograph of real food." },
          sausage: { met: true, evidence: "A cooked, frankfurter-style sausage." },
          split_bun: { met: true, evidence: "A split, elongated bread bun." },
          assembled: { met: true, evidence: "The sausage sits inside the bun." },
        },
        record: [
          { label: "Record", value: "3F9A12C4" },
          { label: "Model", value: "claude-opus-5-5" },
          { label: "Time to verdict", value: "4.0 s" },
        ],
      },
      {
        image: "/samples/thumbs/pizza.jpg",
        verdict: "not_hot_dog",
        subject: "Pizza with tomato and cheese",
        criteria: {
          real_food: { met: true, evidence: "A photograph of real food." },
          sausage: { met: false, evidence: "No sausage is visible." },
          split_bun: { met: false, evidence: "A flat, round base, not a split bun." },
          assembled: { met: false, evidence: "No sausage in a bun." },
        },
        record: [
          { label: "Record", value: "B71E05D2" },
          { label: "Model", value: "claude-opus-5-5" },
          { label: "Time to verdict", value: "3.8 s" },
        ],
      },
    ],
  },

  /** The hero's coded preview. Example content, labelled as such on the page. */
  preview: {
    label: "Example result",
    tag: "Illustration",
    ariaLabel: "Example result, shown as an illustration",
    subject: "Hot dog with mustard",
    explanation: "A cooked sausage sits inside a split, elongated bun, so all four criteria are met.",
    evidence: {
      real_food: "A photograph of real food on a plate.",
      sausage: "A cooked, frankfurter-style sausage.",
      split_bun: "A split, elongated bread bun.",
      assembled: "The sausage sits inside the bun.",
    },
    record: [
      { label: "Record", value: "3F9A12C4" },
      { label: "Model", value: "claude-opus-5-5" },
      { label: "Time to verdict", value: "4.0 s" },
    ],
    note: "Example content, shown to illustrate a result. Not a live classification.",
  },

  proof: [
    {
      lead: "Two results",
      body: "No third state. No maybe.",
    },
    {
      lead: "Four criteria",
      body: "Real food, sausage, split bun, assembled.",
    },
    {
      lead: "One record per answer",
      body: "Verdict, evidence, model and versions.",
    },
    {
      lead: "Private storage",
      body: "Images are served only through the app.",
    },
  ],

  howItWorks: {
    /** Step 01 until the sample tiles are live (FEATURES.samples). */
    uploadWithoutSamples: "Drop an image or browse for one.",
    /** One line of specifics under each step, in order. */
    details: [
      "JPEG, PNG or WebP, up to 4 MB",
      "4 criteria, each met or not met",
      "4 of 4 met → Hot Dog",
      "/results/<record id>",
    ],
  },

  standard: {
    eyebrow: "The standard",
    heading: "Four criteria. One rule.",
    version: "Hot Dog Standard v1.0",
    definition: "A real, cooked sausage inside a split, elongated bun. Toppings are irrelevant.",
    criteriaHeading: "The four criteria",
    ruleHeading: "The rule",
    rule: [
      { when: "All four criteria met", verdict: "hot_dog" },
      { when: "Anything else", verdict: "not_hot_dog" },
    ],
    ruleNote: "Structural on purpose: cameras see buns, not recipes.",
    casesHeading: "Hard cases",
    cases: [
      {
        input: "Corn dog",
        verdict: "not_hot_dog",
        decides: "Split bun: not met.",
        body: "In batter, on a stick.",
      },
      {
        input: "Bratwurst in a bun",
        verdict: "hot_dog",
        decides: "All four: met.",
        body: "Any cooked sausage counts.",
      },
      {
        input: "A drawing of a hot dog",
        verdict: "not_hot_dog",
        decides: "Real food: not met.",
        body: "A depiction, however accurate.",
      },
    ],
  },

  capabilities: {
    items: [
      {
        label: "Reliability",
        title: "A verdict, every time.",
        body: "Code derives it: same evidence, same verdict. Failures are errors.",
        details: [
          { key: "Possible results", value: "2" },
          { key: "Primary model timeout", value: "25 s" },
          { key: "Fallback model", value: "1 attempt, 20 s" },
        ],
      },
      {
        label: "Explainability",
        title: "Evidence for every verdict.",
        body: "What the model saw per criterion, and which one decided.",
        details: [
          { key: "Criteria shown", value: "4 of 4" },
          { key: "Confidence", value: "High, medium or low" },
        ],
      },
      {
        label: "Traceability",
        title: "A record behind every result.",
        body: "Each result traces to the exact image and rule.",
        details: [
          { key: "Image", value: "SHA-256 fingerprint" },
          { key: "Model", value: "The model that answered" },
          { key: "Versions", value: "Prompt, schema, policy" },
        ],
      },
      {
        label: "Production controls",
        title: "Guard rails before the model is called.",
        body: "Files checked by content, not name. Rate limited, capped daily.",
        details: [
          { key: "Upload limit", value: "4 MB" },
          { key: "Accepted formats", value: "JPEG, PNG, WebP" },
          { key: "Metadata", value: "Removed on re-encode" },
          { key: "Image storage", value: "Private" },
        ],
      },
    ],
  },

  finalCta: {
    status: "Check system status",
  },
} as const;
