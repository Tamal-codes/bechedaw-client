"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { toast } from "sonner";
import { useSession } from "@/lib/auth-client";
import { getWishlist, toggleWishlist } from "@/lib/services/user";
import type { WishlistItem } from "@/lib/types/user";

type WishlistContextValue = {
  items: WishlistItem[];
  loading: boolean;
  error: string | null;
  isAuthenticated: boolean;
  sessionPending: boolean;
  pendingIds: Set<string>;
  reload: () => void;
  isWishlisted: (listingId?: string | null) => boolean;
  toggle: (
    listingId: string,
    listingTitle?: string,
    snapshot?: Partial<WishlistItem>,
  ) => Promise<boolean>;
};

const WishlistContext = createContext<WishlistContextValue | null>(null);

export function useWishlist(): WishlistContextValue {
  const context = useContext(WishlistContext);
  if (!context) {
    throw new Error("useWishlist must be used within WishlistProvider.");
  }
  return context;
}

export default function WishlistProvider({ children }: { children: ReactNode }) {
  const { data: session, isPending: sessionPending } = useSession();
  const sessionUser = session?.user as { id?: string | null } | undefined;
  const userId =
    typeof sessionUser?.id === "string" ? sessionUser.id.trim() : "";
  const isAuthenticated = Boolean(userId);

  const [reloadKey, setReloadKey] = useState(0);
  const [items, setItems] = useState<WishlistItem[]>([]);
  const [ids, setIds] = useState<Set<string>>(() => new Set());
  const [loadedKey, setLoadedKey] = useState<string | null>(null);
  const [error, setError] = useState<{ key: string; message: string } | null>(
    null,
  );
  const [pendingIds, setPendingIds] = useState<Set<string>>(() => new Set());

  const requestKey = `${userId || "guest"}-${reloadKey}`;

  useEffect(() => {
    if (sessionPending) return;

    if (!isAuthenticated) {
      setItems([]);
      setIds(new Set());
      setLoadedKey(requestKey);
      setError(null);
      return;
    }

    let cancelled = false;

    getWishlist()
      .then((response) => {
        if (cancelled) return;
        setItems(response.data);
        setIds(new Set(response.data.map((item) => item.id)));
        setLoadedKey(requestKey);
        setError(null);
      })
      .catch((caught: unknown) => {
        if (cancelled) return;
        setError({
          key: requestKey,
          message:
            caught instanceof Error && caught.message
              ? caught.message
              : "We couldn't load your wishlist right now. Please try again.",
        });
      });

    return () => {
      cancelled = true;
    };
  }, [isAuthenticated, requestKey, sessionPending]);

  const loading =
    sessionPending ||
    (isAuthenticated && loadedKey !== requestKey && error?.key !== requestKey);
  const errorMessage = error?.key === requestKey ? error.message : null;

  const reload = useCallback(() => {
    setError(null);
    setReloadKey((value) => value + 1);
  }, []);

  const isWishlisted = useCallback(
    (listingId?: string | null) => {
      const id = listingId?.trim();
      return Boolean(id) && ids.has(id as string);
    },
    [ids],
  );

  const toggle = useCallback(
    async (
      rawId: string,
      listingTitle?: string,
      snapshot?: Partial<WishlistItem>,
    ): Promise<boolean> => {
      const listingId = rawId.trim();
      if (!listingId) return false;

      const wasWishlisted = ids.has(listingId);
      if (pendingIds.has(listingId)) return wasWishlisted;

      const nextWishlisted = !wasWishlisted;
      const previousItems = items;
      const title = listingTitle?.trim() || "this listing";

      setPendingIds((previous) => new Set(previous).add(listingId));
      setIds((previous) => {
        const next = new Set(previous);
        if (nextWishlisted) next.add(listingId);
        else next.delete(listingId);
        return next;
      });
      if (!nextWishlisted) {
        setItems((previous) =>
          previous.filter((item) => item.id !== listingId),
        );
      } else {
        setItems((previous) => {
          if (previous.some((item) => item.id === listingId)) return previous;
          const images =
            snapshot?.images?.filter(
              (image): image is string =>
                typeof image === "string" && image.trim().length > 0,
            ) ?? [];
          const optimisticItem: WishlistItem = {
            ...snapshot,
            id: listingId,
            _id: snapshot?._id || listingId,
            title: snapshot?.title?.trim() || title,
            description: snapshot?.description,
            images,
            image: snapshot?.image?.trim() || images[0] || "",
            price: Number(snapshot?.price) || 0,
            condition: snapshot?.condition,
            location: snapshot?.location,
            categoryName: snapshot?.categoryName,
            category: snapshot?.categoryName ?? snapshot?.category,
            views: snapshot?.views,
            createdAt: snapshot?.createdAt,
            savedAt: new Date().toISOString(),
          };
          return [optimisticItem, ...previous];
        });
      }

      try {
        const response = await toggleWishlist(listingId);
        const confirmed = response.data.wishlisted;

        setIds((previous) => {
          const next = new Set(previous);
          if (confirmed) next.add(listingId);
          else next.delete(listingId);
          return next;
        });
        if (!confirmed) {
          setItems((previous) =>
            previous.filter((item) => item.id !== listingId),
          );
        }

        if (confirmed) {
          toast.success(`Added “${title}” to your wishlist.`);
        } else {
          toast.success(`Removed “${title}” from your wishlist.`);
        }
        return confirmed;
      } catch (caught: unknown) {
        setIds((previous) => {
          const next = new Set(previous);
          if (wasWishlisted) next.add(listingId);
          else next.delete(listingId);
          return next;
        });
        setItems(previousItems);
        toast.error(
          caught instanceof Error && caught.message
            ? caught.message
            : "We couldn't update your wishlist. Please try again.",
        );
        return wasWishlisted;
      } finally {
        setPendingIds((previous) => {
          const next = new Set(previous);
          next.delete(listingId);
          return next;
        });
      }
    },
    [ids, items, pendingIds],
  );

  const value = useMemo<WishlistContextValue>(
    () => ({
      items,
      loading,
      error: errorMessage,
      isAuthenticated,
      sessionPending,
      pendingIds,
      reload,
      isWishlisted,
      toggle,
    }),
    [
      items,
      loading,
      errorMessage,
      isAuthenticated,
      sessionPending,
      pendingIds,
      reload,
      isWishlisted,
      toggle,
    ],
  );

  return (
    <WishlistContext.Provider value={value}>
      {children}
    </WishlistContext.Provider>
  );
}
