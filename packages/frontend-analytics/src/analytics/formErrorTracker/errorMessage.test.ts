import type { FormField } from "../formTracker/formTracker.interface";
import { getErrorMessage } from "./errorMessage";

describe("FormErrorTracker - Error Message", () => {
  beforeEach(() => {
    document.body.innerHTML = "";
  });

  test("getErrorMessage should return error message", () => {
    const formField: FormField = {
      id: "fieldId",
      name: "fieldName",
      value: "fieldValue",
      type: "text",
    };

    // Create error element
    const errorElement = document.createElement("p");
    errorElement.id = "fieldId-error";
    errorElement.textContent = "error: this is an  error message";
    document.body.appendChild(errorElement);
    // Create input element
    const input = document.createElement("input");
    input.id = formField.id;
    document.body.appendChild(input);
    expect(getErrorMessage(formField)).toBe("error: this is an  error message");
  });

  test("getErrorMessage should return parent field error message", () => {
    document.body.innerHTML = `
      <p id="fieldId-error">error: this is an error message</p>
      <input id="fieldId-day" />
    `;

    const formField: FormField = {
      id: "fieldId",
      name: "fieldName",
      value: "fieldValue",
      type: "text",
    };

    expect(getErrorMessage(formField)).toBe("error: this is an error message");
  });

  test("getErrorMessage should return error message when field has a custom id", () => {
    const formField: FormField = {
      id: "my-custom-id",
      name: "fieldName",
      value: "fieldValue",
      type: "text",
    };

    const formGroup = document.createElement("div");
    formGroup.className = "govuk-form-group govuk-form-group--error";
    formGroup.innerHTML =
      '<p class="govuk-error-message"><span class="govuk-visually-hidden">Error:</span> Enter a valid value</p>' +
      '<input type="text" id="my-custom-id" name="fieldName" />';
    document.body.appendChild(formGroup);

    expect(getErrorMessage(formField)).toBe("Error: Enter a valid value");
  });

  test("getErrorMessage should return error message when radio button has a custom id", () => {
    const formField: FormField = {
      id: "my-custom-radio",
      name: "radioGroup",
      value: "option1",
      type: "radio",
    };

    const formGroup = document.createElement("div");
    formGroup.className = "govuk-form-group govuk-form-group--error";
    formGroup.innerHTML =
      '<p class="govuk-error-message"><span class="govuk-visually-hidden">Error:</span> Select an option</p>' +
      '<input type="radio" id="my-custom-radio" name="radioGroup" value="option1" />' +
      '<input type="radio" id="my-custom-radio-2" name="radioGroup" value="option2" />';
    document.body.appendChild(formGroup);

    expect(getErrorMessage(formField)).toBe("Error: Select an option");
  });

  test("getErrorMessage should return undefined , when there is no error message", () => {
    const formField: FormField = {
      id: "fieldId",
      name: "fieldName",
      value: "fieldValue",
      type: "text",
    };

    // Create input element
    const input = document.createElement("input");
    input.id = formField.id;
    document.body.appendChild(input);
    expect(getErrorMessage(formField)).toBe("undefined");
  });
});
