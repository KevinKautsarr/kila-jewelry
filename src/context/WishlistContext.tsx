"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { useSession } from "next-auth/react";

interface WishlistContextValue {
  wishlistIds: string[];
  toggleWishlist: (productId: string) => void;
  isWishlisted: (productId: string) => boolean;
  totalWishlist: number;
}

const WishlistContext = createContext<WishlistContextValue | null>(null);

const GUEST_STORAGE_KEY = "kila-wishlist:guest";

function readGuestWishlist(): string[] {
  try {
    const stored = window.localStorage.getItem(GUEST_STORAGE_KEY);
    if (!stored) return [];
    const parsed = JSON.parse(stored);
    return Array.isArray(parsed)
      ? parsed.filter((id): id is string => typeof id === "string")
      : [];
  } catch {
    return [];
  }
}

function writeGuestWishlist(ids: string[]) {
  try {
    window.localStorage.setItem(GUEST_STORAGE_KEY, JSON.stringify(ids));
  } catch {
    // ignore storage errors
  }
}

export function WishlistProvider({ children }: { children: ReactNode }) {
  const { data: session, status } = useSession();
  const userId = session?.user?.id;
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);

  useEffect(() => {
    if (status === "loading") return;

    let active = true;

    if (!userId) {
      Promise.resolve().then(() => {
        if (!active) return;
        setWishlistIds(readGuestWishlist());
      });
      return () => {
        active = false;
      };
    }

    // Authenticated: merge any guest wishlist items into this user's DB list,
    // then clear the guest list so switching accounts stays isolated.
    const guestIds = readGuestWishlist();

    const syncAccountWishlist = async () => {
      try {
        if (guestIds.length > 0) {
          const res = await fetch("/api/wishlist", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ mergeIds: guestIds }),
          });
          if (res.ok) {
            const data = (await res.json()) as { productIds?: string[] };
            writeGuestWishlist([]);
            if (active) setWishlistIds(data.productIds ?? []);
            return;
          }
        }

        const res = await fetch("/api/wishlist");
        if (res.ok) {
          const data = (await res.json()) as { productIds?: string[] };
          if (active) setWishlistIds(data.productIds ?? []);
        } else if (active) {
          setWishlistIds([]);
        }
      } catch {
        if (active) setWishlistIds([]);
      }
    };

    syncAccountWishlist();

    return () => {
      active = false;
    };
  }, [status, userId]);

  const toggleWishlist = (productId: string) => {
    const wasWishlisted = wishlistIds.includes(productId);
    const optimistic = wasWishlisted
      ? wishlistIds.filter((id) => id !== productId)
      : [productId, ...wishlistIds];

    setWishlistIds(optimistic);

    if (!userId) {
      writeGuestWishlist(optimistic);
      return;
    }

    fetch("/api/wishlist", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId }),
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { productIds?: string[] } | null) => {
        if (data?.productIds) {
          setWishlistIds(data.productIds);
        } else {
          setWishlistIds(wishlistIds);
        }
      })
      .catch(() => {
        setWishlistIds(wishlistIds);
      });
  };

  const isWishlisted = (productId: string) => wishlistIds.includes(productId);

  return (
    <WishlistContext.Provider
      value={{
        wishlistIds,
        toggleWishlist,
        isWishlisted,
        totalWishlist: wishlistIds.length,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const context = useContext(WishlistContext);
  if (!context) {
    throw new Error("useWishlist must be used within a WishlistProvider");
  }
  return context;
}
