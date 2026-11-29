/**
 * All product copy lives here. British English. Tone: precise, calm, slightly
 * dry. Numbers over adjectives, no exclamation marks.
 */
export const COPY = {
  brand: {
    name: "HOTDOG",
    descriptor: "Hot Dog Verification Platform",
    pitch: "HOTDOG answers one question about any image, definitively: Hot Dog or Not Hot Dog.",
    positioning:
      "Most classifiers return a label and a score. HOTDOG returns a decision, the evidence behind it and a record of how it was made.",
    metaDescription:
      "HOTDOG assesses any image against a written four-point standard and returns a definitive result, Hot Dog or Not Hot Dog, with the evidence for it.",
  },

  meta: {
    homeTitle: "HOTDOG | Hot Dog Verification Platform",
    titleTemplate: "%s | HOTDOG",
  },

  nav: {
    overview: "Overview",
    classify: "Classify",
    auditLog: "Audit log",
    status: "System status",
    cta: "Classify an image",
  },

  landing: {
    eyebrow: "Hot Dog Verification Platform",
    h1: "Is it a hot dog? A definitive answer, with the evidence.",
    subhead:
      "Upload any image. HOTDOG assesses it against a written four-point standard and returns one of two results: Hot Dog or Not Hot Dog. Every result is explained and stored.",
    cta: {
      primary: "Classify an image",
      auditLog: "View the audit log",
      note: "No sign-up.",
      noteWithSamples: "No sign-up. Try a sample image in one click.",
    },
    results: {
      eyebrow: "Two possible results",
      caption: "No third state, and no \"maybe\".",
    },
    howItWorks: {
      eyebrow: "How it works",
      heading: "From image to verdict in four steps",
      steps: [
        { n: "01", title: "Upload", body: "Drop in an image, browse for one or pick a sample. JPEG, PNG or WebP." },
        {
          n: "02",
          title: "Assess",
          body: "A vision model checks the image against the four criteria of the Hot Dog Standard and reports what it sees in a fixed schema.",
        },
        {
          n: "03",
          title: "Decide",
          body: "Code applies the rule, not the model. All four criteria met is Hot Dog. Anything else is Not Hot Dog.",
        },
        {
          n: "04",
          title: "Record",
          body: "The verdict, the evidence, the model and the versions are stored at a permanent link.",
        },
      ],
    },
    capabilities: {
      eyebrow: "Capabilities",
      heading: "Everything behind the verdict",
      items: [
        {
          title: "A definitive answer.",
          body: "Two possible results and no \"maybe\". A pizza, a shoe and a drawing of a hot dog are all Not Hot Dog, and the result says why.",
        },
        {
          title: "Evidence for every verdict.",
          body: "Each result lists the four criteria, met or not met, with what the model saw for each one.",
        },
        {
          title: "A written standard.",
          body: "Real food, a sausage, a split bun, assembled. The standard is versioned, and its version is stored with every result.",
        },
        {
          title: "Built to run in production.",
          body: "Uploads are validated and re-encoded, requests are rate limited, and a second model takes over if the first fails to answer in time.",
        },
      ],
    },
    finalCta: {
      heading: "Put an image to the test.",
      body: "Upload it, get the verdict, read the evidence. It takes seconds and no sign-up.",
    },
  },

  footer: {
    legal:
      "HOTDOG is a demonstration product, not a commercial service. Results are AI-generated. The name and \"Hot Dog / Not Hot Dog\" are a nod to HBO's Silicon Valley. HOTDOG is not affiliated with HBO.",
    build: "Build",
  },

  demoBanner:
    "Demo environment. Images you upload are stored and can be seen by anyone with the link. Don't upload personal or confidential images.",
  // Use this wording once the audit log (FEATURES.auditLog) is live.
  demoBannerWithAuditLog:
    "Demo environment. Images you upload are stored and can be seen by anyone with the link or the audit log. Don't upload personal or confidential images.",

  classify: {
    title: "Classify",
    eyebrow: "Classify",
    h1: "Hot dog or not?",
    subhead: "Upload an image. HOTDOG returns Hot Dog or Not Hot Dog, with the evidence.",
    dropzone: {
      prompt: "Drop an image here, or click to browse",
      formats: "JPEG, PNG or WebP",
      paste: "You can also paste from the clipboard with ⌘V or Ctrl+V.",
    },
    samples: {
      heading: "No hot dog to hand? Try a sample.",
      body: "One click. Each sample is classified live and stored as a real result.",
    },
    notConnected: {
      label: "Not yet available",
      body: "Classification is being connected. Uploads are switched off until the service is live.",
    },
  },

  verdict: { hot_dog: "Hot Dog", not_hot_dog: "Not Hot Dog" },
  verdictNote: {
    hot_dog: "All four criteria of the Hot Dog Standard are met.",
    not_hot_dog: "At least one criterion is not met. The explanation names it.",
  },

  criteria: {
    real_food: { label: "Real food", body: "A real, edible item, not a toy, drawing or costume." },
    sausage: { label: "Sausage", body: "A cooked sausage, frankfurter-style, similar or plant-based." },
    split_bun: { label: "Split bun", body: "A split, elongated bun or roll." },
    assembled: { label: "Assembled", body: "The sausage sits inside the bun." },
    met: "Met",
    notMet: "Not met",
  },

  confidence: {
    high: "Every deciding element is clearly visible.",
    medium: "A deciding element is partly hidden or inferred.",
    low: "The image is unclear. The verdict stands, and is worth a second look.",
    footnote: "Confidence is the model's own band, not a calibrated probability.",
  },

  status: {
    title: "System status",
    eyebrow: "System status",
    h1: "Service health",
    subhead: "Checked live each time this page loads, over the private link between the web app and the API.",
    rows: {
      frontend: "Web application",
      backend: "Hot Dog API",
      database: "Database",
      connection: "Connection",
      commit: "API build",
      latency: "Response time",
      checked: "Checked (UTC)",
    },
    state: {
      operational: "Operational",
      degraded: "Degraded",
      unreachable: "Unreachable",
      unknown: "Unknown",
      dbOk: "Connected",
      dbNotConfigured: "Not configured",
      dbError: "Error",
    },
    connection: {
      binding: "Private service binding",
      local: "Local default (no service binding set)",
    },
    unreachable: {
      heading: "Backend unreachable",
      body: "The web application is running, but it could not get a health report from the Hot Dog API.",
      reason: {
        timeout: "The request timed out after 5 seconds.",
        network: "The connection failed.",
        bad_response: "The response was not a valid health report.",
      },
    },
    degraded: "The API answered, but reported a failed check. Classification may be unavailable.",
    none: "–",
    loadingState: {
      heading: "Running health checks",
      body: "Contacting the Hot Dog API and its database over the private service link.",
      checking: "Checking",
    },
    operational: {
      heading: "All systems operational",
      body: "The web application, the Hot Dog API and the database all passed their checks.",
    },
  },

  notFound: {
    title: "Not on the record",
    h1: "Not on the record.",
    body: "We couldn't find that page. If you followed a link to a result, check the record ID.",
    wink: "Verdict: Not a Page.",
    action: "Back to the overview",
  },

  appError: {
    h1: "Something went wrong.",
    body: "The page could not be shown. Try again; if it keeps failing, the service may be restarting.",
    action: "Try again",
    reference: "Reference",
  },

  clientErrors: {
    connectionLost: "Connection lost. Check your network and try again.",
    heic: "iPhone HEIC photos aren't supported. Export the photo as JPEG, or take a screenshot of it.",
  },

  /** One message per API error code. The backend returns the code; the UI shows this text. */
  errors: {
    BAD_REQUEST: "That request wasn't valid. Choose one image and try again.",
    NOT_FOUND: "We couldn't find that record. Check the link and try again.",
    UNSUPPORTED_TYPE: "That file type isn't supported. Use a JPEG, PNG or WebP image.",
    FILE_TOO_LARGE: "That image is too large. The limit is 4 MB.",
    IMAGE_UNREADABLE: "We couldn't read that image. It may be damaged or smaller than 64 px. Try another.",
    RATE_LIMITED: "Too many classifications from this connection. Wait a few minutes and try again.",
    DEMO_QUOTA_REACHED:
      "This demo has reached its daily limit. It resets at 00:00 UTC. Existing results stay available.",
    MODEL_REFUSED: "The model declined to assess this image. Try a different one.",
    MODEL_TIMEOUT: "The model took too long to respond. Nothing was stored. Try again.",
    MODEL_UNAVAILABLE: "The model is unavailable right now. Try again in a moment.",
    STORAGE_FAILED: "We couldn't store the image, so nothing was classified. Try again.",
    DB_WRITE_FAILED: "We couldn't save the result, so it isn't shown. Try again.",
    INTERNAL: "Something went wrong on our side. Try again.",
  },
} as const;

export type Verdict = keyof typeof COPY.verdict;
export type ErrorCode = keyof typeof COPY.errors;

export function isErrorCode(value: unknown): value is ErrorCode {
  return typeof value === "string" && value in COPY.errors;
}
