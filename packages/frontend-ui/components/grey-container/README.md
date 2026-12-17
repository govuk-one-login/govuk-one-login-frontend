# Grey Container

This component displays a grey-background container with an optional heading, body text, and call-to-action button. It is intended to visually separate a block of content — typically a prompt to continue to another service after completing an action.

## Usage

```njk
{% from "frontend-ui/build/components/grey-container/macro.njk" import frontendUiGreyContainer %}

{{ frontendUiGreyContainer({
  translations: translations.translation.greyContainer,
  buttonHref: "/next"
}) }}
```

For the translations object to work, your i18n locale files must include a `greyContainer` key with the relevant strings, for example:

```json
{
  "greyContainer": {
    "heading": "Finish what you wanted to do",
    "text": "You must continue to the service for the next steps.",
    "buttonText": "Continue to the service"
  }
}
```

## Using multiple instances with different text

If you need more than one grey container on a page with different content, define a separate translation key for each instance in your service's locale files. The component doesn't look up a fixed key — it reads `.heading`, `.text`, and `.buttonText` from whatever object you pass, so this works with no changes to the component.

**`locales/en/translation.json`**

```json
{
  "greyContainerA": {
    "heading": "Do thing A",
    "text": "Description for A.",
    "buttonText": "Start A"
  },
  "greyContainerB": {
    "heading": "Do thing B",
    "text": "Description for B.",
    "buttonText": "Start B"
  }
}
```

**`locales/cy/translation.json`** — same keys with Welsh values.

Then pass the relevant key to each instance:

```njk
{% from "frontend-ui/build/components/grey-container/macro.njk" import frontendUiGreyContainer %}

{{ frontendUiGreyContainer({
  translations: translations.translation.greyContainerA,
  buttonHref: "/a"
}) }}

{{ frontendUiGreyContainer({
  translations: translations.translation.greyContainerB,
  buttonHref: "/b"
}) }}
```

This keeps translations working for every instance, including Welsh.

## Parameters

| Name | Type | Required | Description |
|------|------|----------|-------------|
| `translations` | object | Yes | Translations object for the component (e.g. `translations.translation.greyContainer`). |
| `buttonHref` | string | No | URL the button links to. Defaults to `#` if not provided. |

### Translations object

| Name | Type | Required | Description |
|------|------|----------|-------------|
| `heading` | string | No | Heading text displayed inside the container as an `<h2>`. |
| `text` | string | No | Body text displayed below the heading as a `<p>`. |
| `buttonText` | string | No | Label for the call-to-action button link. If provided, a GOV.UK-styled button link is rendered. |

All string values are auto-escaped by Nunjucks to prevent XSS.

## Styles

This component uses GOV.UK Frontend utility classes on the HTML element for mobile defaults, with SCSS desktop overrides in `_index.scss`.

### Utility classes (on the element)

| Class | Property | Value |
|-------|----------|-------|
| `govuk-!-padding-top-6` | padding-top | responsive scale 6 |
| `govuk-!-static-padding-left-3` | padding-left | 15px |
| `govuk-!-static-padding-right-3` | padding-right | 15px |
| `govuk-!-static-margin-bottom-1` | margin-bottom | 5px |

### SCSS (`_index.scss`)

| Property | Value |
|----------|-------|
| Background colour | `govuk-tint(govuk-colour("black"), 95)` (`#f3f3f3` / black-tint-95) |
| padding-bottom | `0` |
| Gap | `0` |
| Desktop padding-left | `govuk-spacing(6)` (30px) |
| Desktop padding-right | `govuk-spacing(6)` (30px) |
| Desktop margin-bottom | `govuk-spacing(2)` (10px) |
| Responsive breakpoint | `@include govuk-media-query($from: desktop)` (769px) |

## Accessibility

- The heading renders as an `<h2>` — ensure it sits at the correct heading level in the consuming page's document outline.
- The button uses `role="button"` and `draggable="false"` to match the GOV.UK button pattern.
- The button includes `data-module="govuk-button"` for GOV.UK Frontend JavaScript enhancements.
