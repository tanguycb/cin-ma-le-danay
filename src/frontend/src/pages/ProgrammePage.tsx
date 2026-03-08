import type { Type__2 as Film, Type as Screening } from "@/backend.d";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useLanguage } from "@/contexts/LanguageContext";
import { SEED_FILMS } from "@/data/seedData";
import { useActiveFilms, useScreeningsByDateRange } from "@/hooks/useQueries";
import { Link } from "@tanstack/react-router";
import {
  ChevronLeft,
  ChevronRight,
  Clock,
  Star,
  Ticket,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";

const MONTHS = [
  { year: 2026, month: 2, label: "Mars 2026", labelEn: "March 2026" },
  { year: 2026, month: 3, label: "Avril 2026", labelEn: "April 2026" },
];

// Closed on Mondays (day 1) during school holidays
function isClosedDay(date: Date): boolean {
  return date.getDay() === 1; // Monday
}

function getDaysInMonth(year: number, month: number): Date[] {
  const days: Date[] = [];
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  for (let d = new Date(firstDay); d <= lastDay; d.setDate(d.getDate() + 1)) {
    days.push(new Date(d));
  }
  return days;
}

function getMonthRange(
  year: number,
  month: number,
): { from: string; to: string } {
  const from = new Date(year, month, 1).toISOString().split("T")[0];
  const to = new Date(year, month + 1, 0).toISOString().split("T")[0];
  return { from, to };
}

function DayCell({
  date,
  screenings,
  films,
  onSelect,
  selected,
}: {
  date: Date;
  screenings: Screening[];
  films: Film[];
  onSelect: (date: Date, screenings: Screening[]) => void;
  selected: boolean;
}) {
  const { language } = useLanguage();
  const dateStr = date.toISOString().split("T")[0];
  const dayScreenings = screenings.filter((s) => s.date === dateStr);
  const closed = isClosedDay(date);
  const hasEvents = dayScreenings.some((s) => s.isSpecialEvent);
  const today = new Date().toISOString().split("T")[0];
  const isToday = dateStr === today;

  const getFilmTitle = (filmId: bigint) => {
    const film =
      films.find((f) => f.id === filmId) ??
      SEED_FILMS.find((f) => f.id === filmId);
    return film?.title ?? `Film #${filmId}`;
  };

  return (
    <button
      type="button"
      onClick={() =>
        !closed && dayScreenings.length > 0 && onSelect(date, dayScreenings)
      }
      disabled={closed || dayScreenings.length === 0}
      data-ocid="programme.day.button"
      className={`
        relative min-h-[80px] p-2 rounded-xl border text-left transition-all
        ${closed ? "bg-navy-deep/30 border-border/20 opacity-40 cursor-not-allowed" : ""}
        ${dayScreenings.length > 0 && !closed ? "cursor-pointer hover:border-gold/40 hover:shadow-gold-glow/20" : ""}
        ${selected ? "border-gold bg-gold/10 shadow-gold-glow" : "border-border/30 glass-card"}
        ${isToday && !closed ? "ring-1 ring-gold/50" : ""}
      `}
    >
      {/* Day number */}
      <div
        className={`text-sm font-bold mb-1 ${closed ? "text-muted-foreground" : isToday ? "text-gold" : "text-snow"}`}
      >
        {date.getDate()}
      </div>

      {closed ? (
        <span className="text-xs text-muted-foreground">
          {language === "fr" ? "Fermé" : "Closed"}
        </span>
      ) : dayScreenings.length > 0 ? (
        <div className="space-y-1">
          {dayScreenings.slice(0, 2).map((s) => (
            <div key={s.id.toString()} className="text-xs truncate">
              <span
                className={
                  hasEvents && s.isSpecialEvent
                    ? "text-amber-300"
                    : "text-ice/70"
                }
              >
                {s.time}
              </span>{" "}
              <span
                className={`${hasEvents && s.isSpecialEvent ? "text-amber-200" : "text-muted-foreground"} truncate`}
              >
                {getFilmTitle(s.filmId).substring(0, 12)}
                {getFilmTitle(s.filmId).length > 12 ? "…" : ""}
              </span>
            </div>
          ))}
          {dayScreenings.length > 2 && (
            <div className="text-xs text-muted-foreground">
              +{dayScreenings.length - 2}
            </div>
          )}
        </div>
      ) : null}

      {/* Special event indicator */}
      {hasEvents && (
        <div className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-gold" />
      )}
    </button>
  );
}

function DayDetail({
  date,
  screenings,
  films,
  onClose,
}: {
  date: Date | null;
  screenings: Screening[];
  films: Film[];
  onClose: () => void;
}) {
  const { t, language } = useLanguage();

  if (!date) return null;

  const dateStr = date.toISOString().split("T")[0];
  const dayScreenings = screenings.filter((s) => s.date === dateStr);

  const getFilm = (filmId: bigint) =>
    films.find((f) => f.id === filmId) ??
    SEED_FILMS.find((f) => f.id === filmId);

  const formattedDate = date.toLocaleDateString(
    language === "fr" ? "fr-FR" : "en-GB",
    {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    },
  );

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 10 }}
        className="glass-card rounded-2xl p-6"
        data-ocid="programme.day.panel"
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-display text-xl font-semibold text-snow capitalize">
            {formattedDate}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-accent text-muted-foreground hover:text-snow transition-colors"
            data-ocid="programme.day.close_button"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-4">
          {dayScreenings.map((screening, idx) => {
            const film = getFilm(screening.filmId);
            return (
              <div
                key={screening.id.toString()}
                className={`p-4 rounded-xl border ${
                  screening.isSpecialEvent
                    ? "border-amber-400/30 bg-amber-500/10"
                    : "border-border/30 bg-accent/30"
                }`}
                data-ocid={`programme.screening.item.${idx + 1}`}
              >
                <div className="flex items-start gap-4">
                  {/* Time */}
                  <div className="w-14 h-14 bg-primary/20 border border-gold/30 rounded-xl flex flex-col items-center justify-center shrink-0">
                    <Clock className="w-3.5 h-3.5 text-gold mb-0.5" />
                    <span className="font-bold text-gold text-sm">
                      {screening.time}
                    </span>
                  </div>

                  {/* Film info */}
                  <div className="flex-1 min-w-0">
                    {film ? (
                      <>
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className="font-semibold text-snow">
                            {film.title}
                          </h4>
                          {screening.isSpecialEvent && (
                            <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
                          )}
                        </div>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
                          <span>{film.genre}</span>
                          <span>·</span>
                          <span>
                            {Number(film.durationMinutes)}{" "}
                            {t("general.minutes")}
                          </span>
                        </div>
                        {screening.isSpecialEvent && screening.eventNote && (
                          <Badge className="bg-amber-500/20 text-amber-300 border-amber-400/30 text-xs">
                            ★ {screening.eventNote}
                          </Badge>
                        )}
                      </>
                    ) : (
                      <p className="text-snow">
                        Film #{screening.filmId.toString()}
                      </p>
                    )}
                  </div>

                  {/* Book */}
                  <Link
                    to="/booking/$screeningId"
                    params={{ screeningId: screening.id.toString() }}
                    data-ocid={`programme.screening.item.${idx + 1}.button`}
                  >
                    <Button
                      size="sm"
                      className="bg-primary text-primary-foreground hover:bg-primary/90 shadow-gold-glow shrink-0"
                    >
                      <Ticket className="w-3.5 h-3.5 mr-1.5" />
                      {t("home.book")}
                    </Button>
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </motion.div>
    </AnimatePresence>
  );
}

export function ProgrammePage() {
  const { t, language } = useLanguage();
  const [monthIdx, setMonthIdx] = useState(0);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [_selectedDayScreenings, setSelectedDayScreenings] = useState<
    Screening[]
  >([]);

  const currentMonth = MONTHS[monthIdx];
  const { from, to } = getMonthRange(currentMonth.year, currentMonth.month);
  const { data: screenings, isLoading } = useScreeningsByDateRange(from, to);
  const { data: films } = useActiveFilms();

  const days = getDaysInMonth(currentMonth.year, currentMonth.month);
  const firstDow = new Date(currentMonth.year, currentMonth.month, 1).getDay();
  // Adjust for Mon-first week
  const offset = firstDow === 0 ? 6 : firstDow - 1;

  const handleDaySelect = (date: Date, dayScreenings: Screening[]) => {
    if (selectedDate?.toISOString() === date.toISOString()) {
      setSelectedDate(null);
    } else {
      setSelectedDate(date);
      setSelectedDayScreenings(dayScreenings);
    }
  };

  const weekDays =
    language === "fr"
      ? ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"]
      : ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

  return (
    <main
      className="container mx-auto px-4 pt-24 pb-16"
      data-ocid="programme.page"
    >
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <div className="flex items-center gap-2 mb-2">
          <div className="w-6 h-0.5 bg-gold" />
          <span className="text-gold text-sm font-medium tracking-widest uppercase">
            {t("programme.subtitle")}
          </span>
        </div>
        <h1 className="font-display text-4xl sm:text-5xl font-bold text-snow">
          {t("programme.title")}
        </h1>
      </motion.div>

      {/* Month navigation */}
      <div className="flex items-center justify-between mb-6">
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            setMonthIdx(Math.max(0, monthIdx - 1));
            setSelectedDate(null);
          }}
          disabled={monthIdx === 0}
          className="border-border/50 text-ice hover:text-snow"
          data-ocid="programme.pagination_prev"
        >
          <ChevronLeft className="w-4 h-4" />
        </Button>

        <h2 className="font-display text-2xl font-semibold text-snow">
          {language === "fr" ? currentMonth.label : currentMonth.labelEn}
        </h2>

        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            setMonthIdx(Math.min(MONTHS.length - 1, monthIdx + 1));
            setSelectedDate(null);
          }}
          disabled={monthIdx === MONTHS.length - 1}
          className="border-border/50 text-ice hover:text-snow"
          data-ocid="programme.pagination_next"
        >
          <ChevronRight className="w-4 h-4" />
        </Button>
      </div>

      {/* Legend */}
      <div className="flex items-center gap-4 text-xs text-muted-foreground mb-4 flex-wrap">
        <div className="flex items-center gap-1.5">
          <div className="w-2 h-2 rounded-full bg-gold" />
          <span>{t("programme.special")}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded border border-gold/50 bg-gold/10" />
          <span>{language === "fr" ? "Aujourd'hui" : "Today"}</span>
        </div>
        <div className="flex items-center gap-1.5 opacity-40">
          <div className="w-3 h-3 rounded border border-border/30 bg-navy-deep/30" />
          <span>{t("programme.closed")}</span>
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-7 gap-2">
          {Array.from({ length: 35 }, (_, i) => `skeleton-${i}`).map((key) => (
            <Skeleton key={key} className="h-20 rounded-xl" />
          ))}
        </div>
      ) : (
        <div>
          {/* Week day headers */}
          <div className="grid grid-cols-7 gap-2 mb-2">
            {weekDays.map((d) => (
              <div
                key={d}
                className="text-center text-xs font-medium text-muted-foreground py-2"
              >
                {d}
              </div>
            ))}
          </div>

          {/* Calendar grid */}
          <div className="grid grid-cols-7 gap-2">
            {/* Empty cells before first day */}
            {Array.from({ length: offset }, (_, i) => `empty-${i}`).map(
              (key) => (
                <div key={key} />
              ),
            )}

            {/* Day cells */}
            {days.map((date) => (
              <DayCell
                key={date.toISOString()}
                date={date}
                screenings={screenings ?? []}
                films={films ?? SEED_FILMS}
                onSelect={handleDaySelect}
                selected={selectedDate?.toDateString() === date.toDateString()}
              />
            ))}
          </div>
        </div>
      )}

      {/* Day detail panel */}
      {selectedDate && (
        <div className="mt-6">
          <DayDetail
            date={selectedDate}
            screenings={screenings ?? []}
            films={films ?? SEED_FILMS}
            onClose={() => setSelectedDate(null)}
          />
        </div>
      )}
    </main>
  );
}
