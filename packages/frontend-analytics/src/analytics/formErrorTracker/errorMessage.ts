import type { FormField } from "../formTracker/formTracker.interface";

/**
   Retrieve the text content of an error message associated with a specific form field.

   * @param {FormField} field - The form field.
   * @return returns a string representing the text content of the error message associated with the specified form field. 
   * If no error message is found, it returns the string "undefined
  */
export function getErrorMessage(field: FormField) {
  // Try standard GOV.UK ID convention first
  const error = document.getElementById(`${field.id}-error`);
  if (error) {
    return error.textContent?.trim();
  }

  // Fall back to traversing the DOM for custom IDs
  const formGroup = document
    .getElementById(field.id)
    ?.closest(".govuk-form-group--error");
  const groupError = formGroup?.querySelector(".govuk-error-message");
  return groupError?.textContent?.trim() ?? "undefined";
}
