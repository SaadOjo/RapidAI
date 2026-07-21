import { useEffect, useState } from "react";
import { CustomerDirectoryWorkspace } from "../pages/CustomerDirectoryPage.jsx";
import { CustomerScreen } from "../pages/CustomerDisplayPage.jsx";
import { LabelWorkspace } from "../pages/LabelPage.jsx";
import { RepScreen } from "../pages/RepresentativePage.jsx";
import { SelfServiceScreen } from "../pages/SelfServicePage.jsx";

function App() {
  const [path, setPath] = useState(window.location.pathname);
  const [salesResetKey, setSalesResetKey] = useState(0);

  useEffect(() => {
    const handlePopState = () => setPath(window.location.pathname);
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  function navigate(href, event, options = {}) {
    if (event && (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)) {
      return;
    }

    event?.preventDefault();
    if (options.resetSales) setSalesResetKey((key) => key + 1);
    if (window.location.pathname !== href) {
      window.history.pushState({}, "", href);
      setPath(href);
      window.scrollTo({ top: 0, behavior: "auto" });
    } else if (options.resetSales) {
      window.scrollTo({ top: 0, behavior: "auto" });
    }
  }

  if (path.startsWith("/self-service")) return <SelfServiceScreen />;
  if (path.startsWith("/customer")) return <CustomerScreen />;
  if (path.startsWith("/rep/labels")) return <LabelWorkspace onNavigate={navigate} />;
  if (path.startsWith("/rep/customers")) return <CustomerDirectoryWorkspace onNavigate={navigate} />;
  return <RepScreen onNavigate={navigate} resetKey={salesResetKey} />;
}

export { App };
