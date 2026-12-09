import type { NextFunction, Request, Response } from "express";

declare namespace overloadProtection {
  interface Options {
    /** Maximum event loop delay (ms) over the last second above which requests are shed. Default 42. */
    maxEventLoopDelay?: number;
    /** Seconds sent in the Retry-After header on a shed (503) response. Set to 0 to omit the header. Default 1. */
    clientRetrySecs?: number;
  }
}

declare function overloadProtection(
  options?: overloadProtection.Options,
): (req: Request, res: Response, next: NextFunction) => void;

export = overloadProtection;
