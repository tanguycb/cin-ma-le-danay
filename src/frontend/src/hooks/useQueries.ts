import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type {
  Type__3 as Event,
  Type__2 as Film,
  Type__1 as NewsItem,
  ReservationInfo,
  Type as Screening,
  ShoppingItem,
} from "../backend.d";
import {
  SEED_EVENTS,
  SEED_FILMS,
  SEED_NEWS,
  SEED_SCREENINGS,
} from "../data/seedData";
import { useActor } from "./useActor";

// ===== FILMS =====
export function useActiveFilms() {
  const { actor, isFetching } = useActor();
  return useQuery<Film[]>({
    queryKey: ["activeFilms"],
    queryFn: async () => {
      if (!actor) return SEED_FILMS;
      try {
        const films = await actor.getActiveFilms();
        return films.length > 0 ? films : SEED_FILMS;
      } catch {
        return SEED_FILMS;
      }
    },
    enabled: !isFetching,
    staleTime: 5 * 60 * 1000,
  });
}

// ===== SCREENINGS =====
export function useScreeningsByDate(date: string) {
  const { actor, isFetching } = useActor();
  return useQuery<Screening[]>({
    queryKey: ["screenings", date],
    queryFn: async () => {
      if (!actor) return SEED_SCREENINGS.filter((s) => s.date === date);
      try {
        const screenings = await actor.getScreeningsByDate(date);
        return screenings.length > 0
          ? screenings
          : SEED_SCREENINGS.filter((s) => s.date === date);
      } catch {
        return SEED_SCREENINGS.filter((s) => s.date === date);
      }
    },
    enabled: !isFetching,
    staleTime: 5 * 60 * 1000,
  });
}

export function useScreeningsByDateRange(from: string, to: string) {
  const { actor, isFetching } = useActor();
  return useQuery<Screening[]>({
    queryKey: ["screenings", from, to],
    queryFn: async () => {
      if (!actor)
        return SEED_SCREENINGS.filter((s) => s.date >= from && s.date <= to);
      try {
        const screenings = await actor.getScreeningsByDateRange(from, to);
        return screenings.length > 0
          ? screenings
          : SEED_SCREENINGS.filter((s) => s.date >= from && s.date <= to);
      } catch {
        return SEED_SCREENINGS.filter((s) => s.date >= from && s.date <= to);
      }
    },
    enabled: !isFetching,
    staleTime: 5 * 60 * 1000,
  });
}

export function useBookedSeats(screeningId: bigint) {
  const { actor, isFetching } = useActor();
  return useQuery<bigint[]>({
    queryKey: ["bookedSeats", screeningId.toString()],
    queryFn: async () => {
      if (!actor) return [];
      try {
        return await actor.getBookedSeats(screeningId);
      } catch {
        return [];
      }
    },
    enabled: !!actor && !isFetching,
    staleTime: 30 * 1000,
  });
}

// ===== EVENTS =====
export function useUpcomingEvents() {
  const { actor, isFetching } = useActor();
  return useQuery<Event[]>({
    queryKey: ["upcomingEvents"],
    queryFn: async () => {
      if (!actor) return SEED_EVENTS;
      try {
        const events = await actor.getUpcomingEvents();
        return events.length > 0 ? events : SEED_EVENTS;
      } catch {
        return SEED_EVENTS;
      }
    },
    enabled: !isFetching,
    staleTime: 5 * 60 * 1000,
  });
}

// ===== NEWS =====
export function usePublishedNews() {
  const { actor, isFetching } = useActor();
  return useQuery<NewsItem[]>({
    queryKey: ["publishedNews"],
    queryFn: async () => {
      if (!actor) return SEED_NEWS;
      try {
        const news = await actor.getPublishedNews();
        return news.length > 0 ? news : SEED_NEWS;
      } catch {
        return SEED_NEWS;
      }
    },
    enabled: !isFetching,
    staleTime: 5 * 60 * 1000,
  });
}

// ===== SCREENING STATS =====
export function useScreeningStats(screeningId: bigint) {
  const { actor, isFetching } = useActor();
  return useQuery<{ sold: bigint; available: bigint; revenueCents: bigint }>({
    queryKey: ["screeningStats", screeningId.toString()],
    queryFn: async () => {
      if (!actor) return { sold: 0n, available: 80n, revenueCents: 0n };
      try {
        return await actor.getScreeningStats(screeningId);
      } catch {
        return { sold: 0n, available: 80n, revenueCents: 0n };
      }
    },
    enabled: !!actor && !isFetching,
    staleTime: 30 * 1000,
  });
}

export function useAllScreeningsStats(from: string, to: string) {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["allScreeningsStats", from, to],
    queryFn: async () => {
      if (!actor) return [];
      try {
        return await actor.getAllScreeningsStats(from, to);
      } catch {
        return [];
      }
    },
    enabled: !!actor && !isFetching,
    staleTime: 30 * 1000,
  });
}

export function useCreateWalkInBooking() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      screeningId,
      seats,
      adultCount,
      childCount,
      cardCount,
    }: {
      screeningId: bigint;
      seats: bigint[];
      adultCount: bigint;
      childCount: bigint;
      cardCount: bigint;
    }) => {
      if (!actor) throw new Error("Actor not available");
      return actor.createWalkInBooking(
        screeningId,
        seats,
        adultCount,
        childCount,
        cardCount,
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["bookedSeats"] });
      queryClient.invalidateQueries({ queryKey: ["screeningStats"] });
      queryClient.invalidateQueries({ queryKey: ["allScreeningsStats"] });
      queryClient.invalidateQueries({ queryKey: ["reservations"] });
    },
  });
}

// ===== ADMIN =====
export function useIsAdmin() {
  const { actor, isFetching } = useActor();
  return useQuery<boolean>({
    queryKey: ["isAdmin"],
    queryFn: async () => {
      if (!actor) return false;
      try {
        return await actor.isCallerAdmin();
      } catch {
        return false;
      }
    },
    enabled: !!actor && !isFetching,
  });
}

export function useIsStripeConfigured() {
  const { actor, isFetching } = useActor();
  return useQuery<boolean>({
    queryKey: ["isStripeConfigured"],
    queryFn: async () => {
      if (!actor) return false;
      try {
        return await actor.isStripeConfigured();
      } catch {
        return false;
      }
    },
    enabled: !!actor && !isFetching,
  });
}

// ===== MUTATIONS =====
export function useCreateBooking() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      screeningId,
      seats,
      customerName,
      customerEmail,
      totalCents,
    }: {
      screeningId: bigint;
      seats: bigint[];
      customerName: string;
      customerEmail: string;
      totalCents: bigint;
    }) => {
      if (!actor) throw new Error("Actor not available");
      return actor.createBooking(
        screeningId,
        seats,
        customerName,
        customerEmail,
        totalCents,
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["bookedSeats"] });
    },
  });
}

export function useCreateCheckoutSession() {
  const { actor } = useActor();
  return useMutation({
    mutationFn: async ({
      items,
      successUrl,
      cancelUrl,
    }: {
      items: ShoppingItem[];
      successUrl: string;
      cancelUrl: string;
    }) => {
      if (!actor) throw new Error("Actor not available");
      return actor.createCheckoutSession(items, successUrl, cancelUrl);
    },
  });
}

// Admin mutations
export function useAddFilm() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (film: Omit<Film, "id"> & { id: bigint }) => {
      if (!actor) throw new Error("Actor not available");
      return actor.addFilm(film);
    },
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["activeFilms"] }),
  });
}

export function useUpdateFilm() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (film: Film) => {
      if (!actor) throw new Error("Actor not available");
      return actor.updateFilm(film);
    },
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["activeFilms"] }),
  });
}

export function useDeleteFilm() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (filmId: bigint) => {
      if (!actor) throw new Error("Actor not available");
      return actor.deleteFilm(filmId);
    },
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["activeFilms"] }),
  });
}

export function useAddScreening() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (screening: Screening) => {
      if (!actor) throw new Error("Actor not available");
      return actor.addScreening(screening);
    },
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["screenings"] }),
  });
}

export function useUpdateScreening() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (screening: Screening) => {
      if (!actor) throw new Error("Actor not available");
      return actor.updateScreening(screening);
    },
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["screenings"] }),
  });
}

export function useDeleteScreening() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (screeningId: bigint) => {
      if (!actor) throw new Error("Actor not available");
      return actor.deleteScreening(screeningId);
    },
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["screenings"] }),
  });
}

export function useAddEvent() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (event: Event) => {
      if (!actor) throw new Error("Actor not available");
      return actor.addEvent(event);
    },
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["upcomingEvents"] }),
  });
}

export function useUpdateEvent() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (event: Event) => {
      if (!actor) throw new Error("Actor not available");
      return actor.updateEvent(event);
    },
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["upcomingEvents"] }),
  });
}

export function useDeleteEvent() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (eventId: bigint) => {
      if (!actor) throw new Error("Actor not available");
      return actor.deleteEvent(eventId);
    },
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["upcomingEvents"] }),
  });
}

export function useAddNewsItem() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (newsItem: NewsItem) => {
      if (!actor) throw new Error("Actor not available");
      return actor.addNewsItem(newsItem);
    },
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["publishedNews"] }),
  });
}

export function useUpdateNewsItem() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (newsItem: NewsItem) => {
      if (!actor) throw new Error("Actor not available");
      return actor.updateNewsItem(newsItem);
    },
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["publishedNews"] }),
  });
}

export function useDeleteNewsItem() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (newsItemId: bigint) => {
      if (!actor) throw new Error("Actor not available");
      return actor.deleteNewsItem(newsItemId);
    },
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["publishedNews"] }),
  });
}

export function useClaimAdminIfNone() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error("Actor not available");
      return (actor as any).claimAdminIfNone() as Promise<boolean>;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["isAdmin"] });
    },
  });
}

export function useTransferAdmin() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (newAdminPrincipal: string) => {
      if (!actor) throw new Error("Actor not available");
      const { Principal } = await import("@icp-sdk/core/principal");
      return (actor as any).transferAdmin(
        Principal.fromText(newAdminPrincipal),
      ) as Promise<void>;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["isAdmin"] });
    },
  });
}

// ===== CHECK-IN =====
export function useCheckInBooking() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (bookingId: bigint) => {
      if (!actor) throw new Error("Actor not available");
      return actor.checkInBooking(bookingId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["reservations"] });
      queryClient.invalidateQueries({ queryKey: ["allScreeningsStats"] });
    },
  });
}

export function useGetReservations(from: string, to: string) {
  const { actor, isFetching } = useActor();
  return useQuery<ReservationInfo[]>({
    queryKey: ["reservations", from, to],
    queryFn: async () => {
      if (!actor) return [];
      try {
        return await actor.getReservations(from, to);
      } catch {
        return [];
      }
    },
    enabled: !!actor && !isFetching,
    staleTime: 30 * 1000,
  });
}
