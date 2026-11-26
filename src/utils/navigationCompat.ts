import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useMemo } from "react";

export function useNextLocation() {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  return useMemo(() => {
    let state: any = null;
    if (typeof window !== "undefined") {
      try {
        const raw = sessionStorage.getItem("sb_nav_state");
        if (raw) {
          state = JSON.parse(raw);
        }
      } catch {
        state = null;
      }
    }
    return {
      pathname: pathname || "/",
      search: searchParams ? `?${searchParams.toString()}` : "",
      state,
    };
  }, [pathname, searchParams]);
}

export function useNextNavigate() {
  const router = useRouter();

  return (to: string | number, options?: { replace?: boolean; state?: any }) => {
    if (typeof to === "number") {
      if (to === -1) router.back();
      return;
    }

    if (options?.state && typeof window !== "undefined") {
      try {
        sessionStorage.setItem("sb_nav_state", JSON.stringify(options.state));
      } catch {
        // Ignore quota/parsing issues
      }
    }

    if (options?.replace) {
      router.replace(to);
    } else {
      router.push(to);
    }
  };
}
