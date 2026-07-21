import { normalizeCustomerProfile } from '../lib/customer.js';

async function fetchCustomerProfiles() {
  const response = await fetch("/api/customers");
  if (!response.ok) throw new Error("Müşteri listesi alınamadı.");
  const customers = await response.json();
  return Array.isArray(customers) ? customers.map(normalizeCustomerProfile).filter(Boolean) : [];
}

async function fetchCustomerProfile(idNumber) {
  const response = await fetch(`/api/customers/${encodeURIComponent(idNumber)}`);
  if (response.status === 404) return null;
  if (!response.ok) {
    const payload = await response.json().catch(() => ({}));
    throw new Error(payload.error || "Müşteri kaydı kontrol edilemedi.");
  }
  return normalizeCustomerProfile(await response.json());
}

async function createCustomerProfile(customer) {
  const response = await fetch("/api/customers", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(customer)
  });
  if (!response.ok) {
    const payload = await response.json().catch(() => ({}));
    throw new Error(payload.error || "Müşteri profili oluşturulamadı.");
  }
  return normalizeCustomerProfile(await response.json());
}

export { fetchCustomerProfiles, fetchCustomerProfile, createCustomerProfile };
