import { useEffect, useRef } from "react";
import { toast } from "sonner";
import { useGetVersion, getGetVersionQueryKey } from "@workspace/api-client-react";

const STORAGE_KEY = "fermentos_update_first_seen";
const CHECK_INTERVAL_MS = 4 * 60 * 60 * 1000;
const TWENTY_FOUR_HOURS_MS = 24 * 60 * 60 * 1000;

export default function useUpdateChecker() {
  const toastShownRef = useRef(false);
  // Shares the version cache with the update panel. A failed check is simply
  // skipped until the next one.
  const { data } = useGetVersion({
    query: {
      queryKey: getGetVersionQueryKey(),
      refetchInterval: CHECK_INTERVAL_MS,
      refetchOnWindowFocus: false,
      retry: false,
    },
  });

  useEffect(() => {
    if (!data) return;

    if (!data.updateAvailable) {
      localStorage.removeItem(STORAGE_KEY);
      return;
    }

    const now = Date.now();
    const stored = localStorage.getItem(STORAGE_KEY);

    if (!stored) {
      localStorage.setItem(STORAGE_KEY, String(now));
      return;
    }

    const firstSeen = Number(stored);
    if (now - firstSeen < TWENTY_FOUR_HOURS_MS) return;

    if (toastShownRef.current) return;
    toastShownRef.current = true;

    toast("A FermentOS update is available", {
      description: data.message,
      duration: Infinity,
      action: {
        label: "View Update",
        onClick: () => {
          window.location.href = `${import.meta.env.BASE_URL}settings?tab=system&section=updates`;
        },
      },
      cancel: {
        label: "Dismiss",
        onClick: () => {},
      },
    });
  }, [data]);
}
