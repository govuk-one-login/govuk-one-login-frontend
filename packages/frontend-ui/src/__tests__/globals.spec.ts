// @vitest-environment node

// @ts-expect-error — vitest resolves .ts imports but tsc may complain
import { globals } from "../lib/globals.ts";
import type { Context, FieldError, TranslateFn } from "../lib/types";

function makeCtx(translate: TranslateFn): Context {
  const data = { translate };
  return ((key?: string) => {
    if (!key) return data;
    return key
      .split(".")
      .reduce(
        (a: unknown, k: string) => a && (a as Record<string, unknown>)[k],
        data,
      );
  }) as Context;
}

describe("hmpoBuildErrorMessage", () => {
  const error: FieldError = { key: "myField", type: "required" };

  it("does not throw when translate returns empty string for label and legend", () => {
    const translate = vi.fn(() => "") as unknown as TranslateFn;
    const ctx = makeCtx(translate);

    expect(() => globals.hmpoBuildErrorMessage(ctx, error)).not.toThrow();
  });

  it("does not throw when translate returns undefined", () => {
    const translate = vi.fn(() => undefined) as unknown as TranslateFn;
    const ctx = makeCtx(translate);

    expect(() => globals.hmpoBuildErrorMessage(ctx, error)).not.toThrow();
  });

  it("sets label, legend, and name to empty string when translate returns undefined", () => {
    const translate = vi.fn(() => undefined) as unknown as TranslateFn;
    const ctx = makeCtx(translate);

    globals.hmpoBuildErrorMessage(ctx, error);

    const lastCall = (translate as ReturnType<typeof vi.fn>).mock.calls.at(-1);
    expect(lastCall![1].context.label).toBe("");
    expect(lastCall![1].context.legend).toBe("");
    expect(lastCall![1].context.name).toBe("");
  });
});
