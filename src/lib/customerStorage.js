import { seedCustomers } from '../data/catalog.js';
import { normalizeCustomerProfile } from './customer.js';

function loadCustomers() {
  const stored = localStorage.getItem("customers");
  if (stored) {
    try {
      const parsed = JSON.parse(stored);
      return Array.isArray(parsed) ? parsed.map(normalizeCustomerProfile).filter(Boolean) : [];
    } catch {
      return [];
    }
  }
  const seeded = seedCustomers.map(normalizeCustomerProfile).filter(Boolean);
  localStorage.setItem("customers", JSON.stringify(seeded));
  return seeded;
}

function saveCustomers(customers) {
  const normalized = Array.isArray(customers) ? customers.map(normalizeCustomerProfile).filter(Boolean) : [];
  localStorage.setItem("customers", JSON.stringify(normalized));
}

function loadDealerCustomerIds() {
  const stored = localStorage.getItem("dealerCustomerIds");
  if (stored) {
    try {
      const parsed = JSON.parse(stored);
      if (Array.isArray(parsed)) return parsed.map((value) => String(value).replace(/\D/g, "").slice(0, 11)).filter(Boolean);
    } catch {
      return [];
    }
  }
  const seededIds = seedCustomers.map((customer) => customer.idNumber).filter(Boolean);
  localStorage.setItem("dealerCustomerIds", JSON.stringify(seededIds));
  return seededIds;
}

function saveDealerCustomerIds(ids) {
  const uniqueIds = [...new Set(ids.map((value) => String(value).replace(/\D/g, "").slice(0, 11)).filter(Boolean))];
  localStorage.setItem("dealerCustomerIds", JSON.stringify(uniqueIds));
  return uniqueIds;
}

function markDealerCustomer(idNumber) {
  const id = String(idNumber || "").replace(/\D/g, "").slice(0, 11);
  if (id.length !== 11) return loadDealerCustomerIds();
  return saveDealerCustomerIds([...loadDealerCustomerIds(), id]);
}

export { loadCustomers, saveCustomers, loadDealerCustomerIds, markDealerCustomer };
