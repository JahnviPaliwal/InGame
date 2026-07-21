import { createContext, useContext, useEffect, useState, useCallback } from "react";
import { profileApi } from "../api/profile";

const OwnProfileContext = createContext(null);

export function OwnProfileProvider({ children }) {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(() => {
    setLoading(true);
    return profileApi
      .getOwn()
      .then(setProfile)
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return (
    <OwnProfileContext.Provider value={{ profile, loading, refresh }}>{children}</OwnProfileContext.Provider>
  );
}

export function useOwnProfile() {
  return useContext(OwnProfileContext);
}
