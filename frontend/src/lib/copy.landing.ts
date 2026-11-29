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
    note: "Example content, shown to illustrate a result. Not a live classification.",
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
      body: "Hot Dog or Not Hot Dog. There is no third state and no score to interpret.",
    },
    {
      lead: "Four criteria",
      body: "A written standard decides it: real food, a sausage, a split bun, assembled.",
    },
    {
      lead: "One record per answer",
      body: "The verdict, the evidence, the model and the versions are stored with every result.",
    },
    {
      lead: "Private storage",
      body: "Uploaded images are held in a private store and served only through the application.",
    },
  ],

  howItWorks: {
    /** Step 01 until the sample tiles are live (FEATURES.samples). */
    uploadWithoutSamples: "Drop in an image or browse for one. JPEG, PNG or WebP.",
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
    definition:
      "A hot dog is a real, edible, cooked sausage (frankfurter-style, any similar sausage, or a plant-based substitute) served inside a split, elongated bread bun. Toppings are irrelevant.",
    criteriaHeading: "The four criteria",
    ruleHeading: "The rule",
    rule: [
      { when: "All four criteria met", verdict: "hot_dog" },
      { when: "Anything else", verdict: "not_hot_dog" },
    ],
    ruleNote:
      "The rule is applied in code, not by the model. It is structural on purpose: a camera can check for a bun, not for a recipe.",
    casesHeading: "Hard cases",
    cases: [
      {
        input: "Corn dog",
        verdict: "not_hot_dog",
        decides: "Split bun: not met.",
        body: "The sausage is in batter, on a stick.",
      },
      {
        input: "Bratwurst in a bun",
        verdict: "hot_dog",
        decides: "All four: met.",
        body: "Any cooked sausage in a split bun counts. The standard does not ask for a frankfurter.",
      },
      {
        input: "A drawing of a hot dog",
        verdict: "not_hot_dog",
        decides: "Real food: not met.",
        body: "A depiction is assessed as a depiction. It is not food, however accurate.",
      },
    ],
  },

  capabilities: {
    items: [
      {
        label: "Reliability",
        title: "A verdict you get every time.",
        body: "The model reports on four criteria in a fixed schema and code derives the verdict, so the same evidence always gives the same answer. Failures are reported as errors, never dressed up as a result.",
        details: [
          { key: "Possible results", value: "2" },
          { key: "Primary model timeout", value: "25 s" },
          { key: "Fallback model", value: "1 attempt, 20 s" },
        ],
      },
      {
        label: "Explainability",
        title: "Evidence for every verdict.",
        body: "Each result lists the four criteria, met or not met, with what the model saw for each one, and one sentence naming the criterion that decided it.",
        details: [
          { key: "Criteria shown", value: "4 of 4" },
          { key: "Confidence", value: "High, medium or low" },
        ],
      },
      {
        label: "Traceability",
        title: "A record behind every result.",
        body: "Every answer is stored at a permanent link with what produced it, so a result can be traced to the exact image and the exact rule.",
        details: [
          { key: "Image", value: "SHA-256 fingerprint" },
          { key: "Model", value: "The model that answered" },
          { key: "Versions", value: "Prompt, schema, policy" },
        ],
      },
      {
        label: "Production controls",
        title: "Guard rails before the model is called.",
        body: "Uploads are checked by content, not by file name, then re-encoded with their metadata removed. Requests are rate limited per connection and capped per day. Images go to private storage.",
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
