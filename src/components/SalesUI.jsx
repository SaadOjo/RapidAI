import { ArrowRight, Check } from 'lucide-react';
import { customerDisplayAddress, customerDisplayName, normalizeCustomerProfile } from '../lib/customer.js';
import { formatPhoneNumber, formatPrice, maskId } from '../lib/formatters.js';

function ProductResults({ matches, selectedProduct, onSelect }) {
  if (!matches.length) {
    return <div className="empty">Ürün komutu işlenmedi.</div>;
  }

  return (
    <div className="results">
      {matches.map(({ product }, index) => (
        <button
          className={`result ${selectedProduct?.id === product.id ? "selected" : ""}`}
          key={product.id}
          onClick={() => onSelect(product)}
        >
          <span className="rank">{index + 1}</span>
          <span className="result-main">
            <small className="product-code">{product.code}</small>
            <strong>{product.name}</strong>
            <small>{product.specs.join(" · ")}</small>
            <small>{formatPrice(product.price)} · Stok: {product.stock}</small>
          </span>
          <ArrowRight className="result-arrow" size={18} />
        </button>
      ))}
      <p className="hint">Numaraya dokunun veya “birinci ürünü seç” deyin.</p>
    </div>
  );
}

function PhaseIndicator({ phase }) {
  const phases = [
    ["customer", "Müşteri"],
    ["product", "Ürün"],
    ["confirm", "Onay"]
  ];
  const activeIndex = phases.findIndex(([key]) => key === phase);

  return (
    <ol className="phase-indicator" aria-label="Satış ilerlemesi">
      {phases.map(([key, label], index) => (
        <li
          aria-current={index === activeIndex ? "step" : undefined}
          className={index < activeIndex ? "done" : index === activeIndex ? "active" : ""}
          key={key}
        >
          <span className="phase-marker" aria-hidden="true">
            {index < activeIndex ? <Check size={13} /> : index + 1}
          </span>
          <span className="phase-label">{label}</span>
        </li>
      ))}
    </ol>
  );
}

function ProductContext({ product }) {
  return (
    <div className="product-context">
      <span>Seçili ürün</span>
      <strong>{product.model}</strong>
      <small>{product.code} · {formatPrice(product.price)}</small>
    </div>
  );
}

function CustomerContext({ customer }) {
  return (
    <div className="product-context">
      <span>Seçili müşteri</span>
      <strong>{customerDisplayName(customer)}</strong>
      <small>{maskId(customer.idNumber)}</small>
    </div>
  );
}

function ProductCard({ product }) {
  return (
    <div className="focus-card">
      <span className="product-code">{product.code}</span>
      <strong>{product.name}</strong>
      <span>{product.specs.join(" · ")}</span>
      <span>
        {formatPrice(product.price)} · Stok: {product.stock}
      </span>
    </div>
  );
}

function CustomerCard({ customer, masked = false }) {
  const profile = normalizeCustomerProfile(customer);
  return (
    <div className="focus-card">
      <strong>{customerDisplayName(profile)}</strong>
      <span>{masked ? maskId(profile?.idNumber) : profile?.idNumber}</span>
      {profile?.phone && <span>{formatPhoneNumber(profile.phone)}</span>}
      <span>{customerDisplayAddress(profile)}</span>
    </div>
  );
}

function Summary({ selectedProduct, customer }) {
  return (
    <div className="summary">
      <div>
        <span>Ürün</span>
        <strong>{selectedProduct ? selectedProduct.name : "Seçilmedi"}</strong>
      </div>
      <div>
        <span>Kod</span>
        <strong>{selectedProduct ? selectedProduct.code : "-"}</strong>
      </div>
      <div>
        <span>Müşteri</span>
        <strong>{customer ? customerDisplayName(customer) : "Seçilmedi"}</strong>
      </div>
      <div>
        <span>Kimlik</span>
        <strong>{customer ? maskId(customer.idNumber) : "-"}</strong>
      </div>
      <div>
        <span>Tutar</span>
        <strong>{selectedProduct ? formatPrice(selectedProduct.price) : "-"}</strong>
      </div>
    </div>
  );
}

export { ProductResults, PhaseIndicator, ProductContext, CustomerContext, ProductCard, CustomerCard, Summary };
