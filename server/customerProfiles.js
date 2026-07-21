const seedCustomers = [
  {
    idNumber: "12345678910",
    firstName: "Ayşe",
    lastName: "Yılmaz",
    phone: "05321234567",
    city: "İstanbul",
    district: "Kadıköy",
    neighborhood: "Moda",
    addressLine: "Bağdat Caddesi",
    addressNumber: "42"
  }
];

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

function sanitizeCustomerProfile(value) {
  if (!value) return null;
  const legacyName = cleanCustomerField(value.name).slice(0, 120);
  const legacyAddress = cleanCustomerField(value.address).slice(0, 500);
  const legacyNameParts = splitCustomerName(legacyName);
  const customer = {
    idNumber: String(value.idNumber || "").replace(/\D/g, "").slice(0, 11),
    firstName: (cleanCustomerField(value.firstName) || legacyNameParts.firstName).slice(0, 80),
    lastName: (cleanCustomerField(value.lastName) || legacyNameParts.lastName).slice(0, 80),
    phone: sanitizePhoneNumber(value.phone),
    city: cleanCustomerField(value.city).slice(0, 80),
    district: cleanCustomerField(value.district || value.state).slice(0, 80),
    neighborhood: cleanCustomerField(value.neighborhood).slice(0, 80),
    addressLine: (cleanCustomerField(value.addressLine) || legacyAddress).slice(0, 220),
    addressNumber: cleanCustomerField(value.addressNumber).slice(0, 40)
  };

  customer.name = [customer.firstName, customer.lastName].filter(Boolean).join(" ") || legacyName;
  customer.address = formatCustomerAddress(customer) || legacyAddress;

  if (
    customer.idNumber.length !== 11 ||
    !customer.firstName ||
    !customer.lastName ||
    customer.phone.length < 10 ||
    !customer.city ||
    !customer.district
  ) return null;
  return customer;
}

export { seedCustomers, cleanCustomerField, sanitizePhoneNumber, sanitizeCustomerProfile };
