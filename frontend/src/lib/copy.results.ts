/**
 * Copy for the results page and the audit log. Same rules as copy.ts:
 * British English, precise, calm, no exclamation marks.
 */
export const RESULTS_COPY = {
  result: {
    title: "Result",
    eyebrow: "Classification",
    standard: "Assessed against the Hot Dog Standard v1.0",
    standardEyebrow: "Assessment",
    identifiedAs: "Identified as",
    why: "Why this result",
    saw: "What the model saw",
    confidence: "Confidence",
    confidenceBand: { high: "High", medium: "Medium", low: "Low" },
    modelReported: "model-reported",
    columns: { criterion: "Criterion", result: "Result", evidence: "Evidence" },
    // Reads as one line with the two counts: "3 of 4 criteria met".
    tally: { of: "of", met: "criteria met" },
    record: {
      heading: "Record details",
      id: "Record",
      classified: "Classified (UTC)",
      latency: "Time to verdict",
      dimensions: "Image size",
      none: "–",
    },
    back: "Classify another",
    again: "Classify another image",
    copyLink: "Copy link",
    copied: { link: "Link copied" },
    copyFailed: "Couldn't copy",
    aiNotice: "AI-generated result.",
    imageLoading: "Loading image…",
    imageUnavailable: "Image unavailable",
    withheld: {
      label: "Image withheld",
      body: "Image withheld from public view. The verdict and the evidence stand.",
    },
    unavailable: {
      heading: "We couldn't load this record.",
      body: "The Hot Dog API did not answer. If the link is right, the record is still there. Try again in a moment.",
      action: "Try again",
    },
    loading: "Loading the result",
  },

  audit: {
    title: "Audit log",
    eyebrow: "Audit log",
    h1: "Every classification, on the record.",
    body: "Every classification made on this deployment, newest first.",
    columns: {
      record: "Record",
      image: "Image",
      verdict: "Verdict",
      subject: "Identified as",
      confidence: "Confidence",
      classified: "Classified (UTC)",
    },
    tiles: {
      total: "Classifications recorded",
      hotDogShare: "Hot Dog share",
      median: "Median time to verdict",
      none: "–",
    },
    thumbAlt: "Thumbnail of the classified image",
    withheld: "Withheld",
    open: "Open record",
    empty: { heading: "Nothing on the record yet.", body: "Classify an image and it will appear here.", action: "Classify an image" },
    pagination: {
      label: "Audit log pages",
      previous: "Previous",
      next: "Next",
      previousPage: "Previous page",
      nextPage: "Next page",
      page: "Page",
      of: "of",
      showing: "Showing",
    },
    unavailable: {
      heading: "We couldn't load the audit log.",
      body: "The Hot Dog API did not answer. Nothing is lost. Try again in a moment.",
      action: "Try again",
    },
    loading: "Loading the audit log",
  },
} as const;
