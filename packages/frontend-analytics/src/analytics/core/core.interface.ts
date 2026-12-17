import type { LogLevelNames } from "loglevel";
import type { Experiment } from "../../utils/experimentsUtil/experiments";

export interface AppConfigInterface {
  ga4ContainerId: string;
}

export interface OptionsInterface {
  enableGa4Tracking?: boolean;
  cookieDomain?: string;
  isDataSensitive?: boolean;
  isPageDataSensitive?: boolean;
  enableFormChangeTracking?: boolean;
  enableFormErrorTracking?: boolean;
  enableFormResponseTracking?: boolean;
  enableNavigationTracking?: boolean;
  enablePageViewTracking?: boolean;
  enableSelectContentTracking?: boolean;
  logLevel?: LogLevelNames;
  experiments?: Experiment[];
}
