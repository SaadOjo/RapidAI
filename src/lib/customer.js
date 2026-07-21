function cleanCustomerField(value) {
  return String(value || "")
    .replace(/^[,.:;\s-]+|[,.:;\s-]+$/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function splitCustomerName(value) {
  const parts = cleanCustomerField(value).split(/\s+/).filter(Boolean);
  if (!parts.length) return { firstName: "", lastName: "" };
  return {
    firstName: parts[0],
    lastName: parts.slice(1).join(" ")
  };
}

function sanitizePhoneNumber(value) {
  const digits = String(value || "").replace(/\D/g, "");
  if (digits.length === 10 && digits.startsWith("5")) return `0${digits}`;
  if (digits.length === 12 && digits.startsWith("90")) return `0${digits.slice(2)}`;
  return digits.slice(0, 15);
}

function formatCustomerAddress(customer) {
  return [
    cleanCustomerField(customer.addressLine),
    cleanCustomerField(customer.addressNumber) ? `No: ${cleanCustomerField(customer.addressNumber)}` : "",
    cleanCustomerField(customer.neighborhood) ? `${cleanCustomerField(customer.neighborhood)} Mah.` : "",
    cleanCustomerField(customer.district),
    cleanCustomerField(customer.city)
  ]
    .filter(Boolean)
    .join(", ");
}

function normalizeCustomerProfile(value = {}) {
  if (!value) return null;
  const legacyName = cleanCustomerField(value.name);
  const legacyAddress = cleanCustomerField(value.address);
  const legacyNameParts = splitCustomerName(legacyName);
  const customer = {
    idNumber: String(value.idNumber || "").replace(/\D/g, "").slice(0, 11),
    firstName: cleanCustomerField(value.firstName) || legacyNameParts.firstName,
    lastName: cleanCustomerField(value.lastName) || legacyNameParts.lastName,
    phone: sanitizePhoneNumber(value.phone),
    city: cleanCustomerField(value.city),
    district: cleanCustomerField(value.district || value.state),
    neighborhood: cleanCustomerField(value.neighborhood),
    addressLine: cleanCustomerField(value.addressLine) || legacyAddress,
    addressNumber: cleanCustomerField(value.addressNumber)
  };

  customer.name = [customer.firstName, customer.lastName].filter(Boolean).join(" ") || legacyName;
  customer.address = formatCustomerAddress(customer) || legacyAddress;
  return customer.idNumber || customer.name || customer.address ? customer : null;
}

function customerDisplayName(customer) {
  return normalizeCustomerProfile(customer)?.name || "Müşteri";
}

function customerDisplayAddress(customer) {
  return normalizeCustomerProfile(customer)?.address || "";
}

function customerFormComplete(customer) {
  const profile = normalizeCustomerProfile(customer);
  return Boolean(
    profile &&
      profile.idNumber.length === 11 &&
      profile.firstName &&
      profile.lastName &&
      sanitizePhoneNumber(profile.phone).length >= 10 &&
      profile.city &&
      profile.district
  );
}

const requiredCustomerDetailFields = ["firstName", "lastName", "phone", "city", "district"];
const customerDetailFieldLabels = {
  firstName: "ad",
  lastName: "soyad",
  phone: "telefon numarası",
  city: "şehir",
  district: "ilçe"
};

function missingRequiredCustomerDetails(customer) {
  const profile = normalizeCustomerProfile(customer) || emptyCustomerDetails();
  return requiredCustomerDetailFields.filter((field) => {
    if (field === "phone") return sanitizePhoneNumber(profile.phone).length < 10;
    return !cleanCustomerField(profile[field]);
  });
}

function emptyCustomerDetails() {
  return {
    idNumber: "",
    firstName: "",
    lastName: "",
    phone: "",
    city: "",
    district: "",
    neighborhood: "",
    addressLine: "",
    addressNumber: "",
    name: "",
    address: ""
  };
}

export { cleanCustomerField, sanitizePhoneNumber, normalizeCustomerProfile, customerDisplayName, customerDisplayAddress, customerFormComplete, customerDetailFieldLabels, missingRequiredCustomerDetails, emptyCustomerDetails };
