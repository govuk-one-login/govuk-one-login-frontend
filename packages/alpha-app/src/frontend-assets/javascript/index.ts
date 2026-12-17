import {
  initialiseProgressButtons,
  PollResult,
  useSpinner,
} from "@govuk-one-login/frontend-ui/frontend"; // Maps to node_modules/@govuk-one-login/frontend-ui/build/esm/frontend

declare global {
  interface Window {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    DI: any;
  }
}

async function callTestApi(abortSignal?: AbortSignal) {
  return await fetch("/api?processingTime=3", { signal: abortSignal })
    .then((response) => response.json())
    .then((data) => {
      if (data.status === "COMPLETED") {
        return PollResult.Success;
      } else {
        return PollResult.Pending;
      }
    });
}

initialiseProgressButtons();
useSpinner(
  "spinner-container",
  callTestApi,
  () => {},
  () => {},
);
