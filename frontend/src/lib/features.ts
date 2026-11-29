/**
 * What is live in this build. Copy that describes a feature is shown only when
 * its flag is on, so the product never claims something it does not yet do.
 */
export const FEATURES = {
  /** Uploads reach the classifier and return a result. */
  classify: false,
  /** One-click sample images on the classify page. */
  samples: false,
  /** The /audit page and its nav link. */
  auditLog: false,
} as const;
