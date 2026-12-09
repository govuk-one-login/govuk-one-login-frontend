// @vitest-environment node

import type * as filtersModule from "../../lib/filters";
import type * as globalsModule from "../../lib/globals";

vi.mock("../../lib/globals", async (importOriginal) => {
  const original = await importOriginal<typeof globalsModule>();
  return {
    globals: { ...original.globals, addGlobals: original.addGlobals },
  };
});

vi.mock("../../lib/filters", async (importOriginal) => {
  const original = await importOriginal<typeof filtersModule>();
  return {
    filters: { ...original.filters, addFilters: original.addFilters },
  };
});

import { cleanHtml, render } from "../helpers";
import { expectComponentToHaveNoAxeViolations } from "./helpers";

/**
 * Helper to render the frontendUiGreyContainer macro. Uses the `string`
 * render mode because the macro name (frontendUiGreyContainer) does not
 * match the kebab-case directory convention expected by the `component`
 * shorthand.
 *
 * @param translations - the translations object (heading, text, buttonText)
 * @param extraParams - additional top-level params (e.g. buttonHref)
 */
const renderGreyContainer = (
  translations: Record<string, unknown>,
  extraParams: Record<string, unknown> = {},
) => {
  const params = JSON.stringify({ translations, ...extraParams }, null, " ");
  return render({
    string: `{% from "grey-container/macro.njk" import frontendUiGreyContainer %}{{ frontendUiGreyContainer(${params}) }}`,
  });
};

describe("frontendUiGreyContainer", () => {
  it("renders with heading, text and button", async () => {
    const $ = renderGreyContainer(
      {
        heading: "Finish what you wanted to do",
        text: "You must continue to the service for the next steps.",
        buttonText: "Continue to the service",
      },
      { buttonHref: "/next" },
    );

    const $container = $(".grey-container");
    expect($container.length).toBe(1);
    expect($container.hasClass("govuk-!-padding-top-6")).toBe(true);

    const $heading = $container.find("h2.govuk-heading-m");
    expect($heading.length).toBe(1);
    expect($heading.text().trim()).toBe("Finish what you wanted to do");

    const $text = $container.find("p.govuk-body");
    expect($text.length).toBe(1);
    expect($text.text().trim()).toBe(
      "You must continue to the service for the next steps.",
    );

    const $button = $container.find("a.govuk-button");
    expect($button.length).toBe(1);
    expect($button.text().trim()).toBe("Continue to the service");
    expect($button.attr("href")).toBe("/next");
    expect($button.attr("role")).toBe("button");

    await expectComponentToHaveNoAxeViolations($.html());
  });

  it("renders with heading only", async () => {
    const $ = renderGreyContainer({
      heading: "A heading",
    });

    const $container = $(".grey-container");
    expect($container.length).toBe(1);

    const $heading = $container.find("h2.govuk-heading-m");
    expect($heading.length).toBe(1);
    expect($heading.text().trim()).toBe("A heading");

    expect($container.find("p.govuk-body").length).toBe(0);
    expect($container.find("a.govuk-button").length).toBe(0);

    await expectComponentToHaveNoAxeViolations($.html());
  });

  it("renders with text only", async () => {
    const $ = renderGreyContainer({
      text: "Some body text",
    });

    const $container = $(".grey-container");
    expect($container.length).toBe(1);

    expect($container.find("h2.govuk-heading-m").length).toBe(0);

    const $text = $container.find("p.govuk-body");
    expect($text.length).toBe(1);
    expect($text.text().trim()).toBe("Some body text");

    await expectComponentToHaveNoAxeViolations($.html());
  });

  it("renders button with default href when buttonHref is not provided", async () => {
    const $ = renderGreyContainer({
      buttonText: "Click me",
    });

    const $button = $(".grey-container a.govuk-button");
    expect($button.length).toBe(1);
    expect($button.attr("href")).toBe("#");
    expect($button.text().trim()).toBe("Click me");

    await expectComponentToHaveNoAxeViolations($.html());
  });

  it("renders button with explicit buttonHref param", async () => {
    const $ = renderGreyContainer(
      { buttonText: "Go somewhere" },
      { buttonHref: "/destination" },
    );

    const $button = $(".grey-container a.govuk-button");
    expect($button.length).toBe(1);
    expect($button.attr("href")).toBe("/destination");
    expect($button.text().trim()).toBe("Go somewhere");

    await expectComponentToHaveNoAxeViolations($.html());
  });

  it("escapes HTML in heading and text params", async () => {
    const $ = renderGreyContainer({
      heading: '<script>alert("xss")</script>',
      text: '<img src="x" onerror="alert(1)">',
    });

    const $heading = $(".grey-container h2.govuk-heading-m");
    const $text = $(".grey-container p.govuk-body");
    // Verify entities are escaped — tags rendered as text, not as HTML elements
    expect($heading.text()).toContain('alert("xss")');
    expect($("script").length).toBe(0);
    expect($text.text()).toContain('onerror="alert(1)"');
    expect($("img").length).toBe(0);

    await expectComponentToHaveNoAxeViolations($.html());
  });

  it("renders with data-module attribute on button", async () => {
    const $ = renderGreyContainer(
      { buttonText: "Continue" },
      { buttonHref: "/continue" },
    );

    const $button = $(".grey-container a.govuk-button");
    expect($button.attr("data-module")).toBe("govuk-button");
    expect($button.attr("draggable")).toBe("false");

    await expectComponentToHaveNoAxeViolations($.html());
  });
});
