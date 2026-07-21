import { Mic, Tag, Users } from 'lucide-react';

function RepNavigation({ active, onNavigate }) {
  return (
    <nav className="rep-navigation" aria-label="Temsilci araçları">
      <a className={active === "sales" ? "active" : ""} href="/rep" title="Satış" onClick={(event) => onNavigate?.("/rep", event, { resetSales: true })}>
        <Mic size={15} />
        Satış
      </a>
      <a className={active === "labels" ? "active" : ""} href="/rep/labels" title="Etiketler" onClick={(event) => onNavigate?.("/rep/labels", event)}>
        <Tag size={15} />
        Etiketler
      </a>
      <a className={active === "customers" ? "active" : ""} href="/rep/customers" title="Müşteriler" onClick={(event) => onNavigate?.("/rep/customers", event)}>
        <Users size={15} />
        Müşteriler
      </a>
    </nav>
  );
}

function RepShell({
  active,
  action,
  children,
  eyebrow,
  meta,
  onNavigate,
  title,
  workspaceClassName = ""
}) {
  return (
    <main className="app-shell">
      <header className="app-header">
        <div className="app-header-inner">
          <div className="app-header-primary">
            <div className="brand-lockup">
              <span className="brand-mark">R</span>
              <div><strong>RapidAI</strong><span>Satış terminali</span></div>
            </div>
            <RepNavigation active={active} onNavigate={onNavigate} />
          </div>
          <div className="rep-header-actions">
            {action}
          </div>
        </div>
      </header>

      <section className={`workspace ${workspaceClassName}`}>
        <div className="rep-page-bar">
          <div>
            <p className="stage-label">{eyebrow}</p>
            <h1>{title}</h1>
          </div>
          {meta && <span>{meta}</span>}
        </div>
        {children}
      </section>
    </main>
  );
}

export { RepShell };
