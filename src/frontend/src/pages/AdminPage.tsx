import type {
  Type__3 as Event,
  Type__2 as Film,
  FullScreeningStats,
  Type__1 as NewsItem,
  ReservationInfo,
  Type as Screening,
} from "@/backend.d";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { useLanguage } from "@/contexts/LanguageContext";
import { SEED_EVENTS, SEED_FILMS, SEED_NEWS } from "@/data/seedData";
import { useInternetIdentity } from "@/hooks/useInternetIdentity";
import {
  useActiveFilms,
  useAddEvent,
  useAddFilm,
  useAddNewsItem,
  useAddScreening,
  useAllScreeningsStats,
  useBookedSeats,
  useCheckInBooking,
  useClaimAdminIfNone,
  useCreateWalkInBooking,
  useDeleteEvent,
  useDeleteFilm,
  useDeleteNewsItem,
  useDeleteScreening,
  useGetReservations,
  useIsAdmin,
  usePublishedNews,
  useScreeningsByDateRange,
  useTransferAdmin,
  useUpcomingEvents,
  useUpdateEvent,
  useUpdateFilm,
  useUpdateNewsItem,
} from "@/hooks/useQueries";
import { QRCodeCanvas } from "@/qr-code/QRCode";
import { useQRScanner } from "@/qr-code/useQRScanner";
import { useQueryClient } from "@tanstack/react-query";
import {
  AlertCircle,
  ArrowRight,
  BarChart3,
  CalendarDays,
  Camera,
  CameraOff,
  Check,
  CheckCircle,
  KeyRound,
  Loader2,
  Mountain,
  Pencil,
  Plus,
  Printer,
  ShoppingBag,
  Ticket,
  Trash2,
  TrendingUp,
  Users,
  XCircle,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";

// ===== CONSTANTS =====
const CAPACITY = 80;
const ROWS = 8;
const SEATS_PER_ROW = 10;

const WALKIN_PRICES = {
  adult: { price: 990, labelFr: "Adulte", labelEn: "Adult" },
  child: {
    price: 600,
    labelFr: "Enfant (-14 ans)",
    labelEn: "Child (under 14)",
  },
  card: {
    price: 750,
    labelFr: "Carte abonnement",
    labelEn: "Subscription card",
  },
} as const;

type WalkInTicketType = keyof typeof WALKIN_PRICES;

// ===== HELPERS =====
function formatRevenue(cents: bigint): string {
  return `${(Number(cents) / 100).toFixed(2).replace(".", ",")} €`;
}

const NEARLY_FULL_THRESHOLD = 64; // 80% of 80

function getStatusBadge(sold: bigint, language: string) {
  const n = Number(sold);
  if (n >= CAPACITY) {
    return (
      <Badge className="bg-destructive/20 text-red-300 border-red-500/30 text-xs shrink-0">
        {language === "fr" ? "Complet" : "Full"}
      </Badge>
    );
  }
  if (n >= NEARLY_FULL_THRESHOLD) {
    return (
      <Badge className="bg-amber-500/20 text-amber-300 border-amber-400/30 text-xs shrink-0">
        {language === "fr" ? "Presque complet" : "Nearly full"}
      </Badge>
    );
  }
  return (
    <Badge className="bg-green-500/20 text-green-300 border-green-500/30 text-xs shrink-0">
      {language === "fr" ? "Disponible" : "Available"}
    </Badge>
  );
}

function getWeekRange(): { from: string; to: string } {
  const now = new Date();
  const dayOfWeek = now.getDay(); // 0=Sun
  const monday = new Date(now);
  monday.setDate(now.getDate() - ((dayOfWeek + 6) % 7));
  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);
  return {
    from: monday.toISOString().split("T")[0],
    to: sunday.toISOString().split("T")[0],
  };
}

// ===== SEAT PICKER (reusable for walk-in) =====
function AdminSeatPicker({
  bookedSeats,
  selectedSeats,
  onToggle,
}: {
  bookedSeats: Set<number>;
  selectedSeats: Set<number>;
  onToggle: (seat: number) => void;
}) {
  const { t } = useLanguage();
  return (
    <div data-ocid="walkin.seat.panel">
      <div className="mb-4 text-center">
        <div className="inline-block px-12 py-1.5 rounded-b-3xl bg-gradient-to-b from-gold/40 to-gold/10 border-b-2 border-x-2 border-gold/30 text-xs text-gold font-medium tracking-widest uppercase">
          {t("booking.screen")}
        </div>
      </div>
      <div className="space-y-1.5 mb-4">
        {Array.from({ length: ROWS }, (_, rowIdx) => {
          const rowLetter = String.fromCharCode(65 + rowIdx);
          return (
            <div key={rowLetter} className="flex items-center gap-1.5">
              <span className="text-xs text-muted-foreground w-5 text-right shrink-0">
                {rowLetter}
              </span>
              <div className="flex gap-1 flex-1 justify-center">
                {Array.from({ length: SEATS_PER_ROW }, (_, seatIdx) => {
                  const seatNum = rowIdx * SEATS_PER_ROW + seatIdx + 1;
                  const isBooked = bookedSeats.has(seatNum);
                  const isSelected = selectedSeats.has(seatNum);
                  return (
                    <button
                      key={seatNum}
                      type="button"
                      onClick={() => !isBooked && onToggle(seatNum)}
                      disabled={isBooked}
                      aria-label={`${rowLetter}${seatIdx + 1} - ${isBooked ? "occupé" : isSelected ? "sélectionné" : "disponible"}`}
                      className={`w-6 h-6 rounded-t-md text-[9px] font-medium transition-all ${
                        seatIdx === 4 ? "mr-2" : ""
                      } ${
                        isBooked
                          ? "bg-destructive/40 border border-destructive/60 cursor-not-allowed opacity-60"
                          : isSelected
                            ? "bg-blue-500 border border-blue-400 shadow-[0_0_6px_rgba(59,130,246,0.5)] scale-105"
                            : "bg-green-600/40 border border-green-500/60 hover:bg-green-500/60 hover:scale-105 cursor-pointer"
                      }`}
                    />
                  );
                })}
              </div>
              <span className="text-xs text-muted-foreground w-5 shrink-0">
                {rowLetter}
              </span>
            </div>
          );
        })}
      </div>
      <div className="flex items-center justify-center gap-4 text-xs text-muted-foreground">
        <div className="flex items-center gap-1">
          <div className="w-4 h-4 rounded-t-md bg-green-600/40 border border-green-500/60" />
          {t("booking.seat.available")}
        </div>
        <div className="flex items-center gap-1">
          <div className="w-4 h-4 rounded-t-md bg-destructive/40 border border-destructive/60" />
          {t("booking.seat.occupied")}
        </div>
        <div className="flex items-center gap-1">
          <div className="w-4 h-4 rounded-t-md bg-blue-500 border border-blue-400" />
          {t("booking.seat.selected")}
        </div>
      </div>
    </div>
  );
}

// ===== WALK-IN SALE MODAL =====
function WalkInSaleModal({
  screening,
  filmTitle,
  open,
  onClose,
}: {
  screening: Screening;
  filmTitle: string;
  open: boolean;
  onClose: () => void;
}) {
  const { language } = useLanguage();
  const { data: bookedSeatsList } = useBookedSeats(screening.id);
  const createWalkIn = useCreateWalkInBooking();

  const [step, setStep] = useState(1);
  const [selectedSeats, setSelectedSeats] = useState<Set<number>>(new Set());
  const [ticketCounts, setTicketCounts] = useState<
    Record<WalkInTicketType, number>
  >({
    adult: 0,
    child: 0,
    card: 0,
  });
  const [confirmedBookingId, setConfirmedBookingId] = useState<bigint | null>(
    null,
  );

  const bookedSeatsSet = new Set((bookedSeatsList ?? []).map((s) => Number(s)));
  const totalTickets = Object.values(ticketCounts).reduce((a, b) => a + b, 0);
  const totalCents = Object.entries(ticketCounts).reduce(
    (sum, [type, qty]) =>
      sum + WALKIN_PRICES[type as WalkInTicketType].price * qty,
    0,
  );

  const toggleSeat = useCallback(
    (seat: number) => {
      setSelectedSeats((prev) => {
        const next = new Set(prev);
        if (next.has(seat)) {
          next.delete(seat);
        } else {
          if (next.size < totalTickets) next.add(seat);
        }
        return next;
      });
    },
    [totalTickets],
  );

  const handleClose = () => {
    setStep(1);
    setSelectedSeats(new Set());
    setTicketCounts({ adult: 0, child: 0, card: 0 });
    setConfirmedBookingId(null);
    onClose();
  };

  const handleConfirm = async () => {
    try {
      const bookingId = await createWalkIn.mutateAsync({
        screeningId: screening.id,
        seats: Array.from(selectedSeats).map(BigInt),
        adultCount: BigInt(ticketCounts.adult),
        childCount: BigInt(ticketCounts.child),
        cardCount: BigInt(ticketCounts.card),
      });
      toast.success(
        language === "fr"
          ? `Vente enregistrée — ${totalTickets} billet(s)`
          : `Sale recorded — ${totalTickets} ticket(s)`,
      );
      setConfirmedBookingId(bookingId);
      setStep(4);
    } catch {
      toast.error(language === "fr" ? "Erreur lors de la vente" : "Sale error");
    }
  };

  const steps = [
    { num: 1, label: language === "fr" ? "Billets" : "Tickets" },
    { num: 2, label: language === "fr" ? "Sièges" : "Seats" },
    { num: 3, label: language === "fr" ? "Confirmer" : "Confirm" },
    { num: 4, label: language === "fr" ? "Ticket" : "Ticket" },
  ];

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent
        className="bg-card border-border/50 text-snow max-w-2xl max-h-[90vh] overflow-y-auto"
        data-ocid="walkin.dialog"
      >
        <DialogHeader>
          <DialogTitle className="font-display text-lg">
            <ShoppingBag className="w-5 h-5 inline mr-2 text-gold" />
            {language === "fr" ? "Vente sur place" : "Walk-in sale"} —{" "}
            <span className="text-gold">{filmTitle}</span>
          </DialogTitle>
          <p className="text-muted-foreground text-xs">
            {screening.date} · {screening.time}
          </p>
        </DialogHeader>

        {/* Step indicators */}
        <div className="flex items-center gap-0 mb-4">
          {steps.map((s, i) => (
            <div key={s.num} className="flex items-center flex-1">
              <div className="flex flex-col items-center">
                <div
                  className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                    s.num < step
                      ? "bg-primary text-primary-foreground"
                      : s.num === step
                        ? "bg-primary/80 text-primary-foreground ring-2 ring-gold/40"
                        : "bg-muted text-muted-foreground"
                  }`}
                >
                  {s.num < step ? <Check className="w-3.5 h-3.5" /> : s.num}
                </div>
                <span
                  className={`text-xs mt-1 ${s.num === step ? "text-gold" : "text-muted-foreground"}`}
                >
                  {s.label}
                </span>
              </div>
              {i < steps.length - 1 && (
                <div
                  className={`flex-1 h-0.5 mx-2 mb-4 ${s.num < step ? "bg-gold/50" : "bg-border/30"}`}
                />
              )}
            </div>
          ))}
        </div>

        <AnimatePresence mode="wait">
          {/* Step 1: Ticket type selection */}
          {step === 1 && (
            <motion.div
              key="walkin-step1"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
              data-ocid="walkin.step1.panel"
              className="space-y-3"
            >
              {(
                Object.entries(WALKIN_PRICES) as [
                  WalkInTicketType,
                  (typeof WALKIN_PRICES)[WalkInTicketType],
                ][]
              ).map(([type, info]) => (
                <div
                  key={type}
                  className="glass-card rounded-xl p-3 flex items-center justify-between"
                  data-ocid={`walkin.ticket.${type}.panel`}
                >
                  <div>
                    <p className="font-medium text-snow text-sm">
                      {language === "fr" ? info.labelFr : info.labelEn}
                    </p>
                    <p className="text-gold font-bold text-sm">
                      {(info.price / 100).toFixed(2).replace(".", ",")} €
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="icon"
                      className="w-7 h-7 border-border/50"
                      onClick={() =>
                        setTicketCounts((prev) => ({
                          ...prev,
                          [type]: Math.max(0, prev[type] - 1),
                        }))
                      }
                      data-ocid={`walkin.ticket.${type}.secondary_button`}
                    >
                      −
                    </Button>
                    <span className="w-6 text-center font-bold text-snow text-sm">
                      {ticketCounts[type]}
                    </span>
                    <Button
                      variant="outline"
                      size="icon"
                      className="w-7 h-7 border-border/50"
                      onClick={() =>
                        setTicketCounts((prev) => ({
                          ...prev,
                          [type]: prev[type] + 1,
                        }))
                      }
                      data-ocid={`walkin.ticket.${type}.primary_button`}
                    >
                      +
                    </Button>
                  </div>
                </div>
              ))}

              <div className="glass-card rounded-xl p-3 flex items-center justify-between">
                <span className="text-muted-foreground text-sm">
                  {language === "fr" ? "Total" : "Total"}
                </span>
                <span className="text-xl font-bold text-gold">
                  {formatRevenue(BigInt(totalCents))}
                </span>
              </div>

              <div className="flex justify-end pt-1">
                <Button
                  onClick={() => setStep(2)}
                  disabled={totalTickets === 0}
                  className="bg-primary text-primary-foreground hover:bg-primary/90 shadow-gold-glow"
                  data-ocid="walkin.step1.primary_button"
                >
                  {language === "fr" ? "Choisir les sièges" : "Choose seats"}{" "}
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </div>
            </motion.div>
          )}

          {/* Step 2: Seat picker */}
          {step === 2 && (
            <motion.div
              key="walkin-step2"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
              data-ocid="walkin.step2.panel"
            >
              <p className="text-muted-foreground text-sm mb-4">
                {selectedSeats.size}/{totalTickets}{" "}
                {language === "fr"
                  ? "siège(s) sélectionné(s)"
                  : "seat(s) selected"}
              </p>
              <div className="overflow-x-auto">
                <div className="min-w-[360px]">
                  <AdminSeatPicker
                    bookedSeats={bookedSeatsSet}
                    selectedSeats={selectedSeats}
                    onToggle={toggleSeat}
                  />
                </div>
              </div>
              <div className="mt-4 flex justify-between">
                <Button
                  variant="outline"
                  onClick={() => setStep(1)}
                  className="border-border/50 text-ice"
                  data-ocid="walkin.step2.cancel_button"
                >
                  {language === "fr" ? "Retour" : "Back"}
                </Button>
                <Button
                  onClick={() => setStep(3)}
                  disabled={selectedSeats.size !== totalTickets}
                  className="bg-primary text-primary-foreground hover:bg-primary/90 shadow-gold-glow"
                  data-ocid="walkin.step2.primary_button"
                >
                  {language === "fr" ? "Confirmer" : "Confirm"}{" "}
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </div>
            </motion.div>
          )}

          {/* Step 3: Confirmation */}
          {step === 3 && (
            <motion.div
              key="walkin-step3"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
              data-ocid="walkin.step3.panel"
            >
              <h3 className="font-semibold text-snow mb-3">
                {language === "fr" ? "Récapitulatif" : "Summary"}
              </h3>
              <div className="glass-card rounded-xl p-4 mb-4 space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">
                    {language === "fr" ? "Film" : "Film"}
                  </span>
                  <span className="text-snow">{filmTitle}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">
                    {language === "fr" ? "Séance" : "Screening"}
                  </span>
                  <span className="text-gold font-bold">
                    {screening.date} · {screening.time}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">
                    {language === "fr" ? "Sièges" : "Seats"}
                  </span>
                  <span className="text-snow">
                    {[...selectedSeats].sort((a, b) => a - b).join(", ")}
                  </span>
                </div>
                <Separator className="bg-border/30" />
                {(Object.entries(ticketCounts) as [WalkInTicketType, number][])
                  .filter(([, qty]) => qty > 0)
                  .map(([type, qty]) => (
                    <div key={type} className="flex justify-between">
                      <span className="text-muted-foreground">
                        {qty}×{" "}
                        {language === "fr"
                          ? WALKIN_PRICES[type].labelFr
                          : WALKIN_PRICES[type].labelEn}
                      </span>
                      <span className="text-snow">
                        {((WALKIN_PRICES[type].price * qty) / 100).toFixed(2)} €
                      </span>
                    </div>
                  ))}
                <Separator className="bg-border/30" />
                <div className="flex justify-between">
                  <span className="font-medium text-muted-foreground">
                    Total
                  </span>
                  <span className="text-gold font-bold text-lg">
                    {formatRevenue(BigInt(totalCents))}
                  </span>
                </div>
              </div>

              <div className="flex justify-between">
                <Button
                  variant="outline"
                  onClick={() => setStep(2)}
                  className="border-border/50 text-ice"
                  data-ocid="walkin.step3.cancel_button"
                >
                  {language === "fr" ? "Retour" : "Back"}
                </Button>
                <Button
                  onClick={handleConfirm}
                  disabled={createWalkIn.isPending}
                  className="bg-primary text-primary-foreground hover:bg-primary/90 shadow-gold-glow"
                  data-ocid="walkin.step3.confirm_button"
                >
                  {createWalkIn.isPending ? (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  ) : (
                    <Ticket className="w-4 h-4 mr-2" />
                  )}
                  {language === "fr" ? "Confirmer la vente" : "Confirm sale"}
                </Button>
              </div>
            </motion.div>
          )}

          {/* Step 4: Printable ticket */}
          {step === 4 && confirmedBookingId !== null && (
            <motion.div
              key="walkin-step4"
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              data-ocid="walkin.step4.panel"
            >
              {/* Printable ticket area */}
              <div
                id="walkin-print-ticket"
                className="bg-white text-gray-900 rounded-2xl overflow-hidden border border-gray-200 shadow-lg mb-5"
              >
                {/* Header strip */}
                <div className="bg-gray-900 px-6 py-4 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Mountain className="w-5 h-5 text-yellow-400" />
                    <div>
                      <p className="text-white font-bold text-sm leading-tight">
                        Cinéma Le Danay
                      </p>
                      <p className="text-gray-400 text-xs">La Clusaz</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-yellow-400 font-bold text-xs tracking-widest uppercase">
                      {language === "fr" ? "Billet" : "Ticket"}
                    </p>
                    <p className="text-gray-400 text-xs font-mono">
                      #{confirmedBookingId.toString()}
                    </p>
                  </div>
                </div>

                {/* Body */}
                <div className="px-6 py-5 flex gap-4">
                  {/* Left: film info */}
                  <div className="flex-1 min-w-0">
                    <h2 className="font-bold text-lg text-gray-900 leading-tight mb-3">
                      {filmTitle}
                    </h2>

                    <div className="space-y-2 text-sm">
                      <div className="flex items-start gap-2">
                        <span className="text-gray-500 w-20 shrink-0 text-xs uppercase tracking-wide pt-0.5">
                          {language === "fr" ? "Date" : "Date"}
                        </span>
                        <span className="font-semibold text-gray-900">
                          {new Date(
                            `${screening.date}T00:00:00`,
                          ).toLocaleDateString(
                            language === "fr" ? "fr-FR" : "en-GB",
                            {
                              weekday: "long",
                              day: "numeric",
                              month: "long",
                              year: "numeric",
                            },
                          )}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-gray-500 w-20 shrink-0 text-xs uppercase tracking-wide">
                          {language === "fr" ? "Séance" : "Time"}
                        </span>
                        <span className="font-bold text-gray-900 text-base">
                          {screening.time}
                        </span>
                      </div>
                      <div className="flex items-start gap-2">
                        <span className="text-gray-500 w-20 shrink-0 text-xs uppercase tracking-wide pt-0.5">
                          {language === "fr" ? "Sièges" : "Seats"}
                        </span>
                        <span className="font-semibold text-gray-900">
                          {[...selectedSeats]
                            .sort((a, b) => a - b)
                            .map((s) => seatToLabel(BigInt(s)))
                            .join(", ")}
                        </span>
                      </div>
                    </div>

                    {/* Ticket breakdown */}
                    <div className="mt-4 pt-3 border-t border-gray-100 space-y-1 text-sm">
                      {(
                        Object.entries(ticketCounts) as [
                          WalkInTicketType,
                          number,
                        ][]
                      )
                        .filter(([, qty]) => qty > 0)
                        .map(([type, qty]) => (
                          <div
                            key={type}
                            className="flex justify-between text-gray-700"
                          >
                            <span>
                              {qty}×{" "}
                              {language === "fr"
                                ? WALKIN_PRICES[type].labelFr
                                : WALKIN_PRICES[type].labelEn}
                            </span>
                            <span className="font-medium">
                              {(
                                (WALKIN_PRICES[type].price * qty) /
                                100
                              ).toFixed(2)}{" "}
                              €
                            </span>
                          </div>
                        ))}
                      <div className="flex justify-between font-bold text-gray-900 pt-1 border-t border-gray-100">
                        <span>Total</span>
                        <span className="text-base">
                          {(totalCents / 100).toFixed(2).replace(".", ",")} €
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Right: QR code */}
                  <div className="flex flex-col items-center gap-2 shrink-0">
                    <QRCodeCanvas
                      value={`DANAY-${confirmedBookingId}-${screening.id}`}
                      size={110}
                      bgColor="#ffffff"
                      fgColor="#111111"
                    />
                    <p className="text-gray-400 text-[10px] font-mono text-center">
                      DANAY-{confirmedBookingId.toString()}-
                      {screening.id.toString()}
                    </p>
                  </div>
                </div>

                {/* Footer strip */}
                <div className="bg-gray-50 border-t border-gray-100 px-6 py-2 flex items-center justify-between">
                  <p className="text-gray-400 text-xs">
                    {language === "fr"
                      ? "Veuillez présenter ce billet à l'entrée"
                      : "Please present this ticket at the entrance"}
                  </p>
                  <p className="text-gray-400 text-xs font-mono">
                    {new Date().toLocaleDateString(
                      language === "fr" ? "fr-FR" : "en-GB",
                    )}
                  </p>
                </div>
              </div>

              {/* Action buttons */}
              <div className="flex justify-between gap-3">
                <Button
                  variant="outline"
                  onClick={() => window.print()}
                  className="flex-1 border-border/50 text-ice hover:border-gold/50 hover:text-gold"
                  data-ocid="walkin.step4.print_button"
                >
                  <Printer className="w-4 h-4 mr-2" />
                  {language === "fr" ? "Imprimer" : "Print"}
                </Button>
                <Button
                  onClick={handleClose}
                  className="flex-1 bg-primary text-primary-foreground hover:bg-primary/90"
                  data-ocid="walkin.step4.close_button"
                >
                  <Check className="w-4 h-4 mr-2" />
                  {language === "fr" ? "Terminer" : "Done"}
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </DialogContent>
    </Dialog>
  );
}

// ===== STATS OVERVIEW =====
function StatsOverview() {
  const { language } = useLanguage();
  const { from, to } = getWeekRange();
  const { data: stats, isLoading } = useAllScreeningsStats(from, to);

  const weekStats = stats ?? [];
  const totalScreenings = weekStats.length;
  const totalSold = weekStats.reduce((sum, s) => sum + Number(s.sold), 0);
  const totalRevenue = weekStats.reduce(
    (sum, s) => sum + Number(s.revenueCents),
    0,
  );

  const statCards = [
    {
      icon: CalendarDays,
      label:
        language === "fr" ? "Séances cette semaine" : "Screenings this week",
      value: isLoading ? "—" : String(totalScreenings),
      color: "text-blue-400",
      bg: "bg-blue-500/10 border-blue-500/20",
    },
    {
      icon: Ticket,
      label: language === "fr" ? "Billets vendus" : "Tickets sold",
      value: isLoading ? "—" : String(totalSold),
      color: "text-green-400",
      bg: "bg-green-500/10 border-green-500/20",
    },
    {
      icon: TrendingUp,
      label: language === "fr" ? "Recettes" : "Revenue",
      value: isLoading ? "—" : formatRevenue(BigInt(totalRevenue)),
      color: "text-gold",
      bg: "bg-gold/10 border-gold/20",
    },
  ];

  const nearlyFullCount = weekStats.filter(
    (s) => Number(s.sold) >= NEARLY_FULL_THRESHOLD && Number(s.sold) < CAPACITY,
  ).length;

  return (
    <div className="mb-8" data-ocid="admin.stats.panel">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {statCards.map((card) => (
          <div
            key={card.label}
            className={`glass-card rounded-2xl p-5 border ${card.bg} flex items-start gap-4`}
            data-ocid="admin.stats.card"
          >
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${card.bg}`}
            >
              <card.icon className={`w-5 h-5 ${card.color}`} />
            </div>
            <div>
              <p className="text-muted-foreground text-xs leading-tight mb-1">
                {card.label}
              </p>
              {isLoading ? (
                <div
                  className="h-7 w-16 bg-muted/40 rounded animate-pulse"
                  data-ocid="admin.stats.loading_state"
                />
              ) : (
                <p className={`text-2xl font-bold font-display ${card.color}`}>
                  {card.value}
                </p>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Capacity warning banner */}
      {!isLoading && nearlyFullCount > 0 && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-4 flex items-center gap-3 bg-amber-500/10 border border-amber-500/30 rounded-xl px-4 py-3"
          data-ocid="admin.stats.warning.panel"
        >
          <AlertCircle className="w-5 h-5 text-amber-400 shrink-0" />
          <p className="text-amber-300 text-sm font-medium">
            ⚠{" "}
            {language === "fr"
              ? `${nearlyFullCount} séance${nearlyFullCount > 1 ? "s" : ""} presque complète${nearlyFullCount > 1 ? "s" : ""} cette semaine`
              : `${nearlyFullCount} screening${nearlyFullCount > 1 ? "s" : ""} nearly full this week`}
          </p>
        </motion.div>
      )}
    </div>
  );
}

// ===== LOGIN SCREEN =====
function AdminLogin() {
  const { t } = useLanguage();
  const { login, loginStatus } = useInternetIdentity();

  return (
    <div className="min-h-screen flex items-center justify-center p-4 hero-bg">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="glass-card rounded-2xl p-8 max-w-sm w-full text-center"
        data-ocid="admin.login.panel"
      >
        <div className="w-16 h-16 bg-primary/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
          <Mountain className="w-8 h-8 text-gold" />
        </div>
        <h1 className="font-display text-2xl font-bold text-snow mb-2">
          {t("admin.login.title")}
        </h1>
        <p className="text-muted-foreground text-sm mb-6">
          {t("admin.login.subtitle")}
        </p>
        <Button
          className="w-full bg-primary text-primary-foreground hover:bg-primary/90 shadow-gold-glow"
          onClick={() => login()}
          disabled={loginStatus === "logging-in"}
          data-ocid="admin.login.primary_button"
        >
          {loginStatus === "logging-in" ? (
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
          ) : (
            <Mountain className="w-4 h-4 mr-2" />
          )}
          {t("admin.login.button")}
        </Button>
      </motion.div>
    </div>
  );
}

// ===== FILMS TAB =====
function emptyFilm(): Film {
  return {
    id: BigInt(Date.now()),
    title: "",
    synopsis: "",
    genre: "",
    durationMinutes: 90n,
    trailerUrl: "",
    posterUrl: "",
    isActive: true,
  };
}

function FilmsTab() {
  const { t, language } = useLanguage();
  const { data: films } = useActiveFilms();
  const addFilm = useAddFilm();
  const updateFilm = useUpdateFilm();
  const deleteFilm = useDeleteFilm();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<bigint | null>(null);
  const [form, setForm] = useState<Film>(emptyFilm());
  const [isEditing, setIsEditing] = useState(false);

  const allFilms = films ?? SEED_FILMS;

  const openAdd = () => {
    setForm(emptyFilm());
    setIsEditing(false);
    setDialogOpen(true);
  };

  const openEdit = (film: Film) => {
    setForm(film);
    setIsEditing(true);
    setDialogOpen(true);
  };

  const handleSave = async () => {
    try {
      if (isEditing) {
        await updateFilm.mutateAsync(form);
        toast.success(language === "fr" ? "Film mis à jour" : "Film updated");
      } else {
        await addFilm.mutateAsync(form);
        toast.success(language === "fr" ? "Film ajouté" : "Film added");
      }
      setDialogOpen(false);
    } catch {
      toast.error(
        language === "fr" ? "Erreur lors de l'enregistrement" : "Save error",
      );
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await deleteFilm.mutateAsync(deleteId);
      toast.success(language === "fr" ? "Film supprimé" : "Film deleted");
      setDeleteId(null);
    } catch {
      toast.error(
        language === "fr" ? "Erreur lors de la suppression" : "Delete error",
      );
    }
  };

  return (
    <div data-ocid="admin.films.panel">
      <div className="flex justify-between items-center mb-4">
        <p className="text-muted-foreground text-sm">
          {allFilms.length} {t("admin.films").toLowerCase()}
        </p>
        <Button
          size="sm"
          className="bg-primary text-primary-foreground"
          onClick={openAdd}
          data-ocid="admin.films.primary_button"
        >
          <Plus className="w-4 h-4 mr-1" />
          {t("admin.add")}
        </Button>
      </div>

      <div className="space-y-2" data-ocid="admin.films.list">
        {allFilms.map((film, i) => (
          <div
            key={film.id.toString()}
            className="glass-card rounded-xl p-4 flex items-center gap-4"
            data-ocid={`admin.films.item.${i + 1}`}
          >
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <p className="font-medium text-snow truncate">{film.title}</p>
                {film.isActive ? (
                  <Badge className="bg-green-500/20 text-green-300 border-green-400/30 text-xs shrink-0">
                    Actif
                  </Badge>
                ) : (
                  <Badge variant="secondary" className="text-xs shrink-0">
                    Inactif
                  </Badge>
                )}
              </div>
              <p className="text-muted-foreground text-xs truncate">
                {film.genre} · {Number(film.durationMinutes)}min
              </p>
            </div>
            <div className="flex gap-2 shrink-0">
              <Button
                size="icon"
                variant="ghost"
                className="w-8 h-8 text-muted-foreground hover:text-snow"
                onClick={() => openEdit(film)}
                data-ocid={`admin.films.item.${i + 1}.edit_button`}
              >
                <Pencil className="w-3.5 h-3.5" />
              </Button>
              <Button
                size="icon"
                variant="ghost"
                className="w-8 h-8 text-muted-foreground hover:text-destructive"
                onClick={() => setDeleteId(film.id)}
                data-ocid={`admin.films.item.${i + 1}.delete_button`}
              >
                <Trash2 className="w-3.5 h-3.5" />
              </Button>
            </div>
          </div>
        ))}
      </div>

      {/* Film dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent
          className="bg-card border-border/50 text-snow max-w-lg max-h-[90vh] overflow-y-auto"
          data-ocid="admin.films.dialog"
        >
          <DialogHeader>
            <DialogTitle className="font-display">
              {isEditing ? t("admin.edit") : t("admin.add")} —{" "}
              {t("admin.films")}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label className="text-ice/80 text-sm">
                {t("admin.film.title")}
              </Label>
              <Input
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="bg-background border-border/50 text-snow mt-1"
                data-ocid="admin.films.title.input"
              />
            </div>
            <div>
              <Label className="text-ice/80 text-sm">
                {t("admin.film.genre")}
              </Label>
              <Input
                value={form.genre}
                onChange={(e) => setForm({ ...form, genre: e.target.value })}
                className="bg-background border-border/50 text-snow mt-1"
                data-ocid="admin.films.genre.input"
              />
            </div>
            <div>
              <Label className="text-ice/80 text-sm">
                {t("admin.film.duration")}
              </Label>
              <Input
                type="number"
                value={Number(form.durationMinutes)}
                onChange={(e) =>
                  setForm({
                    ...form,
                    durationMinutes: BigInt(e.target.value || 0),
                  })
                }
                className="bg-background border-border/50 text-snow mt-1"
                data-ocid="admin.films.duration.input"
              />
            </div>
            <div>
              <Label className="text-ice/80 text-sm">
                {t("admin.film.synopsis")}
              </Label>
              <Textarea
                value={form.synopsis}
                onChange={(e) => setForm({ ...form, synopsis: e.target.value })}
                className="bg-background border-border/50 text-snow mt-1 min-h-24"
                data-ocid="admin.films.synopsis.textarea"
              />
            </div>
            <div>
              <Label className="text-ice/80 text-sm">
                {t("admin.film.trailer")}
              </Label>
              <Input
                value={form.trailerUrl}
                onChange={(e) =>
                  setForm({ ...form, trailerUrl: e.target.value })
                }
                placeholder="https://youtube.com/watch?v=..."
                className="bg-background border-border/50 text-snow mt-1"
                data-ocid="admin.films.trailer.input"
              />
            </div>
            <div>
              <Label className="text-ice/80 text-sm">
                {t("admin.film.poster")}
              </Label>
              <Input
                value={form.posterUrl}
                onChange={(e) =>
                  setForm({ ...form, posterUrl: e.target.value })
                }
                placeholder="https://..."
                className="bg-background border-border/50 text-snow mt-1"
                data-ocid="admin.films.poster.input"
              />
            </div>
            <div className="flex items-center gap-3">
              <Switch
                checked={form.isActive}
                onCheckedChange={(v) => setForm({ ...form, isActive: v })}
                data-ocid="admin.films.active.switch"
              />
              <Label className="text-ice/80 text-sm">
                {t("admin.film.active")}
              </Label>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="ghost"
              onClick={() => setDialogOpen(false)}
              data-ocid="admin.films.dialog.cancel_button"
            >
              {t("admin.cancel")}
            </Button>
            <Button
              className="bg-primary text-primary-foreground"
              onClick={handleSave}
              disabled={addFilm.isPending || updateFilm.isPending}
              data-ocid="admin.films.dialog.save_button"
            >
              {addFilm.isPending || updateFilm.isPending ? (
                <Loader2 className="w-4 h-4 animate-spin mr-2" />
              ) : (
                <Check className="w-4 h-4 mr-2" />
              )}
              {t("admin.save")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete confirm */}
      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent
          className="bg-card border-border/50"
          data-ocid="admin.films.delete.dialog"
        >
          <AlertDialogHeader>
            <AlertDialogTitle className="text-snow">
              {language === "fr" ? "Supprimer ce film ?" : "Delete this film?"}
            </AlertDialogTitle>
            <AlertDialogDescription className="text-muted-foreground">
              {t("admin.confirm.delete")}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel
              className="border-border/50"
              data-ocid="admin.films.delete.cancel_button"
            >
              {t("admin.cancel")}
            </AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={handleDelete}
              data-ocid="admin.films.delete.confirm_button"
            >
              {t("admin.delete")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

// ===== SCREENINGS TAB =====
function emptyScreening(): Screening {
  return {
    id: BigInt(Date.now()),
    filmId: 1n,
    date: new Date().toISOString().split("T")[0],
    time: "21:00",
    isSpecialEvent: false,
    eventNote: "",
  };
}

function ScreeningRow({
  screening,
  index,
  filmTitle,
  stats,
  language,
  onDelete,
  onSell,
}: {
  screening: Screening;
  index: number;
  filmTitle: string;
  stats?: FullScreeningStats;
  language: string;
  onDelete: (id: bigint) => void;
  onSell: (screening: Screening) => void;
}) {
  const sold = stats ? Number(stats.sold) : 0;
  const revenue = stats ? Number(stats.revenueCents) : 0;

  const isNearlyFull = sold >= NEARLY_FULL_THRESHOLD && sold < CAPACITY;

  return (
    <div
      className={`glass-card rounded-xl p-3 flex items-center gap-3 flex-wrap sm:flex-nowrap transition-all ${isNearlyFull ? "border-l-2 border-amber-500/60 bg-amber-500/5" : ""}`}
      data-ocid={`admin.screenings.item.${index}`}
    >
      <div className="text-center w-12 shrink-0">
        <p className="text-gold font-bold text-sm">{screening.time}</p>
        <p className="text-muted-foreground text-xs">
          {screening.date.slice(5)}
        </p>
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-snow text-sm truncate">{filmTitle}</p>
        {screening.isSpecialEvent && (
          <Badge className="bg-amber-500/20 text-amber-300 border-amber-400/30 text-xs">
            ★ {screening.eventNote}
          </Badge>
        )}
      </div>

      {/* Stats */}
      <div className="flex items-center gap-2 shrink-0">
        <div className="text-right">
          <p className="text-snow text-xs font-medium">
            {sold}/{CAPACITY}
          </p>
          <p className="text-muted-foreground text-xs">
            {formatRevenue(BigInt(revenue))}
          </p>
        </div>
        {getStatusBadge(BigInt(sold), language)}
      </div>

      {/* Actions */}
      <div className="flex gap-1.5 shrink-0">
        <Button
          size="sm"
          variant="outline"
          className="h-7 px-2.5 text-xs border-border/50 text-gold hover:bg-gold/10 hover:border-gold/50"
          onClick={() => onSell(screening)}
          data-ocid={`admin.screenings.item.${index}.open_modal_button`}
        >
          <ShoppingBag className="w-3 h-3 mr-1" />
          {language === "fr" ? "Vente" : "Sell"}
        </Button>
        <Button
          size="icon"
          variant="ghost"
          className="w-7 h-7 text-muted-foreground hover:text-destructive shrink-0"
          onClick={() => onDelete(screening.id)}
          data-ocid={`admin.screenings.item.${index}.delete_button`}
        >
          <Trash2 className="w-3.5 h-3.5" />
        </Button>
      </div>
    </div>
  );
}

function ScreeningsTab() {
  const { t, language } = useLanguage();
  const today = new Date().toISOString().split("T")[0];
  const future = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
    .toISOString()
    .split("T")[0];
  const { data: screenings } = useScreeningsByDateRange(today, future);
  const { data: films } = useActiveFilms();
  const { data: allStats } = useAllScreeningsStats(today, future);
  const addScreening = useAddScreening();
  const deleteScreening = useDeleteScreening();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<bigint | null>(null);
  const [form, setForm] = useState<Screening>(emptyScreening());
  const [walkInScreening, setWalkInScreening] = useState<Screening | null>(
    null,
  );

  const allScreenings = screenings ?? [];
  const allFilms = films ?? SEED_FILMS;

  const getFilmTitle = (filmId: bigint) =>
    allFilms.find((f) => f.id === filmId)?.title ?? `Film #${filmId}`;

  const getScreeningStats = (screeningId: bigint) =>
    (allStats ?? []).find((s) => s.screeningId === screeningId);

  const handleSave = async () => {
    try {
      await addScreening.mutateAsync(form);
      toast.success(language === "fr" ? "Séance ajoutée" : "Screening added");
      setDialogOpen(false);
    } catch {
      toast.error(language === "fr" ? "Erreur" : "Error");
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await deleteScreening.mutateAsync(deleteId);
      toast.success(
        language === "fr" ? "Séance supprimée" : "Screening deleted",
      );
      setDeleteId(null);
    } catch {
      toast.error(language === "fr" ? "Erreur" : "Error");
    }
  };

  return (
    <div data-ocid="admin.screenings.panel">
      <div className="flex justify-between items-center mb-4">
        <p className="text-muted-foreground text-sm">
          {allScreenings.length} {t("admin.screenings").toLowerCase()}
        </p>
        <Button
          size="sm"
          className="bg-primary text-primary-foreground"
          onClick={() => {
            setForm(emptyScreening());
            setDialogOpen(true);
          }}
          data-ocid="admin.screenings.primary_button"
        >
          <Plus className="w-4 h-4 mr-1" /> {t("admin.add")}
        </Button>
      </div>

      <div className="space-y-2" data-ocid="admin.screenings.list">
        {allScreenings.slice(0, 30).map((s, i) => (
          <ScreeningRow
            key={s.id.toString()}
            screening={s}
            index={i + 1}
            filmTitle={getFilmTitle(s.filmId)}
            stats={getScreeningStats(s.id)}
            language={language}
            onDelete={(id) => setDeleteId(id)}
            onSell={(screening) => setWalkInScreening(screening)}
          />
        ))}
        {allScreenings.length === 0 && (
          <div
            className="text-center py-8 text-muted-foreground"
            data-ocid="admin.screenings.empty_state"
          >
            {language === "fr"
              ? "Aucune séance à venir"
              : "No upcoming screenings"}
          </div>
        )}
      </div>

      {/* Walk-in sale modal */}
      {walkInScreening && (
        <WalkInSaleModal
          screening={walkInScreening}
          filmTitle={getFilmTitle(walkInScreening.filmId)}
          open={!!walkInScreening}
          onClose={() => setWalkInScreening(null)}
        />
      )}

      {/* Add screening dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent
          className="bg-card border-border/50 text-snow"
          data-ocid="admin.screenings.dialog"
        >
          <DialogHeader>
            <DialogTitle className="font-display">
              {t("admin.add")} — {t("admin.screenings")}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label className="text-ice/80 text-sm">
                {t("admin.screening.film")}
              </Label>
              <select
                value={form.filmId.toString()}
                onChange={(e) =>
                  setForm({ ...form, filmId: BigInt(e.target.value) })
                }
                className="w-full mt-1 px-3 py-2 rounded-lg bg-background border border-border/50 text-snow text-sm"
                data-ocid="admin.screenings.film.select"
              >
                {allFilms.map((f) => (
                  <option key={f.id.toString()} value={f.id.toString()}>
                    {f.title}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-ice/80 text-sm">
                  {t("admin.screening.date")}
                </Label>
                <Input
                  type="date"
                  value={form.date}
                  onChange={(e) => setForm({ ...form, date: e.target.value })}
                  className="bg-background border-border/50 text-snow mt-1"
                  data-ocid="admin.screenings.date.input"
                />
              </div>
              <div>
                <Label className="text-ice/80 text-sm">
                  {t("admin.screening.time")}
                </Label>
                <Input
                  type="time"
                  value={form.time}
                  onChange={(e) => setForm({ ...form, time: e.target.value })}
                  className="bg-background border-border/50 text-snow mt-1"
                  data-ocid="admin.screenings.time.input"
                />
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Switch
                checked={form.isSpecialEvent}
                onCheckedChange={(v) => setForm({ ...form, isSpecialEvent: v })}
                data-ocid="admin.screenings.special.switch"
              />
              <Label className="text-ice/80 text-sm">
                {t("admin.screening.special")}
              </Label>
            </div>
            {form.isSpecialEvent && (
              <div>
                <Label className="text-ice/80 text-sm">
                  {t("admin.screening.note")}
                </Label>
                <Input
                  value={form.eventNote}
                  onChange={(e) =>
                    setForm({ ...form, eventNote: e.target.value })
                  }
                  className="bg-background border-border/50 text-snow mt-1"
                  data-ocid="admin.screenings.note.input"
                />
              </div>
            )}
          </div>
          <DialogFooter>
            <Button
              variant="ghost"
              onClick={() => setDialogOpen(false)}
              data-ocid="admin.screenings.dialog.cancel_button"
            >
              {t("admin.cancel")}
            </Button>
            <Button
              className="bg-primary text-primary-foreground"
              onClick={handleSave}
              disabled={addScreening.isPending}
              data-ocid="admin.screenings.dialog.save_button"
            >
              {addScreening.isPending ? (
                <Loader2 className="w-4 h-4 animate-spin mr-2" />
              ) : (
                <Check className="w-4 h-4 mr-2" />
              )}
              {t("admin.save")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent
          className="bg-card border-border/50"
          data-ocid="admin.screenings.delete.dialog"
        >
          <AlertDialogHeader>
            <AlertDialogTitle className="text-snow">
              {language === "fr"
                ? "Supprimer cette séance ?"
                : "Delete this screening?"}
            </AlertDialogTitle>
            <AlertDialogDescription className="text-muted-foreground">
              {t("admin.confirm.delete")}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-ocid="admin.screenings.delete.cancel_button">
              {t("admin.cancel")}
            </AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground"
              onClick={handleDelete}
              data-ocid="admin.screenings.delete.confirm_button"
            >
              {t("admin.delete")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

// ===== EVENTS TAB =====
function emptyEvent(): Event {
  return {
    id: BigInt(Date.now()),
    title: "",
    description: "",
    date: new Date().toISOString().split("T")[0],
    time: "20:00",
    isFree: true,
    targetAudience: "",
  };
}

function EventsTab() {
  const { t, language } = useLanguage();
  const { data: events } = useUpcomingEvents();
  const addEvent = useAddEvent();
  const updateEvent = useUpdateEvent();
  const deleteEvent = useDeleteEvent();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<bigint | null>(null);
  const [form, setForm] = useState<Event>(emptyEvent());
  const [isEditing, setIsEditing] = useState(false);

  const allEvents = events ?? SEED_EVENTS;

  const openEdit = (ev: Event) => {
    setForm(ev);
    setIsEditing(true);
    setDialogOpen(true);
  };

  const handleSave = async () => {
    try {
      if (isEditing) {
        await updateEvent.mutateAsync(form);
        toast.success(
          language === "fr" ? "Événement mis à jour" : "Event updated",
        );
      } else {
        await addEvent.mutateAsync(form);
        toast.success(language === "fr" ? "Événement ajouté" : "Event added");
      }
      setDialogOpen(false);
    } catch {
      toast.error(language === "fr" ? "Erreur" : "Error");
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await deleteEvent.mutateAsync(deleteId);
      toast.success(language === "fr" ? "Événement supprimé" : "Event deleted");
      setDeleteId(null);
    } catch {
      toast.error(language === "fr" ? "Erreur" : "Error");
    }
  };

  return (
    <div data-ocid="admin.events.panel">
      <div className="flex justify-between items-center mb-4">
        <p className="text-muted-foreground text-sm">
          {allEvents.length} {t("admin.events").toLowerCase()}
        </p>
        <Button
          size="sm"
          className="bg-primary text-primary-foreground"
          onClick={() => {
            setForm(emptyEvent());
            setIsEditing(false);
            setDialogOpen(true);
          }}
          data-ocid="admin.events.primary_button"
        >
          <Plus className="w-4 h-4 mr-1" /> {t("admin.add")}
        </Button>
      </div>

      <div className="space-y-2" data-ocid="admin.events.list">
        {allEvents.map((ev, i) => (
          <div
            key={ev.id.toString()}
            className="glass-card rounded-xl p-4 flex items-center gap-3"
            data-ocid={`admin.events.item.${i + 1}`}
          >
            <div className="flex-1 min-w-0">
              <p className="font-medium text-snow truncate">{ev.title}</p>
              <p className="text-muted-foreground text-xs">
                {ev.date} · {ev.time}
                {ev.isFree
                  ? ` · ${language === "fr" ? "Gratuit" : "Free"}`
                  : ""}
              </p>
            </div>
            <div className="flex gap-1 shrink-0">
              <Button
                size="icon"
                variant="ghost"
                className="w-8 h-8 text-muted-foreground hover:text-snow"
                onClick={() => openEdit(ev)}
                data-ocid={`admin.events.item.${i + 1}.edit_button`}
              >
                <Pencil className="w-3.5 h-3.5" />
              </Button>
              <Button
                size="icon"
                variant="ghost"
                className="w-8 h-8 text-muted-foreground hover:text-destructive"
                onClick={() => setDeleteId(ev.id)}
                data-ocid={`admin.events.item.${i + 1}.delete_button`}
              >
                <Trash2 className="w-3.5 h-3.5" />
              </Button>
            </div>
          </div>
        ))}
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent
          className="bg-card border-border/50 text-snow"
          data-ocid="admin.events.dialog"
        >
          <DialogHeader>
            <DialogTitle className="font-display">
              {isEditing ? t("admin.edit") : t("admin.add")} —{" "}
              {t("admin.events")}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div>
              <Label className="text-ice/80 text-sm">
                {t("admin.event.title")}
              </Label>
              <Input
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="bg-background border-border/50 text-snow mt-1"
                data-ocid="admin.events.title.input"
              />
            </div>
            <div>
              <Label className="text-ice/80 text-sm">
                {t("admin.event.description")}
              </Label>
              <Textarea
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
                className="bg-background border-border/50 text-snow mt-1 min-h-20"
                data-ocid="admin.events.description.textarea"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-ice/80 text-sm">
                  {t("admin.event.date")}
                </Label>
                <Input
                  type="date"
                  value={form.date}
                  onChange={(e) => setForm({ ...form, date: e.target.value })}
                  className="bg-background border-border/50 text-snow mt-1"
                  data-ocid="admin.events.date.input"
                />
              </div>
              <div>
                <Label className="text-ice/80 text-sm">
                  {t("admin.event.time")}
                </Label>
                <Input
                  type="time"
                  value={form.time}
                  onChange={(e) => setForm({ ...form, time: e.target.value })}
                  className="bg-background border-border/50 text-snow mt-1"
                  data-ocid="admin.events.time.input"
                />
              </div>
            </div>
            <div>
              <Label className="text-ice/80 text-sm">
                {t("admin.event.audience")}
              </Label>
              <Input
                value={form.targetAudience}
                onChange={(e) =>
                  setForm({ ...form, targetAudience: e.target.value })
                }
                className="bg-background border-border/50 text-snow mt-1"
                data-ocid="admin.events.audience.input"
              />
            </div>
            <div className="flex items-center gap-3">
              <Switch
                checked={form.isFree}
                onCheckedChange={(v) => setForm({ ...form, isFree: v })}
                data-ocid="admin.events.free.switch"
              />
              <Label className="text-ice/80 text-sm">
                {t("admin.event.free")}
              </Label>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="ghost"
              onClick={() => setDialogOpen(false)}
              data-ocid="admin.events.dialog.cancel_button"
            >
              {t("admin.cancel")}
            </Button>
            <Button
              className="bg-primary text-primary-foreground"
              onClick={handleSave}
              disabled={addEvent.isPending || updateEvent.isPending}
              data-ocid="admin.events.dialog.save_button"
            >
              {addEvent.isPending || updateEvent.isPending ? (
                <Loader2 className="w-4 h-4 animate-spin mr-2" />
              ) : (
                <Check className="w-4 h-4 mr-2" />
              )}
              {t("admin.save")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent
          className="bg-card border-border/50"
          data-ocid="admin.events.delete.dialog"
        >
          <AlertDialogHeader>
            <AlertDialogTitle className="text-snow">
              {language === "fr"
                ? "Supprimer cet événement ?"
                : "Delete this event?"}
            </AlertDialogTitle>
            <AlertDialogDescription className="text-muted-foreground">
              {t("admin.confirm.delete")}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-ocid="admin.events.delete.cancel_button">
              {t("admin.cancel")}
            </AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground"
              onClick={handleDelete}
              data-ocid="admin.events.delete.confirm_button"
            >
              {t("admin.delete")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

// ===== NEWS TAB =====
function emptyNews(): NewsItem {
  return {
    id: BigInt(Date.now()),
    title: "",
    body: "",
    publishedAt: BigInt(Date.now()),
    isPublished: true,
  };
}

function NewsTab() {
  const { t, language } = useLanguage();
  const { data: news } = usePublishedNews();
  const addNews = useAddNewsItem();
  const updateNews = useUpdateNewsItem();
  const deleteNews = useDeleteNewsItem();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<bigint | null>(null);
  const [form, setForm] = useState<NewsItem>(emptyNews());
  const [isEditing, setIsEditing] = useState(false);

  const allNews = news ?? SEED_NEWS;

  const openEdit = (item: NewsItem) => {
    setForm(item);
    setIsEditing(true);
    setDialogOpen(true);
  };

  const handleSave = async () => {
    try {
      if (isEditing) {
        await updateNews.mutateAsync(form);
        toast.success(
          language === "fr" ? "Actualité mise à jour" : "News updated",
        );
      } else {
        await addNews.mutateAsync(form);
        toast.success(language === "fr" ? "Actualité ajoutée" : "News added");
      }
      setDialogOpen(false);
    } catch {
      toast.error(language === "fr" ? "Erreur" : "Error");
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await deleteNews.mutateAsync(deleteId);
      toast.success(language === "fr" ? "Actualité supprimée" : "News deleted");
      setDeleteId(null);
    } catch {
      toast.error(language === "fr" ? "Erreur" : "Error");
    }
  };

  return (
    <div data-ocid="admin.news.panel">
      <div className="flex justify-between items-center mb-4">
        <p className="text-muted-foreground text-sm">
          {allNews.length} {t("admin.news").toLowerCase()}
        </p>
        <Button
          size="sm"
          className="bg-primary text-primary-foreground"
          onClick={() => {
            setForm(emptyNews());
            setIsEditing(false);
            setDialogOpen(true);
          }}
          data-ocid="admin.news.primary_button"
        >
          <Plus className="w-4 h-4 mr-1" /> {t("admin.add")}
        </Button>
      </div>

      <div className="space-y-2" data-ocid="admin.news.list">
        {allNews.map((item, i) => (
          <div
            key={item.id.toString()}
            className="glass-card rounded-xl p-4 flex items-center gap-3"
            data-ocid={`admin.news.item.${i + 1}`}
          >
            <div className="flex-1 min-w-0">
              <p className="font-medium text-snow truncate">{item.title}</p>
              <div className="flex items-center gap-2 text-xs text-muted-foreground mt-0.5">
                {item.isPublished ? (
                  <Badge className="bg-green-500/20 text-green-300 border-green-400/30 text-xs">
                    {language === "fr" ? "Publié" : "Published"}
                  </Badge>
                ) : (
                  <Badge variant="secondary" className="text-xs">
                    {language === "fr" ? "Brouillon" : "Draft"}
                  </Badge>
                )}
              </div>
            </div>
            <div className="flex gap-1 shrink-0">
              <Button
                size="icon"
                variant="ghost"
                className="w-8 h-8 text-muted-foreground hover:text-snow"
                onClick={() => openEdit(item)}
                data-ocid={`admin.news.item.${i + 1}.edit_button`}
              >
                <Pencil className="w-3.5 h-3.5" />
              </Button>
              <Button
                size="icon"
                variant="ghost"
                className="w-8 h-8 text-muted-foreground hover:text-destructive"
                onClick={() => setDeleteId(item.id)}
                data-ocid={`admin.news.item.${i + 1}.delete_button`}
              >
                <Trash2 className="w-3.5 h-3.5" />
              </Button>
            </div>
          </div>
        ))}
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent
          className="bg-card border-border/50 text-snow"
          data-ocid="admin.news.dialog"
        >
          <DialogHeader>
            <DialogTitle className="font-display">
              {isEditing ? t("admin.edit") : t("admin.add")} — {t("admin.news")}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div>
              <Label className="text-ice/80 text-sm">
                {t("admin.news.title")}
              </Label>
              <Input
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="bg-background border-border/50 text-snow mt-1"
                data-ocid="admin.news.title.input"
              />
            </div>
            <div>
              <Label className="text-ice/80 text-sm">
                {t("admin.news.body")}
              </Label>
              <Textarea
                value={form.body}
                onChange={(e) => setForm({ ...form, body: e.target.value })}
                className="bg-background border-border/50 text-snow mt-1 min-h-28"
                data-ocid="admin.news.body.textarea"
              />
            </div>
            <div className="flex items-center gap-3">
              <Switch
                checked={form.isPublished}
                onCheckedChange={(v) => setForm({ ...form, isPublished: v })}
                data-ocid="admin.news.published.switch"
              />
              <Label className="text-ice/80 text-sm">
                {t("admin.news.published")}
              </Label>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="ghost"
              onClick={() => setDialogOpen(false)}
              data-ocid="admin.news.dialog.cancel_button"
            >
              {t("admin.cancel")}
            </Button>
            <Button
              className="bg-primary text-primary-foreground"
              onClick={handleSave}
              disabled={addNews.isPending || updateNews.isPending}
              data-ocid="admin.news.dialog.save_button"
            >
              {addNews.isPending || updateNews.isPending ? (
                <Loader2 className="w-4 h-4 animate-spin mr-2" />
              ) : (
                <Check className="w-4 h-4 mr-2" />
              )}
              {t("admin.save")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent
          className="bg-card border-border/50"
          data-ocid="admin.news.delete.dialog"
        >
          <AlertDialogHeader>
            <AlertDialogTitle className="text-snow">
              {language === "fr"
                ? "Supprimer cette actualité ?"
                : "Delete this news?"}
            </AlertDialogTitle>
            <AlertDialogDescription className="text-muted-foreground">
              {t("admin.confirm.delete")}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-ocid="admin.news.delete.cancel_button">
              {t("admin.cancel")}
            </AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground"
              onClick={handleDelete}
              data-ocid="admin.news.delete.confirm_button"
            >
              {t("admin.delete")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

// ===== RAPPORT TAB =====
function RapportTab() {
  const { language } = useLanguage();
  const { from: weekFrom, to: weekTo } = getWeekRange();
  const [reportFrom, setReportFrom] = useState(weekFrom);
  const [reportTo, setReportTo] = useState(weekTo);

  const { data: reportStats, isLoading } = useAllScreeningsStats(
    reportFrom,
    reportTo,
  );
  const { data: films } = useActiveFilms();

  const allFilms = films ?? SEED_FILMS;
  const getFilmTitle = (filmId: bigint) =>
    allFilms.find((f) => f.id === filmId)?.title ?? `Film #${filmId}`;

  const screenings = reportStats ?? [];
  const totalSold = screenings.reduce((sum, s) => sum + Number(s.sold), 0);
  const totalRevenue = screenings.reduce(
    (sum, s) => sum + Number(s.revenueCents),
    0,
  );

  const formatDateRange = () => {
    const from = new Date(`${reportFrom}T00:00:00`);
    const to = new Date(`${reportTo}T00:00:00`);
    const opts: Intl.DateTimeFormatOptions = {
      day: "numeric",
      month: "long",
      year: "numeric",
    };
    const locale = language === "fr" ? "fr-FR" : "en-GB";
    return `${from.toLocaleDateString(locale, opts)} — ${to.toLocaleDateString(locale, opts)}`;
  };

  return (
    <div data-ocid="admin.rapport.panel">
      {/* Header */}
      <div className="flex items-start justify-between mb-6 flex-wrap gap-4">
        <div>
          <h2 className="font-display text-xl font-bold text-snow flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-gold" />
            {language === "fr" ? "Rapport de programmation" : "Program report"}
          </h2>
          <p className="text-muted-foreground text-sm capitalize">
            {formatDateRange()}
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          className="border-border/50 text-ice hover:border-gold/50 hover:text-gold no-print"
          onClick={() => window.print()}
          data-ocid="admin.rapport.print.button"
        >
          <Printer className="w-4 h-4 mr-2" />
          {language === "fr" ? "Imprimer" : "Print"}
        </Button>
      </div>

      {/* Date range inputs */}
      <div className="flex flex-wrap items-center gap-3 mb-6 glass-card rounded-xl p-3 no-print">
        <div className="flex items-center gap-2">
          <Label className="text-ice/80 text-xs whitespace-nowrap">
            {language === "fr" ? "Du" : "From"}
          </Label>
          <Input
            type="date"
            value={reportFrom}
            onChange={(e) => setReportFrom(e.target.value)}
            className="bg-background border-border/50 text-snow text-sm h-8 w-auto"
            data-ocid="admin.rapport.from.input"
          />
        </div>
        <div className="flex items-center gap-2">
          <Label className="text-ice/80 text-xs whitespace-nowrap">
            {language === "fr" ? "Au" : "To"}
          </Label>
          <Input
            type="date"
            value={reportTo}
            onChange={(e) => setReportTo(e.target.value)}
            className="bg-background border-border/50 text-snow text-sm h-8 w-auto"
            data-ocid="admin.rapport.to.input"
          />
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-2" data-ocid="admin.rapport.loading_state">
          {[1, 2].map((i) => (
            <div
              key={i}
              className="glass-card rounded-xl p-4 h-16 animate-pulse bg-muted/20"
            />
          ))}
        </div>
      ) : screenings.length === 0 ? (
        <div
          className="text-center py-12 glass-card rounded-2xl"
          data-ocid="admin.rapport.empty_state"
        >
          <CalendarDays className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
          <p className="text-muted-foreground">
            {language === "fr"
              ? "Aucune séance sur cette période"
              : "No screenings for this period"}
          </p>
        </div>
      ) : (
        <>
          <div className="space-y-2 mb-6" data-ocid="admin.rapport.list">
            {screenings.map((s, i) => (
              <div
                key={s.screeningId.toString()}
                className="glass-card rounded-xl p-4 flex items-center gap-4 flex-wrap sm:flex-nowrap"
                data-ocid={`admin.rapport.item.${i + 1}`}
              >
                <div className="text-center w-14 shrink-0">
                  <p className="text-gold font-bold">{s.time}</p>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-snow truncate">
                    {getFilmTitle(s.filmId)}
                  </p>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <div className="text-right">
                    <p className="text-snow font-semibold text-sm">
                      {Number(s.sold)}/{CAPACITY}
                    </p>
                    <p className="text-gold text-xs font-medium">
                      {formatRevenue(s.revenueCents)}
                    </p>
                  </div>
                  {getStatusBadge(s.sold, language)}
                </div>
              </div>
            ))}
          </div>

          {/* Totals */}
          <div
            className="glass-card rounded-2xl p-5 bg-gold/5 border border-gold/20"
            data-ocid="admin.rapport.totals.card"
          >
            <p className="text-muted-foreground text-xs uppercase tracking-wider mb-3">
              {language === "fr" ? "Totaux de la journée" : "Daily totals"}
            </p>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-muted-foreground text-xs">
                  {language === "fr" ? "Billets vendus" : "Tickets sold"}
                </p>
                <p className="text-2xl font-bold text-green-400">{totalSold}</p>
              </div>
              <div>
                <p className="text-muted-foreground text-xs">
                  {language === "fr" ? "Recettes" : "Revenue"}
                </p>
                <p className="text-2xl font-bold text-gold">
                  {formatRevenue(BigInt(totalRevenue))}
                </p>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

// ===== HELPERS FOR RESERVATIONS =====
function seatToLabel(seatNum: bigint): string {
  const n = Number(seatNum);
  const rowIdx = Math.floor((n - 1) / SEATS_PER_ROW);
  const seatIdx = ((n - 1) % SEATS_PER_ROW) + 1;
  return `${String.fromCharCode(65 + rowIdx)}${seatIdx}`;
}

function getReservationStatusBadge(status: string, language: string) {
  switch (status) {
    case "checked-in":
      return (
        <Badge className="bg-blue-500/20 text-blue-300 border-blue-400/30 text-xs shrink-0">
          {language === "fr" ? "Check-in" : "Checked in"}
        </Badge>
      );
    case "confirmed":
      return (
        <Badge className="bg-green-500/20 text-green-300 border-green-500/30 text-xs shrink-0">
          {language === "fr" ? "Confirmé" : "Confirmed"}
        </Badge>
      );
    default:
      return (
        <Badge variant="secondary" className="text-xs shrink-0">
          {language === "fr" ? "En attente" : "Pending"}
        </Badge>
      );
  }
}

// ===== RESERVATIONS TAB =====
function ReservationsTab() {
  const { language } = useLanguage();
  const today = new Date().toISOString().split("T")[0];
  const defaultTo = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
    .toISOString()
    .split("T")[0];

  const [from, setFrom] = useState(today);
  const [to, setTo] = useState(defaultTo);

  const { data: reservations, isLoading } = useGetReservations(from, to);
  const { data: films } = useActiveFilms();

  const allFilms = films ?? SEED_FILMS;
  const getFilmTitle = (filmId: bigint) =>
    allFilms.find((f) => f.id === filmId)?.title ?? `Film #${filmId}`;

  // Group reservations by screeningId
  const grouped = (reservations ?? []).reduce(
    (acc, r) => {
      const key = r.screeningId.toString();
      if (!acc[key]) acc[key] = [];
      acc[key].push(r);
      return acc;
    },
    {} as Record<string, ReservationInfo[]>,
  );

  const groups = Object.values(grouped).sort((a, b) => {
    const da = `${a[0].screeningDate}${a[0].screeningTime}`;
    const db = `${b[0].screeningDate}${b[0].screeningTime}`;
    return da.localeCompare(db);
  });

  return (
    <div data-ocid="admin.reservations.panel">
      {/* Date range */}
      <div className="flex flex-wrap items-center gap-3 mb-6 glass-card rounded-xl p-3">
        <Users className="w-4 h-4 text-gold shrink-0" />
        <div className="flex items-center gap-2">
          <Label className="text-ice/80 text-xs whitespace-nowrap">
            {language === "fr" ? "Du" : "From"}
          </Label>
          <Input
            type="date"
            value={from}
            onChange={(e) => setFrom(e.target.value)}
            className="bg-background border-border/50 text-snow text-sm h-8 w-auto"
            data-ocid="admin.reservations.from.input"
          />
        </div>
        <div className="flex items-center gap-2">
          <Label className="text-ice/80 text-xs whitespace-nowrap">
            {language === "fr" ? "Au" : "To"}
          </Label>
          <Input
            type="date"
            value={to}
            onChange={(e) => setTo(e.target.value)}
            className="bg-background border-border/50 text-snow text-sm h-8 w-auto"
            data-ocid="admin.reservations.to.input"
          />
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-3" data-ocid="admin.reservations.loading_state">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="glass-card rounded-xl p-4 h-20 animate-pulse bg-muted/20"
            />
          ))}
        </div>
      ) : groups.length === 0 ? (
        <div
          className="text-center py-12 glass-card rounded-2xl"
          data-ocid="admin.reservations.empty_state"
        >
          <Users className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
          <p className="text-muted-foreground">
            {language === "fr"
              ? "Aucune réservation sur cette période"
              : "No reservations for this period"}
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {groups.map((group) => {
            const first = group[0];
            const filmTitle = getFilmTitle(first.filmId);
            const groupRevenue = group.reduce(
              (sum, r) => sum + Number(r.totalCents),
              0,
            );

            return (
              <div
                key={first.screeningId.toString()}
                className="glass-card rounded-2xl overflow-hidden"
              >
                {/* Group header */}
                <div className="px-4 py-3 bg-primary/10 border-b border-border/30 flex items-center justify-between flex-wrap gap-2">
                  <div>
                    <p className="font-semibold text-snow text-sm">
                      {filmTitle}
                    </p>
                    <p className="text-muted-foreground text-xs">
                      {first.screeningDate} ·{" "}
                      <span className="text-gold font-bold">
                        {first.screeningTime}
                      </span>
                    </p>
                  </div>
                  <div className="text-right text-xs text-muted-foreground">
                    <p>
                      {group.length}{" "}
                      {language === "fr" ? "réservation(s)" : "reservation(s)"}
                    </p>
                    <p className="text-gold font-bold">
                      {formatRevenue(BigInt(groupRevenue))}
                    </p>
                  </div>
                </div>

                {/* Reservation rows */}
                <div className="divide-y divide-border/20">
                  {group.map((r, i) => (
                    <div
                      key={r.bookingId.toString()}
                      className="px-4 py-3 flex items-center gap-3 flex-wrap"
                      data-ocid={`admin.reservations.item.${i + 1}`}
                    >
                      <div className="flex-1 min-w-0">
                        <p className="text-snow text-sm font-medium truncate">
                          {r.customerName}
                        </p>
                        <p className="text-muted-foreground text-xs truncate">
                          {r.customerEmail}
                        </p>
                      </div>
                      <div className="text-xs text-muted-foreground shrink-0">
                        {r.seats.map((s) => seatToLabel(s)).join(", ")}
                      </div>
                      <div className="text-xs text-gold font-bold shrink-0">
                        {formatRevenue(r.totalCents)}
                      </div>
                      {getReservationStatusBadge(r.status, language)}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ===== CHECK-IN TAB =====
interface CheckInResult {
  qrData: string;
  bookingId: string;
  success: boolean;
  message: string;
}

function CheckInTab() {
  const { language } = useLanguage();
  const checkIn = useCheckInBooking();

  const [lastResult, setLastResult] = useState<CheckInResult | null>(null);
  const [processing, setProcessing] = useState(false);

  const {
    qrResults,
    isScanning,
    isLoading: cameraLoading,
    error: cameraError,
    startScanning,
    stopScanning,
    clearResults,
    videoRef,
    canvasRef,
  } = useQRScanner({ facingMode: "environment" });

  // Watch qrResults for new QR codes matching DANAY-bookingId-screeningId
  useEffect(() => {
    if (qrResults.length === 0 || processing) return;

    const latest = qrResults[0];
    const match = latest.data.match(/^DANAY-(\d+)-(\d+)$/);
    if (!match) return;

    const bookingId = match[1];
    setProcessing(true);

    checkIn
      .mutateAsync(BigInt(bookingId))
      .then((success) => {
        setLastResult({
          qrData: latest.data,
          bookingId,
          success,
          message: success
            ? language === "fr"
              ? `Billet #${bookingId} validé avec succès`
              : `Ticket #${bookingId} checked in successfully`
            : language === "fr"
              ? `Billet #${bookingId} — déjà validé ou introuvable`
              : `Ticket #${bookingId} — already checked in or not found`,
        });
      })
      .catch(() => {
        setLastResult({
          qrData: latest.data,
          bookingId,
          success: false,
          message:
            language === "fr"
              ? `Erreur lors de la validation du billet #${bookingId}`
              : `Error validating ticket #${bookingId}`,
        });
      })
      .finally(() => {
        clearResults();
        setProcessing(false);
      });
  }, [qrResults, processing, checkIn, clearResults, language]);

  const handleStart = async () => {
    setLastResult(null);
    await startScanning();
  };

  const handleStop = async () => {
    await stopScanning();
  };

  return (
    <div data-ocid="admin.checkin.panel" className="max-w-lg">
      <div className="mb-4 flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center">
          <Camera className="w-5 h-5 text-gold" />
        </div>
        <div>
          <h2 className="font-display text-lg font-semibold text-snow">
            {language === "fr" ? "Scanner un billet" : "Scan a ticket"}
          </h2>
          <p className="text-muted-foreground text-xs">
            {language === "fr"
              ? "Pointez la caméra vers le QR code du billet"
              : "Point the camera at the ticket QR code"}
          </p>
        </div>
      </div>

      {/* Camera preview */}
      <div className="glass-card rounded-2xl overflow-hidden mb-4 relative">
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className={`w-full aspect-video object-cover bg-black ${!isScanning ? "opacity-30" : ""}`}
        />
        <canvas ref={canvasRef} className="hidden" />

        {/* Overlay when not scanning */}
        {!isScanning && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center">
              <CameraOff className="w-12 h-12 text-muted-foreground mx-auto mb-2" />
              <p className="text-muted-foreground text-sm">
                {language === "fr" ? "Caméra arrêtée" : "Camera stopped"}
              </p>
            </div>
          </div>
        )}

        {/* Scanning indicator */}
        {isScanning && (
          <div className="absolute top-3 right-3">
            <div className="flex items-center gap-1.5 bg-black/60 rounded-full px-2.5 py-1">
              <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
              <span className="text-white text-xs">
                {language === "fr" ? "Scan actif" : "Scanning"}
              </span>
            </div>
          </div>
        )}

        {/* Processing overlay */}
        {processing && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
            <Loader2 className="w-8 h-8 text-gold animate-spin" />
          </div>
        )}
      </div>

      {/* Camera error */}
      {cameraError && (
        <div
          className="flex items-center gap-2 bg-destructive/10 border border-destructive/30 rounded-xl px-4 py-3 mb-4 text-sm text-destructive"
          data-ocid="admin.checkin.error_state"
        >
          <AlertCircle className="w-4 h-4 shrink-0" />
          {language === "fr"
            ? "Accès à la caméra refusé ou non disponible"
            : "Camera access denied or unavailable"}
        </div>
      )}

      {/* Controls */}
      <div className="flex gap-3 mb-4">
        {!isScanning ? (
          <Button
            onClick={handleStart}
            disabled={cameraLoading}
            className="flex-1 bg-primary text-primary-foreground hover:bg-primary/90 shadow-gold-glow"
            data-ocid="admin.checkin.start.button"
          >
            {cameraLoading ? (
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            ) : (
              <Camera className="w-4 h-4 mr-2" />
            )}
            {language === "fr" ? "Démarrer le scan" : "Start scanning"}
          </Button>
        ) : (
          <Button
            onClick={handleStop}
            variant="outline"
            className="flex-1 border-border/50 text-ice hover:border-destructive/50 hover:text-destructive"
            data-ocid="admin.checkin.stop.button"
          >
            <CameraOff className="w-4 h-4 mr-2" />
            {language === "fr" ? "Arrêter le scan" : "Stop scanning"}
          </Button>
        )}
      </div>

      {/* Last result */}
      {lastResult && (
        <motion.div
          key={lastResult.qrData}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className={`glass-card rounded-2xl p-4 border ${
            lastResult.success
              ? "border-green-500/40 bg-green-500/5"
              : "border-destructive/40 bg-destructive/5"
          }`}
          data-ocid="admin.checkin.result.card"
        >
          <div className="flex items-start gap-3">
            {lastResult.success ? (
              <CheckCircle
                className="w-5 h-5 text-green-400 shrink-0 mt-0.5"
                data-ocid="admin.checkin.success_state"
              />
            ) : (
              <XCircle
                className="w-5 h-5 text-destructive shrink-0 mt-0.5"
                data-ocid="admin.checkin.error_state"
              />
            )}
            <div>
              <p
                className={`font-medium text-sm ${lastResult.success ? "text-green-300" : "text-destructive"}`}
              >
                {lastResult.message}
              </p>
              <p className="text-muted-foreground text-xs mt-0.5 font-mono">
                {lastResult.qrData}
              </p>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}

// ===== CLAIM ADMIN SCREEN =====
function ClaimAdminScreen() {
  const { language } = useLanguage();
  const { clear } = useInternetIdentity();
  const claimAdmin = useClaimAdminIfNone();
  const [alreadyAssigned, setAlreadyAssigned] = useState(false);

  const handleClaim = async () => {
    try {
      const success = await claimAdmin.mutateAsync();
      if (success) {
        toast.success(
          language === "fr"
            ? "Accès administrateur activé"
            : "Admin access granted",
        );
      } else {
        setAlreadyAssigned(true);
      }
    } catch {
      toast.error(
        language === "fr" ? "Erreur lors de la demande" : "Request error",
      );
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 hero-bg">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="glass-card rounded-2xl p-8 max-w-sm w-full"
        data-ocid="admin.claim.panel"
      >
        <div className="w-14 h-14 bg-primary/20 rounded-2xl flex items-center justify-center mb-4">
          <Mountain className="w-7 h-7 text-gold" />
        </div>
        <h2 className="font-display text-2xl font-bold text-snow mb-1">
          {language === "fr" ? "Accès administrateur" : "Admin access"}
        </h2>
        <p className="text-muted-foreground text-sm mb-6">
          {language === "fr"
            ? "Vous êtes le premier à vous connecter. Cliquez pour réclamer l'accès administrateur."
            : "You are the first to log in. Click to claim admin access."}
        </p>

        {alreadyAssigned && (
          <p
            className="text-destructive text-sm mb-4 bg-destructive/10 rounded-lg p-3"
            data-ocid="admin.claim.error_state"
          >
            {language === "fr"
              ? "Un administrateur a déjà été assigné. Contactez l'administrateur actuel."
              : "An admin has already been assigned. Contact the current admin."}
          </p>
        )}

        <Button
          className="w-full bg-primary text-primary-foreground hover:bg-primary/90 shadow-gold-glow font-semibold"
          disabled={claimAdmin.isPending || alreadyAssigned}
          onClick={handleClaim}
          data-ocid="admin.claim.primary_button"
        >
          {claimAdmin.isPending ? (
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
          ) : (
            <KeyRound className="w-4 h-4 mr-2" />
          )}
          {language === "fr" ? "Réclamer l'accès admin" : "Claim admin access"}
        </Button>

        <button
          type="button"
          onClick={clear}
          className="mt-4 text-xs text-muted-foreground hover:text-snow transition-colors w-full text-center"
          data-ocid="admin.claim.logout.button"
        >
          {language === "fr" ? "Se déconnecter" : "Log out"}
        </button>
      </motion.div>
    </div>
  );
}

// ===== SETTINGS TAB =====
function SettingsTab() {
  const { language } = useLanguage();
  const { clear } = useInternetIdentity();
  const transferAdmin = useTransferAdmin();
  const queryClient = useQueryClient();
  const [principalInput, setPrincipalInput] = useState("");
  const [confirmOpen, setConfirmOpen] = useState(false);

  const handleTransfer = async () => {
    try {
      await transferAdmin.mutateAsync(principalInput.trim());
      toast.success(
        language === "fr"
          ? "Accès transféré avec succès"
          : "Admin access transferred",
      );
      setConfirmOpen(false);
      queryClient.invalidateQueries({ queryKey: ["isAdmin"] });
      clear();
    } catch {
      toast.error(
        language === "fr"
          ? "Erreur lors du transfert. Vérifiez le principal."
          : "Transfer error. Check the principal.",
      );
      setConfirmOpen(false);
    }
  };

  return (
    <div data-ocid="admin.settings.panel" className="max-w-lg">
      <div className="glass-card rounded-2xl p-6 space-y-4">
        <div>
          <h3 className="font-display text-lg font-semibold text-snow mb-1">
            {language === "fr"
              ? "Transfert de l'accès administrateur"
              : "Transfer admin access"}
          </h3>
          <p className="text-muted-foreground text-sm">
            {language === "fr"
              ? "Cette action vous retire les droits administrateur et les transfère à un autre utilisateur."
              : "This action removes your admin rights and transfers them to another user."}
          </p>
        </div>

        <div className="bg-amber-500/10 border border-amber-400/30 rounded-lg p-3 flex gap-2">
          <Mountain className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <p className="text-amber-300 text-xs">
            {language === "fr"
              ? "Vous perdrez immédiatement l'accès administrateur après le transfert."
              : "You will immediately lose admin access after the transfer."}
          </p>
        </div>

        <div>
          <Label className="text-ice/80 text-sm mb-1.5 block">
            {language === "fr"
              ? "Principal du nouvel administrateur"
              : "New admin principal"}
          </Label>
          <Input
            value={principalInput}
            onChange={(e) => setPrincipalInput(e.target.value)}
            placeholder="aaaaa-bbbbb-ccccc-..."
            className="bg-background border-border/50 text-snow font-mono text-sm"
            data-ocid="admin.settings.transfer.input"
          />
        </div>

        <Button
          className="bg-destructive text-destructive-foreground hover:bg-destructive/90 w-full"
          disabled={!principalInput.trim() || transferAdmin.isPending}
          onClick={() => setConfirmOpen(true)}
          data-ocid="admin.settings.transfer.primary_button"
        >
          {transferAdmin.isPending ? (
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
          ) : null}
          {language === "fr" ? "Transférer" : "Transfer"}
        </Button>
      </div>

      <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialogContent
          className="bg-card border-border/50"
          data-ocid="admin.settings.transfer.dialog"
        >
          <AlertDialogHeader>
            <AlertDialogTitle className="text-snow">
              {language === "fr"
                ? "Confirmer le transfert"
                : "Confirm transfer"}
            </AlertDialogTitle>
            <AlertDialogDescription className="text-muted-foreground">
              {language === "fr"
                ? "Êtes-vous sûr ? Vous perdrez l'accès administrateur immédiatement."
                : "Are you sure? You will lose admin access immediately."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel
              className="border-border/50"
              data-ocid="admin.settings.transfer.cancel_button"
            >
              {language === "fr" ? "Annuler" : "Cancel"}
            </AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={handleTransfer}
              data-ocid="admin.settings.transfer.confirm_button"
            >
              {language === "fr"
                ? "Confirmer le transfert"
                : "Confirm transfer"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

// ===== MAIN ADMIN PAGE =====
export function AdminPage() {
  const { t, language } = useLanguage();
  const { identity } = useInternetIdentity();
  const { data: isAdmin, isLoading } = useIsAdmin();

  if (!identity) {
    return <AdminLogin />;
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-gold" />
      </div>
    );
  }

  if (!isAdmin) {
    return <ClaimAdminScreen />;
  }

  return (
    <main className="container mx-auto px-4 pt-24 pb-16" data-ocid="admin.page">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6"
      >
        <h1 className="font-display text-4xl font-bold text-snow">
          {t("admin.title")}
        </h1>
        <p className="text-muted-foreground text-sm mt-1">
          {language === "fr"
            ? "Panneau de gestion du cinéma"
            : "Cinema management panel"}
        </p>
      </motion.div>

      {/* Stats overview — always visible at the top */}
      <StatsOverview />

      <Tabs defaultValue="films" data-ocid="admin.tabs.panel">
        <TabsList className="bg-card border border-border/30 mb-6 flex flex-wrap h-auto gap-1 p-1">
          <TabsTrigger
            value="films"
            data-ocid="admin.films.tab"
            className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
          >
            {t("admin.films")}
          </TabsTrigger>
          <TabsTrigger
            value="screenings"
            data-ocid="admin.screenings.tab"
            className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
          >
            {t("admin.screenings")}
          </TabsTrigger>
          <TabsTrigger
            value="events"
            data-ocid="admin.events.tab"
            className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
          >
            {t("admin.events")}
          </TabsTrigger>
          <TabsTrigger
            value="news"
            data-ocid="admin.news.tab"
            className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
          >
            {t("admin.news")}
          </TabsTrigger>
          <TabsTrigger
            value="reservations"
            data-ocid="admin.reservations.tab"
            className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
          >
            <Users className="w-3.5 h-3.5 mr-1.5" />
            {language === "fr" ? "Réservations" : "Reservations"}
          </TabsTrigger>
          <TabsTrigger
            value="checkin"
            data-ocid="admin.checkin.tab"
            className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
          >
            <Camera className="w-3.5 h-3.5 mr-1.5" />
            Check-in
          </TabsTrigger>
          <TabsTrigger
            value="rapport"
            data-ocid="admin.rapport.tab"
            className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
          >
            <BarChart3 className="w-3.5 h-3.5 mr-1.5" />
            {language === "fr" ? "Rapport" : "Report"}
          </TabsTrigger>
          <TabsTrigger
            value="settings"
            data-ocid="admin.settings.tab"
            className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
          >
            {language === "fr" ? "Paramètres" : "Settings"}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="films">
          <FilmsTab />
        </TabsContent>
        <TabsContent value="screenings">
          <ScreeningsTab />
        </TabsContent>
        <TabsContent value="events">
          <EventsTab />
        </TabsContent>
        <TabsContent value="news">
          <NewsTab />
        </TabsContent>
        <TabsContent value="reservations">
          <ReservationsTab />
        </TabsContent>
        <TabsContent value="checkin">
          <CheckInTab />
        </TabsContent>
        <TabsContent value="rapport">
          <RapportTab />
        </TabsContent>
        <TabsContent value="settings">
          <SettingsTab />
        </TabsContent>
      </Tabs>
    </main>
  );
}
