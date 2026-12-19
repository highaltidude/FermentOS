import { useQueryClient } from "@tanstack/react-query";
import { useLogout, getGetMeQueryKey } from "@workspace/api-client-react";

/** Sign this browser out and drop everything cached while signed in. */
export function useSignOut() {
  const qc = useQueryClient();
  return useLogout({
    mutation: {
      onSuccess: () => {
        qc.removeQueries({ predicate: (q) => q.queryKey[0] !== getGetMeQueryKey()[0] });
        qc.invalidateQueries({ queryKey: getGetMeQueryKey() });
      },
    },
  });
}
