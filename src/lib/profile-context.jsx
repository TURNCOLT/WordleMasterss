import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { getArenaState } from "@/lib/server-fns";

const ProfileContext = createContext(null);

export function ProfileProvider({ children }) {
  const fetchState = useServerFn(getArenaState);
  const [state, setState] = useState({ profile: null, activeGame: null });
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const next = await fetchState();
      setState(next);
      return next;
    } finally {
      setLoading(false);
    }
  }, [fetchState]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const value = useMemo(
    () => ({
      profile: state.profile,
      activeGame: state.activeGame,
      loading,
      refresh,
      setProfile: (profile) => setState((current) => ({ ...current, profile })),
      setActiveGame: (activeGame) => setState((current) => ({ ...current, activeGame })),
    }),
    [state, loading, refresh],
  );

  return <ProfileContext.Provider value={value}>{children}</ProfileContext.Provider>;
}

export function useProfile() {
  const context = useContext(ProfileContext);
  if (!context) throw new Error("useProfile must be used inside a ProfileProvider");
  return context;
}
