import { useEffect, useEffectEvent } from "react";

/**
 * Follows the address hash: on arrival and on every later change. Next navigates with pushState, which fires
 * no hashchange; only the Navigation API reports it. `back` is true for back and forward.
 */
export function useHash(follow: (hash: string, back: boolean) => void) {
  const changed = useEffectEvent(follow);
  useEffect(() => {
    const read = (back: boolean) => changed(location.hash.slice(1), back);
    // Deferred: Next calls pushState at a moment when React accepts no state updates.
    const onEntry = () => queueMicrotask(() => read(false));
    const onBack = () => read(true);
    read(false);
    window.navigation?.addEventListener("currententrychange", onEntry);
    addEventListener("popstate", onBack);
    return () => {
      window.navigation?.removeEventListener("currententrychange", onEntry);
      removeEventListener("popstate", onBack);
    };
  }, []);
}
