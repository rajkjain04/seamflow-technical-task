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
   * The hero's animated demo. It opens on the built-in examples below, labelled
   * as an illustration, and switches to real stored results when the API returns
   * them, relabelled as a replay. Both sets of labels live here.
   */
  demo: {
    example: {
      label: "Example result",
      tag: "Illustration",
      ariaLabel: "Animated example of classifications, shown as an illustration",
      note: "Example content. Not a live classification.",
      summaryLead: "Example results.",
    },
    live: {
      label: "Real result",
      tag: "Replay",
      ariaLabel: "Animated replay of real classifications stored on this deployment",
      note: "Replayed from stored results.",
      link: "Audit log",
      summaryLead: "Real results, replayed from the audit log.",
    },
    pause: "Pause the demo",
    play: "Play the demo",
    status: { received: "Image received", assessing: "Assessing", complete: "Complete", pending: "Pending" },
    timeLabel: "Time to verdict",
    /** Follows a count in the screen-reader summary: "3 of 4 criteria met". */
    summaryMet: "of 4 criteria met",
    /** Six built-in examples, alternating Hot Dog and Not Hot Dog, starting with Hot Dog. */
    examples: [
      {
        image: "/samples/thumbs/hotdog-classic.jpg",
        verdict: "hot_dog",
        subject: "Hot dog with mustard",
        time: "4.0 s",
        criteria: {
          real_food: { met: true, evidence: "A photograph of real food." },
          sausage: { met: true, evidence: "A cooked, frankfurter-style sausage." },
          split_bun: { met: true, evidence: "A split, elongated bread bun." },
          assembled: { met: true, evidence: "The sausage sits inside the bun." },
        },
      },
      {
        image: "/samples/thumbs/pizza.jpg",
        verdict: "not_hot_dog",
        subject: "Pizza with tomato and cheese",
        time: "3.8 s",
        criteria: {
          real_food: { met: true, evidence: "A photograph of real food." },
          sausage: { met: false, evidence: "No sausage is visible." },
          split_bun: { met: false, evidence: "A flat, round base, not a split bun." },
          assembled: { met: false, evidence: "No sausage in a bun." },
        },
      },
      {
        image: "/samples/thumbs/hotdog-chili.jpg",
        verdict: "hot_dog",
        subject: "Chilli dogs with cheese and onion",
        time: "4.3 s",
        criteria: {
          real_food: { met: true, evidence: "A photograph of real food on a plate." },
          sausage: { met: true, evidence: "A sausage shows under the chilli." },
          split_bun: { met: true, evidence: "A split, elongated white roll." },
          assembled: { met: true, evidence: "The sausage sits inside the roll." },
        },
      },
      {
        image: "/samples/thumbs/corn-dog.jpg",
        verdict: "not_hot_dog",
        subject: "Corn dogs on sticks",
        time: "4.4 s",
        criteria: {
          real_food: { met: true, evidence: "A photograph of real food." },
          sausage: { met: true, evidence: "A sausage on a stick, coated in batter." },
          split_bun: { met: false, evidence: "A batter coating, not a split bun." },
          assembled: { met: false, evidence: "No bun for the sausage to sit in." },
        },
      },
      {
        image: "/samples/thumbs/hotdog-loaded.jpg",
        verdict: "hot_dog",
        subject: "Hot dog with mash and crispy onions",
        time: "4.1 s",
        criteria: {
          real_food: { met: true, evidence: "A photograph of real food in a paper tray." },
          sausage: { met: true, evidence: "Both ends of a sausage are visible." },
          split_bun: { met: true, evidence: "A split, elongated bun." },
          assembled: { met: true, evidence: "The sausage sits inside the bun." },
        },
      },
      {
        image: "/samples/thumbs/shoe.jpg",
        verdict: "not_hot_dog",
        subject: "Red and white trainer",
        time: "3.6 s",
        criteria: {
          real_food: { met: false, evidence: "A shoe, not food." },
          sausage: { met: false, evidence: "No sausage is visible." },
          split_bun: { met: false, evidence: "No bun is visible." },
          assembled: { met: false, evidence: "Nothing to assemble." },
        },
      },
    ],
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
