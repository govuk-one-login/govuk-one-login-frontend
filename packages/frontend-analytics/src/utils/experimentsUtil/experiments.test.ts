import logger from "loglevel";
import { pushToDataLayer } from "../pushToDataLayerUtil/pushToDataLayer";
import {
  EXPERIMENTS_STORAGE_KEY,
  getStoredExperiments,
  storeExperiments,
} from "./experiments";

describe("experiments", () => {
  beforeEach(() => {
    window.sessionStorage.clear();
    window.dataLayer = [];
    vi.restoreAllMocks();
  });

  test("stores experiments in sessionStorage", () => {
    storeExperiments([{ experimentID: "A", experimentGroup: "1" }]);
    expect(getStoredExperiments()).toEqual([
      { experimentID: "A", experimentGroup: "1" },
    ]);
  });

  test("does nothing for an empty list", () => {
    storeExperiments([]);
    expect(window.sessionStorage.getItem(EXPERIMENTS_STORAGE_KEY)).toBeNull();
  });

  test("overwrites existing experiment group and logs debug", () => {
    const debug = vi.spyOn(logger, "debug").mockImplementation(() => {});
    storeExperiments([{ experimentID: "A", experimentGroup: "1" }]);
    storeExperiments([
      { experimentID: "A", experimentGroup: "2" },
      { experimentID: "B", experimentGroup: "1" },
    ]);
    expect(getStoredExperiments()).toEqual([
      { experimentID: "A", experimentGroup: "2" },
      { experimentID: "B", experimentGroup: "1" },
    ]);
    expect(debug).toHaveBeenCalledWith(expect.stringContaining("overwriting"));
  });

  test("experimentIDs are unique when duplicated in input (last wins)", () => {
    storeExperiments([
      { experimentID: "A", experimentGroup: "1" },
      { experimentID: "A", experimentGroup: "2" },
    ]);
    expect(getStoredExperiments()).toEqual([
      { experimentID: "A", experimentGroup: "2" },
    ]);
  });

  test("a second writer merges with the latest stored state", () => {
    storeExperiments([{ experimentID: "A", experimentGroup: "1" }]);
    // simulates another instance writing between our calls
    window.sessionStorage.setItem(
      EXPERIMENTS_STORAGE_KEY,
      JSON.stringify([
        { experimentID: "A", experimentGroup: "1" },
        { experimentID: "C", experimentGroup: "x" },
      ]),
    );
    storeExperiments([{ experimentID: "B", experimentGroup: "1" }]);
    expect(getStoredExperiments().map((e) => e.experimentID)).toEqual([
      "A",
      "C",
      "B",
    ]);
  });

  test("ignores corrupt stored data", () => {
    vi.spyOn(logger, "warn").mockImplementation(() => {});
    window.sessionStorage.setItem(EXPERIMENTS_STORAGE_KEY, "{not json");
    expect(getStoredExperiments()).toEqual([]);
    storeExperiments([{ experimentID: "A", experimentGroup: "1" }]);
    expect(getStoredExperiments()).toHaveLength(1);
  });

  test("ignores invalid experiments", () => {
    vi.spyOn(logger, "warn").mockImplementation(() => {});
    storeExperiments([{ experimentID: "", experimentGroup: "1" }]);
    expect(getStoredExperiments()).toEqual([]);
  });

  test("does not throw when sessionStorage is unavailable", () => {
    vi.spyOn(logger, "warn").mockImplementation(() => {});
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("denied");
    });
    expect(() =>
      storeExperiments([{ experimentID: "A", experimentGroup: "1" }]),
    ).not.toThrow();
  });

  test("every event carries the full experiments list", () => {
    storeExperiments([
      { experimentID: "Auth signing journey testing", experimentGroup: "B" },
    ]);
    pushToDataLayer({ event: "one" } as never);
    pushToDataLayer({ event: "two" } as never);
    for (const pushed of window.dataLayer) {
      expect(pushed.experiments).toEqual([
        { experimentID: "Auth signing journey testing", experimentGroup: "B" },
      ]);
    }
  });

  test("events carry an empty array when there are no experiments", () => {
    pushToDataLayer({ event: "one" } as never);
    expect(window.dataLayer[0].experiments).toEqual([]);
  });
});
