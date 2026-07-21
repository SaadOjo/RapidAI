import { useEffect, useState } from "react";
import { RotateCcw, Search } from "lucide-react";
import { fetchCustomerProfiles } from "../api/customers.js";
import { RepShell } from "../components/RepShell.jsx";
import { StatusMessage } from "../components/VoiceControls.jsx";
import { customerDisplayAddress, customerDisplayName } from "../lib/customer.js";
import { loadCustomers, loadDealerCustomerIds, saveCustomers } from "../lib/customerStorage.js";
import { formatPhoneNumber, maskId, normalize } from "../lib/formatters.js";
function CustomerDirectoryWorkspace({ onNavigate }) {
  return (
    <RepShell
      active="customers"
      eyebrow="Müşteri yönetimi"
      title="Müşteri listesi"
      onNavigate={onNavigate}
      workspaceClassName="customer-directory-workspace"
    >
      <CustomerDirectoryScreen />
    </RepShell>
  );
}

function CustomerDirectoryScreen() {
  const [allCustomers, setAllCustomers] = useState(() => loadCustomers());
  const [dealerCustomerIds, setDealerCustomerIds] = useState(loadDealerCustomerIds);
  const [scope, setScope] = useState("dealer");
  const [query, setQuery] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    let cancelled = false;
    fetchCustomerProfiles()
      .then((profiles) => {
        if (cancelled) return;
        setAllCustomers(profiles);
        saveCustomers(profiles);
      })
      .catch(() => {
        if (!cancelled) setMessage("Müşteri listesi yenilenemedi.");
      });
    return () => {
      cancelled = true;
    };
  }, []);

  function refreshCustomers() {
    setMessage("");
    fetchCustomerProfiles()
      .then((profiles) => {
        setAllCustomers(profiles);
        saveCustomers(profiles);
        setDealerCustomerIds(loadDealerCustomerIds());
        setMessage("Liste güncellendi.");
      })
      .catch(() => setMessage("Müşteri listesi yenilenemedi."));
  }

  const normalizedQuery = normalize(query.trim());
  const dealerIdSet = new Set(dealerCustomerIds);
  const visibleCustomers = allCustomers
    .filter((customer) => scope === "all" || dealerIdSet.has(customer.idNumber))
    .filter((customer) => {
      if (!normalizedQuery) return true;
      return normalize([
        customerDisplayName(customer),
        customer.idNumber,
        customer.phone,
        customer.city,
        customer.district,
        customer.neighborhood,
        customerDisplayAddress(customer)
      ].filter(Boolean).join(" ")).includes(normalizedQuery);
    })
    .sort((left, right) => customerDisplayName(left).localeCompare(customerDisplayName(right), "tr-TR"));

  return (
    <div className="customer-directory">
      <section className="directory-toolbar">
        <div className="segmented-control" aria-label="Müşteri filtresi">
          <button type="button" className={scope === "dealer" ? "active" : ""} onClick={() => setScope("dealer")}>
            Bayimin müşterileri
          </button>
          <button type="button" className={scope === "all" ? "active" : ""} onClick={() => setScope("all")}>
            Tüm müşteriler
          </button>
        </div>
        <div className="directory-search">
          <Search size={16} />
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Müşteri ara" aria-label="Müşteri ara" />
        </div>
        <button type="button" onClick={refreshCustomers}><RotateCcw size={16} /> Yenile</button>
      </section>

      <section className="directory-summary">
        <div><span>Gösterilen</span><strong>{visibleCustomers.length}</strong></div>
        <div><span>Bayimin müşterileri</span><strong>{allCustomers.filter((customer) => dealerIdSet.has(customer.idNumber)).length}</strong></div>
        <div><span>Tüm müşteriler</span><strong>{allCustomers.length}</strong></div>
      </section>

      {message && <StatusMessage message={message} />}

      <section className="customer-directory-list">
        {visibleCustomers.map((customer) => (
          <article className="customer-directory-row" key={customer.idNumber}>
            <div>
              <strong>{customerDisplayName(customer)}</strong>
              <span>{maskId(customer.idNumber)}</span>
            </div>
            <div>
              <span>{formatPhoneNumber(customer.phone) || "-"}</span>
              <small>Telefon</small>
            </div>
            <div>
              <span>{[customer.district, customer.city].filter(Boolean).join(" / ") || "-"}</span>
              <small>Konum</small>
            </div>
            <p>{customerDisplayAddress(customer) || "-"}</p>
          </article>
        ))}
        {!visibleCustomers.length && <div className="label-empty">Müşteri bulunamadı.</div>}
      </section>
    </div>
  );
}

export { CustomerDirectoryWorkspace };
