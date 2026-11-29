/**
 * Copy for the classify page that is not in `copy.ts`. British English, same
 * tone: precise, calm, no exclamation marks. API error messages stay in
 * `COPY.errors`, keyed by the backend's error code.
 */
export const CLASSIFY_COPY = {
  dropzone: {
    prompt: "Drag an image anywhere on this page",
    or: "or",
    choose: "Choose an image",
    overlay: "Drop to classify",
    overlayHint: "One image. JPEG, PNG or WebP.",
  },

  panel: {
    heading: "What happens",
    steps: [
      { n: "01", body: "Your browser resizes the image to at most 1568 px and sends it as a JPEG." },
      { n: "02", body: "The service re-encodes it, strips metadata such as location, and stores it." },
      { n: "03", body: "A vision model assesses it against the four criteria of the Hot Dog Standard." },
      { n: "04", body: "Code applies the rule, and you are taken to the result at a permanent link." },
    ],
  },

  waiting: {
    heading: "Classifying",
    preparing: "Preparing image",
    prepared: "Image prepared",
    assessing: "Assessing against the Hot Dog Standard",
    assessed: "Assessed",
    opening: "Opening the result",
    elapsed: "Elapsed",
    slow: "Still working. Detailed images take a little longer.",
    verySlow: "Taking longer than usual. You can keep waiting or cancel.",
    cancel: "Cancel",
    previewAlt: "The image being classified",
  },

  problem: {
    heading: "No result",
    link: "That is a link. Save the image and drop it here.",
    multiple: "One image at a time. Drop a single file.",
    tooLarge: "That file is over 20 MB. Use a smaller image.",
    unreadable: "We couldn't read that image. Export it as JPEG and try again.",
    sampleUnavailable: "That sample couldn't be loaded. Try again.",
    badResponse: "The service sent a response we couldn't read. Nothing was shown. Try again.",
    retry: "Try again",
    chooseAnother: "Choose another image",
  },

  samples: {
    action: "Classify",
    items: {
      "hotdog-classic": { label: "Hot dog", alt: "A hot dog in a bun with mustard" },
      "corn-dog": { label: "Corn dog", alt: "A corn dog on a stick" },
      "hotdog-chili": { label: "Chilli dog", alt: "Two hot dogs topped with chilli and cheese" },
      pizza: { label: "Pizza", alt: "A margherita pizza" },
      "hotdog-loaded": { label: "Loaded hot dog", alt: "A hot dog topped with mashed potato and crispy onions" },
      shoe: { label: "Trainer", alt: "A running shoe" },
    },
  },
} as const;

/** "Try again in 42 s" */
export function retryInLabel(seconds: number): string {
  return `${CLASSIFY_COPY.problem.retry} in ${seconds} s`;
}

/** "1568 × 1045 px · 212 KB" */
export function imageFacts(width: number, height: number, bytes: number): string {
  const size = bytes >= 1_000_000 ? `${(bytes / 1_000_000).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1000))} KB`;
  return `${width} × ${height} px · ${size}`;
}

/** Seconds as m:ss, for the elapsed timer. */
export function clock(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}
