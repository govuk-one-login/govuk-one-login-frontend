import debugLib from "debug";
import type { Environment as NunjucksEnvironment } from "nunjucks";
import type { FilterCondition, TranslateFn } from "./types";

const debug = debugLib("govuk:components:filters");

import { posix as path } from "node:path";
import bytes from "bytes";
import moment from "moment";

type GlobalThis = {
  ctx: {
    translate?: TranslateFn;
    baseUrl?: string;
  };
};

const filters = {
  capscase(txt: string) {
    if (typeof txt !== "string") return txt;
    return txt.substr(0, 1).toUpperCase() + txt.substr(1);
  },

  camelcase(txt: string) {
    if (typeof txt !== "string") return txt;
    return txt
      .toLowerCase()
      .replace(/^[^a-z0-9]+/g, "")
      .replace(/[^a-z0-9]+$/g, "")
      .replace(/[^a-z0-9]+([a-z])/g, (_, letter) => letter.toUpperCase());
  },

  // fake first this (removed in compilation)
  translate(this: GlobalThis, txt: string, options?: Record<string, unknown>) {
    return this.ctx.translate ? this.ctx.translate(txt, options) : txt;
  },

  filter(
    obj: Record<string, Record<string, unknown>>,
    condition: FilterCondition,
  ) {
    if (!obj) return obj;
    if (Array.isArray(obj)) {
      if (condition === undefined) return obj.filter((i) => i);
      else if (condition === null)
        return obj.filter((i) => i !== null && i !== undefined);
      else if (typeof condition === "object") {
        const cnd = condition;
        return obj.filter((i) => {
          if (!i) return false;
          return Object.keys(cnd).filter((key) => i[key] === cnd[key]).length;
        });
      }
      const cnd = String(condition);
      return obj.filter((i) => i?.[cnd]);
    }
    if (typeof obj === "object") {
      let keys = Object.keys(obj);
      if (condition === undefined) keys = keys.filter((i) => obj[i]);
      else if (condition === null)
        keys = keys.filter((i) => obj[i] !== null && obj[i] !== undefined);
      else if (typeof condition === "object") {
        const cnd = condition;
        keys = keys.filter((i) => {
          if (!obj[i]) return false;
          return Object.keys(cnd).filter((key) => obj[i][key] === cnd[key])
            .length;
        });
      } else {
        const cnd = String(condition);
        keys = keys.filter((i) => obj[i]?.[cnd]);
      }
      const result: Record<string, unknown> = {};
      keys.forEach((key) => {
        result[key] = obj[key];
      });
      return result;
    }
    return obj;
  },

  push(array: Array<unknown>, item: unknown) {
    if (Array.isArray(array)) return [...array, item];
    return array;
  },

  add(obj: Record<string, unknown>, key: string, item: unknown) {
    if (obj && typeof obj === "object")
      return Object.assign({}, obj, { [key]: item });
    return obj;
  },
};

const addFilters = (env: NunjucksEnvironment) => {
  debug("adding filters");
  for (const name in filters)
    env.addFilter(
      name,
      (filters as Record<string, (...args: any[]) => any>)[name],
    );
};

export { addFilters, filters };
