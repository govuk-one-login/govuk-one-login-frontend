import logger from "loglevel";
import { Analytics } from "./analytics/core/core";
import type {
  AppConfigInterface,
  OptionsInterface,
} from "./analytics/core/core.interface";
import { applyDefaults } from "./utils/applyDefaultsUtil/applyDefaults";

// __PACKAGE_VERSION__ is replaced by rollup during build process
export const PACKAGE_VERSION = "__PACKAGE_VERSION__";

declare global {
  interface Window {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    DI: any;
  }
}

function appInit(
  settings: AppConfigInterface,
  options: OptionsInterface = {},
): boolean {
  const defaultedOptions = applyDefaults(options, {
    isDataSensitive: true,
    isPageDataSensitive: true,
    enableGa4Tracking: false,
    enableUaTracking: false,
    enableFormChangeTracking: false,
    enableFormErrorTracking: false,
    enableFormResponseTracking: false,
    enableNavigationTracking: false,
    enablePageViewTracking: false,
    enableSelectContentTracking: false,
    logLevel: "info",
    experiments: [],
  });

  logger.setLevel(defaultedOptions.logLevel!);

  try {
    window.DI.analyticsGa4 = new Analytics(
      settings.ga4ContainerId,
      defaultedOptions,
    );

    if (defaultedOptions.enableUaTracking) {
      window.DI.analyticsGa4.uaContainerId = settings.uaContainerId;
      window.DI.analyticsUa.init();
    }

    return true;
  } catch (err) {
    logger.error(err);
    return false;
  }
}

window.DI = window.DI || {};
window.DI.appInit = appInit;
