import logger from "loglevel";

export interface Experiment {
  experimentID: string;
  experimentGroup: string;
}

/** @lintignore Exported for tests */
export const EXPERIMENTS_STORAGE_KEY = "di_analytics_experiments";

const isExperiment = (value: unknown): value is Experiment => {
  if (value === null || typeof value !== "object") return false;
  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.experimentID === "string" &&
    candidate.experimentID !== "" &&
    typeof candidate.experimentGroup === "string"
  );
};

/**
 * Reads the experiments currently held in sessionStorage.
 * Always reads fresh (never cached) so that writes made by another
 * Analytics instance in the same tab are never missed.
 * Returns an empty array if storage is unavailable or the stored data is invalid.
 */
export const getStoredExperiments = (): Experiment[] => {
  try {
    const raw = window.sessionStorage.getItem(EXPERIMENTS_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isExperiment);
  } catch (err) {
    logger.warn("Unable to read experiments from sessionStorage", err);
    return [];
  }
};

/**
 * Merges the supplied experiments into those already in sessionStorage.
 * - experimentIDs are unique: an existing entry with the same ID is overwritten
 *   with the latest experimentGroup (a debug log is emitted).
 * - If the same ID appears several times in the input, the last one wins.
 *
 * Race conditions: the read-merge-write is fully synchronous, so it cannot be
 * interleaved with other JS in the same tab (sessionStorage is per-tab).
 * The stored value is re-read immediately before every write rather than
 * being cached on the instance, so concurrent Analytics instances merge into
 * the latest state instead of overwriting each other with a stale copy.
 */
export const storeExperiments = (experiments: Experiment[] = []): void => {
  if (!Array.isArray(experiments) || experiments.length === 0) return;

  try {
    const merged = new Map<string, Experiment>(
      getStoredExperiments().map((e) => [e.experimentID, e]),
    );

    for (const experiment of experiments) {
      if (!isExperiment(experiment)) {
        logger.warn("Ignoring invalid experiment", experiment);
        continue;
      }
      const existing = merged.get(experiment.experimentID);
      if (existing && existing.experimentGroup !== experiment.experimentGroup) {
        logger.debug(
          `Experiment "${experiment.experimentID}" already exists in sessionStorage; ` +
            `overwriting group "${existing.experimentGroup}" with "${experiment.experimentGroup}"`,
        );
      } else if (existing) {
        logger.debug(
          `Experiment "${experiment.experimentID}" already exists in sessionStorage with the same group "${existing.experimentGroup}"`,
        );
      }
      merged.set(experiment.experimentID, {
        experimentID: experiment.experimentID,
        experimentGroup: experiment.experimentGroup,
      });
    }

    window.sessionStorage.setItem(
      EXPERIMENTS_STORAGE_KEY,
      JSON.stringify(Array.from(merged.values())),
    );
  } catch (err) {
    logger.warn("Unable to write experiments to sessionStorage", err);
  }
};
