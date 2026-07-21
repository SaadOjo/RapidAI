import { cleanCustomerField, sanitizePhoneNumber } from "./customerProfiles.js";
import { customerDetailFields } from "./prompts/customerDetails.js";

const titleCaseFields = new Set(["firstName", "lastName", "city", "district", "neighborhood", "addressLine"]);

function turkishTitleCase(value) {
  return value
    .toLocaleLowerCase("tr-TR")
    .replace(/(^|[\s,/'-])(\p{L})/gu, (_match, separator, letter) =>
      `${separator}${letter.toLocaleUpperCase("tr-TR")}`
    );
}

function normalizeExtractedText(field, value) {
  let normalized = cleanCustomerField(value).replace(/[\u0000-\u001f\u007f]/g, "");
  if (field === "neighborhood") {
    normalized = normalized.replace(/\s+(?:mahallesi|mahalle|mah\.?)$/iu, "").trim();
  }
  if (titleCaseFields.has(field)) normalized = turkishTitleCase(normalized);
  return normalized;
}

function sanitizeExtractedCustomerDetails(details, fields) {
  return Object.fromEntries(fields.map((field) => {
    const definition = customerDetailFields[field];
    const sanitizedPhone = field === "phone" ? sanitizePhoneNumber(details?.[field]) : "";
    const value = field === "phone"
      ? sanitizedPhone.slice(0, definition.maxLength)
      : normalizeExtractedText(field, details?.[field]).slice(0, definition.maxLength);
    return [field, value];
  }));
}

export { sanitizeExtractedCustomerDetails };
