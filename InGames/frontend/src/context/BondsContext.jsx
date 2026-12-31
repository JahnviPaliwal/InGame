import { createContext, useContext, useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { profileApi } from "../api/profile";

const BondsContext = createContext(new Set());
export const useBonds = () => useContext(BondsContext);

// Ids of my bonds. Re-read on page change and every 20s, as others accept requests.
export function BondsProvider({ children }) {
  const [bonds, setBonds] = useState(new Set());
  const { pathname } = useLocation();

  useEffect(() => {
    const load = () =>
      profileApi
        .getBonds()
        .then((res) => setBonds(new Set(res.data.map((u) => u._id))))
        .catch(() => {});
    load();
    const timer = setInterval(load, 20000);
    return () => clearInterval(timer);
  }, [pathname]);

  return <BondsContext.Provider value={bonds}>{children}</BondsContext.Provider>;
}
