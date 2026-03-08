import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface FullScreeningStats {
    date: string;
    sold: bigint;
    time: string;
    available: bigint;
    filmId: bigint;
    revenueCents: bigint;
    screeningId: bigint;
}
export interface Type {
    id: bigint;
    date: string;
    time: string;
    filmId: bigint;
    isSpecialEvent: boolean;
    eventNote: string;
}
export interface TransformationOutput {
    status: bigint;
    body: Uint8Array;
    headers: Array<http_header>;
}
export interface http_header {
    value: string;
    name: string;
}
export interface Type__2 {
    id: bigint;
    title: string;
    trailerUrl: string;
    isActive: boolean;
    synopsis: string;
    genre: string;
    durationMinutes: bigint;
    posterUrl: string;
}
export interface http_request_result {
    status: bigint;
    body: Uint8Array;
    headers: Array<http_header>;
}
export interface ScreeningStats {
    sold: bigint;
    available: bigint;
    revenueCents: bigint;
}
export interface ShoppingItem {
    productName: string;
    currency: string;
    quantity: bigint;
    priceInCents: bigint;
    productDescription: string;
}
export interface TransformationInput {
    context: Uint8Array;
    response: http_request_result;
}
export interface ReservationInfo {
    customerName: string;
    status: string;
    bookingId: bigint;
    createdAt: bigint;
    totalCents: bigint;
    screeningDate: string;
    screeningTime: string;
    seats: Array<bigint>;
    filmId: bigint;
    customerEmail: string;
    screeningId: bigint;
}
export interface Type__3 {
    id: bigint;
    title: string;
    date: string;
    time: string;
    description: string;
    isFree: boolean;
    targetAudience: string;
}
export interface Type__1 {
    id: bigint;
    title: string;
    isPublished: boolean;
    body: string;
    publishedAt: bigint;
}
export type StripeSessionStatus = {
    __kind__: "completed";
    completed: {
        userPrincipal?: string;
        response: string;
    };
} | {
    __kind__: "failed";
    failed: {
        error: string;
    };
};
export interface StripeConfiguration {
    allowedCountries: Array<string>;
    secretKey: string;
}
export interface UserProfile {
    name: string;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addEvent(event: Type__3): Promise<void>;
    addFilm(film: Type__2): Promise<void>;
    addNewsItem(newsItem: Type__1): Promise<void>;
    addScreening(screening: Type): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    checkInBooking(bookingId: bigint): Promise<boolean>;
    createBooking(screeningId: bigint, seats: Array<bigint>, customerName: string, customerEmail: string, totalCents: bigint): Promise<bigint>;
    createCheckoutSession(items: Array<ShoppingItem>, successUrl: string, cancelUrl: string): Promise<string>;
    createWalkInBooking(screeningId: bigint, seats: Array<bigint>, adultCount: bigint, childCount: bigint, cardCount: bigint): Promise<bigint>;
    deleteEvent(eventId: bigint): Promise<void>;
    deleteFilm(filmId: bigint): Promise<void>;
    deleteNewsItem(newsItemId: bigint): Promise<void>;
    deleteScreening(screeningId: bigint): Promise<void>;
    getActiveFilms(): Promise<Array<Type__2>>;
    getAllScreeningsStats(from: string, to: string): Promise<Array<FullScreeningStats>>;
    getBookedSeats(screeningId: bigint): Promise<Array<bigint>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getPublishedNews(): Promise<Array<Type__1>>;
    getReservations(from: string, to: string): Promise<Array<ReservationInfo>>;
    getScreeningStats(screeningId: bigint): Promise<ScreeningStats>;
    getScreeningsByDate(date: string): Promise<Array<Type>>;
    getScreeningsByDateRange(from: string, to: string): Promise<Array<Type>>;
    getStripeSessionStatus(sessionId: string): Promise<StripeSessionStatus>;
    getUpcomingEvents(): Promise<Array<Type__3>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    isStripeConfigured(): Promise<boolean>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    setStripeConfiguration(config: StripeConfiguration): Promise<void>;
    transform(input: TransformationInput): Promise<TransformationOutput>;
    updateBookingStatus(bookingId: bigint, status: string): Promise<void>;
    updateEvent(event: Type__3): Promise<void>;
    updateFilm(film: Type__2): Promise<void>;
    updateNewsItem(newsItem: Type__1): Promise<void>;
    updateScreening(screening: Type): Promise<void>;
}
