import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useLanguage } from "@/contexts/LanguageContext";
import { SEED_FILMS, SEED_SCREENINGS } from "@/data/seedData";
import {
  useActiveFilms,
  useBookedSeats,
  useCreateBooking,
  useIsStripeConfigured,
} from "@/hooks/useQueries";
import { QRCodeCanvas } from "@/qr-code/QRCode";
import { Link, useParams } from "@tanstack/react-router";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  Loader2,
  Printer,
  Ticket,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useState } from "react";
import { toast } from "sonner";

const ROWS = 8;
const SEATS_PER_ROW = 10;
const _TOTAL_SEATS = ROWS * SEATS_PER_ROW;

const TICKET_PRICES = {
  adult: { price: 990, labelFr: "Adulte", labelEn: "Adult" },
  child: {
    price: 600,
    labelFr: "Enfant (-14 ans)",
    labelEn: "Child (under 14)",
  },
  pass: { price: 7500, labelFr: "Carte 10 places", labelEn: "10-visit pass" },
} as const;

type TicketType = keyof typeof TICKET_PRICES;

interface TicketSelection {
  type: TicketType;
  qty: number;
}

function SeatPicker({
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
    <div data-ocid="booking.seat.panel">
      {/* Screen indicator */}
      <div className="mb-6 text-center">
        <div className="inline-block px-16 py-2 rounded-b-3xl bg-gradient-to-b from-gold/40 to-gold/10 border-b-2 border-x-2 border-gold/30 text-xs text-gold font-medium tracking-widest uppercase">
          {t("booking.screen")}
        </div>
      </div>

      {/* Seat grid */}
      <div className="space-y-2 mb-6">
        {Array.from({ length: ROWS }, (_, rowIdx) => {
          const rowLetter = String.fromCharCode(65 + rowIdx);
          return (
            <div key={rowLetter} className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground w-6 text-right shrink-0">
                {rowLetter}
              </span>
              <div className="flex gap-1.5 flex-wrap justify-center flex-1">
                {Array.from({ length: SEATS_PER_ROW }, (_, seatIdx) => {
                  const seatNum = rowIdx * SEATS_PER_ROW + seatIdx + 1;
                  const isBooked = bookedSeats.has(seatNum);
                  const isSelected = selectedSeats.has(seatNum);

                  // Aisle after seat 5
                  const showAisle = seatIdx === 4;

                  return (
                    <div
                      key={`${rowLetter}${seatNum}`}
                      className={`flex gap-1.5 ${showAisle ? "mr-3" : ""}`}
                    >
                      <button
                        type="button"
                        onClick={() => !isBooked && onToggle(seatNum)}
                        disabled={isBooked}
                        data-ocid="booking.seat.toggle"
                        aria-label={`${t("booking.row")} ${String.fromCharCode(65 + rowIdx)} ${seatIdx + 1} - ${isBooked ? t("booking.seat.occupied") : isSelected ? t("booking.seat.selected") : t("booking.seat.available")}`}
                        className={`
                        w-7 h-7 rounded-t-lg text-[10px] font-medium transition-all
                        ${
                          isBooked
                            ? "bg-destructive/40 border border-destructive/60 cursor-not-allowed opacity-60"
                            : isSelected
                              ? "bg-blue-500 border border-blue-400 shadow-[0_0_8px_rgba(59,130,246,0.5)] scale-105"
                              : "bg-green-600/40 border border-green-500/60 hover:bg-green-500/60 hover:scale-105 cursor-pointer"
                        }
                      `}
                      />
                    </div>
                  );
                })}
              </div>
              <span className="text-xs text-muted-foreground w-6 shrink-0">
                {String.fromCharCode(65 + rowIdx)}
              </span>
            </div>
          );
        })}
      </div>

      {/* Legend */}
      <div className="flex items-center justify-center gap-6 text-xs text-muted-foreground">
        <div className="flex items-center gap-1.5">
          <div className="w-5 h-5 rounded-t-lg bg-green-600/40 border border-green-500/60" />
          {t("booking.seat.available")}
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-5 h-5 rounded-t-lg bg-destructive/40 border border-destructive/60" />
          {t("booking.seat.occupied")}
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-5 h-5 rounded-t-lg bg-blue-500 border border-blue-400" />
          {t("booking.seat.selected")}
        </div>
      </div>
    </div>
  );
}

export function BookingPage() {
  const { screeningId } = useParams({ from: "/booking/$screeningId" });
  const { t, language } = useLanguage();

  const screeningIdBigInt = BigInt(screeningId);

  const { data: bookedSeatsList } = useBookedSeats(screeningIdBigInt);
  const { data: films } = useActiveFilms();
  const { data: stripeConfigured } = useIsStripeConfigured();
  const createBookingMutation = useCreateBooking();

  const [step, setStep] = useState(1);
  const [selectedSeats, setSelectedSeats] = useState<Set<number>>(new Set());
  const [tickets, setTickets] = useState<TicketSelection[]>([
    { type: "adult", qty: 1 },
    { type: "child", qty: 0 },
    { type: "pass", qty: 0 },
  ]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [bookingId, setBookingId] = useState<bigint | null>(null);

  const bookedSeatsSet = new Set((bookedSeatsList ?? []).map((s) => Number(s)));

  // Find screening from seed data
  const screening = SEED_SCREENINGS.find(
    (s) => s.id.toString() === screeningId,
  );
  const film =
    screening &&
    ((films ?? SEED_FILMS).find((f) => f.id === screening.filmId) ??
      SEED_FILMS.find((f) => f.id === screening.filmId));

  const toggleSeat = useCallback(
    (seat: number) => {
      setSelectedSeats((prev) => {
        const next = new Set(prev);
        if (next.has(seat)) {
          next.delete(seat);
        } else {
          // Limit to total tickets count (chosen in step 1)
          const total = tickets.reduce((sum, t) => sum + t.qty, 0);
          if (next.size < total) {
            next.add(seat);
          }
        }
        return next;
      });
    },
    [tickets],
  );

  const totalCents = tickets.reduce(
    (sum, t) => sum + TICKET_PRICES[t.type].price * t.qty,
    0,
  );

  const totalTickets = tickets.reduce((sum, t) => sum + t.qty, 0);

  const handleBook = async () => {
    if (!name || !email) {
      toast.error(
        language === "fr"
          ? "Veuillez remplir tous les champs"
          : "Please fill in all fields",
      );
      return;
    }
    try {
      const id = await createBookingMutation.mutateAsync({
        screeningId: screeningIdBigInt,
        seats: Array.from(selectedSeats).map(BigInt),
        customerName: name,
        customerEmail: email,
        totalCents: BigInt(totalCents),
      });
      setBookingId(id);
      setStep(5); // success
    } catch {
      toast.error(
        language === "fr" ? "Erreur lors de la réservation" : "Booking error",
      );
    }
  };

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return "";
    const d = new Date(`${dateStr}T00:00:00`);
    return d.toLocaleDateString(language === "fr" ? "fr-FR" : "en-GB", {
      weekday: "long",
      day: "numeric",
      month: "long",
    });
  };

  const steps = [
    { num: 1, label: t("booking.step1") },
    { num: 2, label: t("booking.step2") },
    { num: 3, label: t("booking.step3") },
    { num: 4, label: t("booking.step4") },
  ];

  if (step === 5) {
    const qrValue = bookingId
      ? `DANAY-${bookingId.toString()}-${screeningIdBigInt.toString()}`
      : "";
    const sortedSeats = [...selectedSeats].sort((a, b) => a - b);
    const seatLabels = sortedSeats.map((n) => {
      const rowIdx = Math.floor((n - 1) / SEATS_PER_ROW);
      const seatIdx = ((n - 1) % SEATS_PER_ROW) + 1;
      return `${String.fromCharCode(65 + rowIdx)}${seatIdx}`;
    });

    return (
      <main
        className="container mx-auto px-4 pt-24 pb-16 max-w-xl"
        data-ocid="booking.success_state"
      >
        <style>{`
          @media print {
            .no-print { display: none !important; }
            .print-ticket {
              display: block !important;
              background: white !important;
              color: black !important;
              padding: 24px !important;
              border: 2px solid #1a1a2e !important;
              border-radius: 12px !important;
            }
            .print-ticket * { color: black !important; }
            body { background: white !important; }
          }
        `}</style>

        {/* Screen confirmation header - no-print */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center mb-6 no-print"
        >
          <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
            <Check className="w-8 h-8 text-green-400" />
          </div>
          <h1 className="font-display text-2xl font-bold text-snow mb-2">
            {t("booking.success.title")}
          </h1>
          <p className="text-muted-foreground mb-4">
            {t("booking.success.subtitle")}
          </p>
        </motion.div>

        {/* Printable Ticket */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass-card rounded-2xl overflow-hidden mb-6 print-ticket"
          data-ocid="booking.ticket.card"
        >
          {/* Ticket header */}
          <div className="bg-gradient-to-r from-primary/80 to-primary/60 px-6 py-4 flex items-center justify-between">
            <div>
              <p className="font-display text-lg font-bold text-primary-foreground leading-tight">
                Cinéma Le Danay
              </p>
              <p className="text-primary-foreground/70 text-xs">
                La Clusaz, Haute-Savoie
              </p>
            </div>
            <Ticket className="w-8 h-8 text-primary-foreground/60" />
          </div>

          {/* Ticket body */}
          <div className="p-6 flex gap-6">
            <div className="flex-1 space-y-3">
              {film && (
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-wider mb-0.5">
                    {language === "fr" ? "Film" : "Film"}
                  </p>
                  <p className="font-display text-xl font-bold text-snow leading-tight">
                    {film.title}
                  </p>
                </div>
              )}
              {screening && (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <p className="text-xs text-muted-foreground uppercase tracking-wider mb-0.5">
                      {language === "fr" ? "Date" : "Date"}
                    </p>
                    <p className="text-snow font-medium capitalize text-sm">
                      {formatDate(screening.date)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground uppercase tracking-wider mb-0.5">
                      {language === "fr" ? "Heure" : "Time"}
                    </p>
                    <p className="text-gold font-bold text-lg">
                      {screening.time}
                    </p>
                  </div>
                </div>
              )}
              <div>
                <p className="text-xs text-muted-foreground uppercase tracking-wider mb-0.5">
                  {language === "fr" ? "Places" : "Seats"}
                </p>
                <p className="text-snow font-medium text-sm">
                  {seatLabels.join(", ") || "—"}
                </p>
              </div>

              {/* Ticket breakdown */}
              <div className="border-t border-border/30 pt-3 space-y-1">
                {tickets
                  .filter((t) => t.qty > 0)
                  .map((t) => (
                    <div key={t.type} className="flex justify-between text-xs">
                      <span className="text-muted-foreground">
                        {t.qty}×{" "}
                        {language === "fr"
                          ? TICKET_PRICES[t.type].labelFr
                          : TICKET_PRICES[t.type].labelEn}
                      </span>
                      <span className="text-snow">
                        {((TICKET_PRICES[t.type].price * t.qty) / 100).toFixed(
                          2,
                        )}{" "}
                        €
                      </span>
                    </div>
                  ))}
                <div className="flex justify-between pt-1">
                  <span className="text-sm font-medium text-muted-foreground">
                    Total
                  </span>
                  <span className="text-gold font-bold">
                    {(totalCents / 100).toFixed(2).replace(".", ",")} €
                  </span>
                </div>
              </div>

              {bookingId && (
                <div className="bg-muted/30 rounded-lg px-3 py-2">
                  <p className="text-xs text-muted-foreground">
                    {language === "fr" ? "Réf." : "Ref."}{" "}
                    <span className="font-mono font-bold text-gold">
                      #{bookingId.toString()}
                    </span>
                  </p>
                </div>
              )}
            </div>

            {/* QR Code */}
            {qrValue && (
              <div className="flex flex-col items-center justify-center gap-2 shrink-0">
                <div className="bg-white p-2 rounded-xl">
                  <QRCodeCanvas
                    value={qrValue}
                    size={96}
                    bgColor="#ffffff"
                    fgColor="#111111"
                  />
                </div>
                <p className="text-[10px] text-muted-foreground text-center">
                  {language === "fr" ? "Scanner à l'entrée" : "Scan at entry"}
                </p>
              </div>
            )}
          </div>

          {/* Dashed separator */}
          <div className="mx-6 border-t border-dashed border-border/40" />

          {/* Ticket footer */}
          <div className="px-6 py-3 flex items-center justify-between">
            <p className="text-xs text-muted-foreground">
              {language === "fr"
                ? "Présentez ce billet à l'entrée"
                : "Present this ticket at the entrance"}
            </p>
            <Badge className="bg-green-500/20 text-green-300 border-green-500/30 text-xs">
              {language === "fr" ? "Confirmé" : "Confirmed"}
            </Badge>
          </div>
        </motion.div>

        {/* Actions */}
        <div className="flex gap-3 justify-center no-print">
          <Button
            onClick={() => window.print()}
            variant="outline"
            className="border-border/50 text-ice hover:border-gold/50 hover:text-gold"
            data-ocid="booking.print.button"
          >
            <Printer className="w-4 h-4 mr-2" />
            {language === "fr" ? "Imprimer / Print" : "Print ticket"}
          </Button>
          <Link to="/">
            <Button
              className="bg-primary text-primary-foreground hover:bg-primary/90"
              data-ocid="booking.home.button"
            >
              {language === "fr" ? "Retour à l'accueil" : "Back to home"}
            </Button>
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main
      className="container mx-auto px-4 pt-24 pb-16 max-w-3xl"
      data-ocid="booking.page"
    >
      {/* Back */}
      <Link to="/programme" data-ocid="booking.back.link">
        <Button
          variant="ghost"
          className="text-muted-foreground hover:text-gold mb-6 -ml-2"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          {t("general.back")}
        </Button>
      </Link>

      {/* Film info banner */}
      {film && screening && (
        <div className="glass-card rounded-xl p-4 mb-6 flex items-center gap-4">
          <div className="w-12 h-16 rounded-lg overflow-hidden bg-navy-mid shrink-0">
            <img
              src={
                film.posterUrl ||
                "/assets/generated/film-poster-placeholder.dim_400x600.jpg"
              }
              alt={film.title}
              className="w-full h-full object-cover"
            />
          </div>
          <div>
            <h2 className="font-semibold text-snow">{film.title}</h2>
            <p className="text-muted-foreground text-sm capitalize">
              {formatDate(screening.date)} ·{" "}
              <span className="text-gold font-bold">{screening.time}</span>
            </p>
          </div>
        </div>
      )}

      {/* Step indicator */}
      <div
        className="flex items-center gap-0 mb-8"
        data-ocid="booking.steps.panel"
      >
        {steps.map((s, i) => (
          <div key={s.num} className="flex items-center flex-1">
            <div className="flex flex-col items-center">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all ${
                  s.num < step
                    ? "bg-primary text-primary-foreground"
                    : s.num === step
                      ? "bg-primary/80 text-primary-foreground ring-2 ring-gold/40"
                      : "bg-muted text-muted-foreground"
                }`}
              >
                {s.num < step ? <Check className="w-4 h-4" /> : s.num}
              </div>
              <span
                className={`text-xs mt-1 hidden sm:block text-center max-w-16 ${s.num === step ? "text-gold" : "text-muted-foreground"}`}
              >
                {s.label}
              </span>
            </div>
            {i < steps.length - 1 && (
              <div
                className={`flex-1 h-0.5 mx-2 mb-4 sm:mb-0 ${s.num < step ? "bg-gold/50" : "bg-border/30"}`}
              />
            )}
          </div>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {/* ===== STEP 1: Ticket types ===== */}
        {step === 1 && (
          <motion.div
            key="step1"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            data-ocid="booking.step1.panel"
          >
            <h2 className="font-display text-2xl font-bold text-snow mb-6">
              {t("booking.step2")}
            </h2>
            <div className="space-y-3 mb-6">
              {tickets.map((ticket) => (
                <div
                  key={ticket.type}
                  className="glass-card rounded-xl p-4 flex items-center justify-between"
                  data-ocid={`booking.ticket.${ticket.type}.panel`}
                >
                  <div>
                    <p className="font-medium text-snow">
                      {language === "fr"
                        ? TICKET_PRICES[ticket.type].labelFr
                        : TICKET_PRICES[ticket.type].labelEn}
                    </p>
                    <p className="text-gold font-bold">
                      {(TICKET_PRICES[ticket.type].price / 100)
                        .toFixed(2)
                        .replace(".", ",")}{" "}
                      €
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <Button
                      variant="outline"
                      size="icon"
                      className="w-8 h-8 border-border/50"
                      onClick={() =>
                        setTickets((prev) =>
                          prev.map((t) =>
                            t.type === ticket.type
                              ? { ...t, qty: Math.max(0, t.qty - 1) }
                              : t,
                          ),
                        )
                      }
                      data-ocid={`booking.ticket.${ticket.type}.secondary_button`}
                    >
                      −
                    </Button>
                    <span className="w-6 text-center font-bold text-snow">
                      {ticket.qty}
                    </span>
                    <Button
                      variant="outline"
                      size="icon"
                      className="w-8 h-8 border-border/50"
                      onClick={() =>
                        setTickets((prev) =>
                          prev.map((t) =>
                            t.type === ticket.type
                              ? { ...t, qty: t.qty + 1 }
                              : t,
                          ),
                        )
                      }
                      data-ocid={`booking.ticket.${ticket.type}.primary_button`}
                    >
                      +
                    </Button>
                  </div>
                </div>
              ))}
            </div>

            {/* Total */}
            <div className="glass-card rounded-xl p-4 mb-6 flex items-center justify-between">
              <span className="text-muted-foreground">
                {t("booking.total")}
              </span>
              <span className="text-2xl font-bold text-gold">
                {(totalCents / 100).toFixed(2).replace(".", ",")} €
              </span>
            </div>

            <div className="flex justify-end">
              <Button
                onClick={() => setStep(2)}
                disabled={totalTickets === 0}
                className="bg-primary text-primary-foreground hover:bg-primary/90 shadow-gold-glow"
                data-ocid="booking.step1.primary_button"
              >
                {t("booking.next")} <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </div>
          </motion.div>
        )}

        {/* ===== STEP 2: Seat Picker ===== */}
        {step === 2 && (
          <motion.div
            key="step2"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            data-ocid="booking.step2.panel"
          >
            <h2 className="font-display text-2xl font-bold text-snow mb-2">
              {t("booking.step1")}
            </h2>
            <p className="text-muted-foreground text-sm mb-6">
              {selectedSeats.size > 0
                ? `${selectedSeats.size} / ${totalTickets} ${t("booking.seats.selected")}`
                : `${t("booking.select.seats")} (${totalTickets})`}
            </p>
            <div className="overflow-x-auto">
              <div className="min-w-[400px]">
                <SeatPicker
                  bookedSeats={bookedSeatsSet}
                  selectedSeats={selectedSeats}
                  onToggle={toggleSeat}
                />
              </div>
            </div>
            <div className="mt-6 flex justify-between">
              <Button
                variant="outline"
                onClick={() => setStep(1)}
                className="border-border/50 text-ice"
                data-ocid="booking.step2.cancel_button"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                {t("booking.back")}
              </Button>
              <Button
                onClick={() => setStep(3)}
                disabled={selectedSeats.size === 0}
                className="bg-primary text-primary-foreground hover:bg-primary/90 shadow-gold-glow"
                data-ocid="booking.step2.primary_button"
              >
                {t("booking.next")} <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </div>
          </motion.div>
        )}

        {/* ===== STEP 3: Customer info ===== */}
        {step === 3 && (
          <motion.div
            key="step3"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            data-ocid="booking.step3.panel"
          >
            <h2 className="font-display text-2xl font-bold text-snow mb-6">
              {t("booking.step3")}
            </h2>
            <div className="space-y-4 mb-6">
              <div>
                <Label
                  htmlFor="booking-name"
                  className="text-ice/80 text-sm mb-1.5 block"
                >
                  {t("booking.name")}
                </Label>
                <Input
                  id="booking-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Marie Dupont"
                  className="bg-card border-border/50 text-snow"
                  autoComplete="name"
                  data-ocid="booking.name.input"
                />
              </div>
              <div>
                <Label
                  htmlFor="booking-email"
                  className="text-ice/80 text-sm mb-1.5 block"
                >
                  {t("booking.email")}
                </Label>
                <Input
                  id="booking-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="marie@example.com"
                  className="bg-card border-border/50 text-snow"
                  autoComplete="email"
                  data-ocid="booking.email.input"
                />
              </div>
            </div>

            {/* Summary */}
            <div className="glass-card rounded-xl p-4 mb-6 text-sm space-y-2">
              <div className="flex justify-between">
                <span className="text-muted-foreground">
                  {t("booking.seats.selected")}
                </span>
                <span className="text-snow">
                  {selectedSeats.size} ×{" "}
                  {[...selectedSeats].sort((a, b) => a - b).join(", ")}
                </span>
              </div>
              {tickets
                .filter((t) => t.qty > 0)
                .map((t) => (
                  <div key={t.type} className="flex justify-between">
                    <span className="text-muted-foreground">
                      {t.qty}×{" "}
                      {language === "fr"
                        ? TICKET_PRICES[t.type].labelFr
                        : TICKET_PRICES[t.type].labelEn}
                    </span>
                    <span className="text-snow">
                      {((TICKET_PRICES[t.type].price * t.qty) / 100).toFixed(2)}{" "}
                      €
                    </span>
                  </div>
                ))}
              <div className="border-t border-border/30 pt-2 flex justify-between">
                <span className="text-muted-foreground font-medium">
                  {t("booking.total")}
                </span>
                <span className="text-gold font-bold">
                  {(totalCents / 100).toFixed(2).replace(".", ",")} €
                </span>
              </div>
            </div>

            <div className="flex justify-between">
              <Button
                variant="outline"
                onClick={() => setStep(2)}
                className="border-border/50 text-ice"
                data-ocid="booking.step3.cancel_button"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                {t("booking.back")}
              </Button>
              <Button
                onClick={() => setStep(4)}
                disabled={!name || !email}
                className="bg-primary text-primary-foreground hover:bg-primary/90 shadow-gold-glow"
                data-ocid="booking.step3.primary_button"
              >
                {t("booking.next")} <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </div>
          </motion.div>
        )}

        {/* ===== STEP 4: Payment ===== */}
        {step === 4 && (
          <motion.div
            key="step4"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            data-ocid="booking.step4.panel"
          >
            <h2 className="font-display text-2xl font-bold text-snow mb-6">
              {t("booking.step4")}
            </h2>

            {/* Total */}
            <div className="glass-card rounded-xl p-6 mb-6 text-center">
              <p className="text-muted-foreground text-sm mb-1">
                {t("booking.total")}
              </p>
              <p className="text-4xl font-bold text-gold">
                {(totalCents / 100).toFixed(2).replace(".", ",")} €
              </p>
            </div>

            {/* Stripe notice */}
            {!stripeConfigured && (
              <div
                className="flex items-start gap-3 bg-amber-500/10 border border-amber-400/30 rounded-xl p-4 mb-6"
                data-ocid="booking.stripe.panel"
              >
                <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium text-amber-300 text-sm">
                    {t("booking.payment.unavailable")}
                  </p>
                  <p className="text-amber-300/70 text-xs mt-1">
                    {language === "fr"
                      ? "Le paiement en ligne sera disponible prochainement. Vous pouvez confirmer votre réservation sans paiement."
                      : "Online payment will be available soon. You can confirm your booking without payment."}
                  </p>
                </div>
              </div>
            )}

            <div className="flex justify-between">
              <Button
                variant="outline"
                onClick={() => setStep(3)}
                className="border-border/50 text-ice"
                data-ocid="booking.step4.cancel_button"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                {t("booking.back")}
              </Button>
              <Button
                onClick={handleBook}
                disabled={createBookingMutation.isPending}
                className="bg-primary text-primary-foreground hover:bg-primary/90 shadow-gold-glow"
                data-ocid="booking.step4.confirm_button"
              >
                {createBookingMutation.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    {language === "fr" ? "Confirmation..." : "Confirming..."}
                  </>
                ) : (
                  <>
                    <Ticket className="w-4 h-4 mr-2" />
                    {t("booking.confirm")}
                  </>
                )}
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
