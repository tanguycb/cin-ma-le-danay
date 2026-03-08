import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useLanguage } from "@/contexts/LanguageContext";
import { SEED_FILMS } from "@/data/seedData";
import { useActiveFilms, useScreeningsByDateRange } from "@/hooks/useQueries";
import { Link, useParams } from "@tanstack/react-router";
import {
  ArrowLeft,
  Calendar,
  Check,
  Clock,
  Film,
  MessageCircle,
  Play,
  Share2,
  Star,
  Tag,
  Ticket,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import type { Type as Screening } from "../backend.d";

const MAX_SCREENINGS_SHOWN = 10;

function extractYouTubeId(url: string): string | null {
  if (!url) return null;
  const match = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&\n?#]+)/);
  return match ? match[1] : null;
}

function formatDateHeading(dateStr: string, lang: string): string {
  const date = new Date(`${dateStr}T00:00:00`);
  return date.toLocaleDateString(lang === "fr" ? "fr-FR" : "en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
}

interface ScreeningsByDate {
  date: string;
  label: string;
  screenings: Screening[];
}

function groupScreeningsByDate(
  screenings: Screening[],
  lang: string,
): ScreeningsByDate[] {
  const map = new Map<string, Screening[]>();
  for (const s of screenings) {
    if (!map.has(s.date)) map.set(s.date, []);
    map.get(s.date)!.push(s);
  }
  return Array.from(map.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, items]) => ({
      date,
      label: formatDateHeading(date, lang),
      screenings: items.sort((a, b) => a.time.localeCompare(b.time)),
    }));
}

function ShareButtons({
  filmTitle,
  language,
}: { filmTitle: string; language: string }) {
  const [copied, setCopied] = useState(false);

  const shareText = `${filmTitle} - Cinéma Le Danay, La Clusaz — ${window.location.href}`;
  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(shareText)}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback
    }
  };

  return (
    <div className="flex items-center gap-2 mt-4" data-ocid="films.share.panel">
      <span className="text-xs text-muted-foreground mr-1">
        {language === "fr" ? "Partager :" : "Share:"}
      </span>
      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        data-ocid="films.share.whatsapp.button"
      >
        <Button
          variant="ghost"
          size="sm"
          className="h-8 px-3 text-xs text-muted-foreground hover:text-green-400 hover:bg-green-500/10 gap-1.5"
        >
          <MessageCircle className="w-3.5 h-3.5" />
          WhatsApp
        </Button>
      </a>
      <Button
        variant="ghost"
        size="sm"
        className="h-8 px-3 text-xs text-muted-foreground hover:text-gold hover:bg-gold/10 gap-1.5"
        onClick={handleCopy}
        data-ocid="films.share.copy.button"
      >
        {copied ? (
          <>
            <Check className="w-3.5 h-3.5 text-green-400" />
            <span className="text-green-400">
              {language === "fr" ? "Copié !" : "Copied!"}
            </span>
          </>
        ) : (
          <>
            <Share2 className="w-3.5 h-3.5" />
            {language === "fr" ? "Copier le lien" : "Copy link"}
          </>
        )}
      </Button>
    </div>
  );
}

export function FilmDetailPage() {
  const { id } = useParams({ from: "/film/$id" });
  const { t, language } = useLanguage();
  const { data: films, isLoading } = useActiveFilms();

  const today = new Date().toISOString().split("T")[0];
  // Cover full programme through end of April 2026
  const futureDate = "2026-04-30";

  const { data: allScreenings } = useScreeningsByDateRange(today, futureDate);

  const allFilms = films ?? SEED_FILMS;
  const film =
    allFilms.find((f) => f.id.toString() === id) ??
    SEED_FILMS.find((f) => f.id.toString() === id);

  const filmScreenings = (allScreenings ?? []).filter(
    (s) => s.filmId.toString() === id,
  );

  // Slice to max, but track how many are hidden
  const totalCount = filmScreenings.length;
  const visibleScreenings = filmScreenings.slice(0, MAX_SCREENINGS_SHOWN);
  const hiddenCount = totalCount - visibleScreenings.length;
  const groupedScreenings = groupScreeningsByDate(visibleScreenings, language);

  const trailerYtId = film ? extractYouTubeId(film.trailerUrl) : null;

  if (isLoading && !film) {
    return (
      <main className="container mx-auto px-4 pt-24 pb-16">
        <Skeleton className="h-8 w-32 mb-8" />
        <div className="grid md:grid-cols-[300px,1fr] gap-8">
          <Skeleton className="aspect-[2/3] rounded-2xl" />
          <div className="space-y-4">
            <Skeleton className="h-10 w-3/4" />
            <Skeleton className="h-6 w-1/4" />
            <Skeleton className="h-32 w-full" />
          </div>
        </div>
      </main>
    );
  }

  if (!film) {
    return (
      <main
        className="container mx-auto px-4 pt-24 pb-16 text-center"
        data-ocid="films.detail.error_state"
      >
        <p className="text-muted-foreground text-lg">Film introuvable</p>
        <Link to="/films">
          <Button variant="ghost" className="mt-4 text-gold">
            <ArrowLeft className="w-4 h-4 mr-2" />
            {t("film.back")}
          </Button>
        </Link>
      </main>
    );
  }

  return (
    <main
      className="container mx-auto px-4 pt-24 pb-16"
      data-ocid="films.detail.page"
    >
      {/* Back */}
      <Link to="/films" data-ocid="films.detail.back.link">
        <Button
          variant="ghost"
          className="text-muted-foreground hover:text-gold mb-8 -ml-2"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          {t("film.back")}
        </Button>
      </Link>

      <div className="grid md:grid-cols-[280px,1fr] lg:grid-cols-[320px,1fr] gap-8 lg:gap-12">
        {/* Poster */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="aspect-[2/3] rounded-2xl overflow-hidden bg-navy-mid border border-border/30 shadow-cinema">
            <img
              src={
                film.posterUrl ||
                "/assets/generated/film-poster-placeholder.dim_400x600.jpg"
              }
              alt={film.title}
              className="w-full h-full object-cover"
            />
          </div>
        </motion.div>

        {/* Details */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
        >
          <div className="flex items-center gap-2 mb-3 flex-wrap">
            <Badge
              variant="outline"
              className="text-gold border-gold/40 bg-gold/10 text-xs"
            >
              {film.genre}
            </Badge>
            <span className="flex items-center gap-1 text-muted-foreground text-sm">
              <Clock className="w-3.5 h-3.5" />
              {Number(film.durationMinutes)} {t("film.minutes")}
            </span>
          </div>

          <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-snow mb-2 leading-tight">
            {film.title}
          </h1>

          {/* Synopsis */}
          <div className="mt-6">
            <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
              {t("film.synopsis")}
            </h2>
            <p className="text-ice/80 leading-relaxed">{film.synopsis}</p>
            <ShareButtons filmTitle={film.title} language={language} />
          </div>

          {/* Metadata */}
          <div className="mt-6 grid grid-cols-2 gap-4">
            <div className="glass-card rounded-xl p-4">
              <div className="flex items-center gap-2 mb-1">
                <Film className="w-4 h-4 text-gold" />
                <span className="text-xs text-muted-foreground uppercase tracking-wide">
                  {t("film.genre")}
                </span>
              </div>
              <p className="text-snow font-medium">{film.genre}</p>
            </div>
            <div className="glass-card rounded-xl p-4">
              <div className="flex items-center gap-2 mb-1">
                <Clock className="w-4 h-4 text-gold" />
                <span className="text-xs text-muted-foreground uppercase tracking-wide">
                  {t("film.duration")}
                </span>
              </div>
              <p className="text-snow font-medium">
                {Math.floor(Number(film.durationMinutes) / 60)}h
                {Number(film.durationMinutes) % 60 > 0
                  ? ` ${Number(film.durationMinutes) % 60}min`
                  : ""}
              </p>
            </div>
          </div>

          {/* Trailer */}
          {trailerYtId && (
            <div className="mt-6">
              <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3 flex items-center gap-2">
                <Play className="w-4 h-4 text-gold" />
                {t("film.trailer")}
              </h2>
              <div
                className="aspect-video rounded-xl overflow-hidden border border-border/30"
                data-ocid="films.detail.editor"
              >
                <iframe
                  src={`https://www.youtube.com/embed/${trailerYtId}`}
                  title={`${film.title} - Trailer`}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="w-full h-full"
                />
              </div>
            </div>
          )}

          {/* Upcoming screenings */}
          <div className="mt-8">
            <h2 className="font-display text-xl font-semibold text-snow mb-5 flex items-center gap-2">
              <Calendar className="w-5 h-5 text-gold" />
              {t("film.screenings")}
            </h2>

            {filmScreenings.length === 0 ? (
              <div
                className="glass-card rounded-xl p-6 text-center text-muted-foreground"
                data-ocid="films.screenings.empty_state"
              >
                {language === "fr"
                  ? "Aucune séance disponible pour ce film"
                  : "No screenings available for this film"}
              </div>
            ) : (
              <div className="space-y-4" data-ocid="films.screenings.list">
                {groupedScreenings.map((group, groupIdx) => (
                  <div key={group.date}>
                    {/* Date heading row */}
                    <div className="flex items-center gap-3 mb-2">
                      <span className="text-xs font-semibold uppercase tracking-widest text-gold/70">
                        {group.label}
                      </span>
                      <div className="flex-1 h-px bg-border/30" />
                    </div>

                    {/* Screening cards for this date */}
                    <div className="flex flex-wrap gap-2.5">
                      {group.screenings.map((screening, idx) => {
                        const cardIdx = groupIdx * 10 + idx + 1;
                        return (
                          <div
                            key={screening.id.toString()}
                            className="relative"
                            data-ocid={`films.screening.item.${cardIdx}`}
                          >
                            {/* Special event badge */}
                            {screening.isSpecialEvent &&
                              screening.eventNote && (
                                <div className="absolute -top-2.5 left-1/2 -translate-x-1/2 z-10 whitespace-nowrap">
                                  <span className="inline-flex items-center gap-1 bg-amber-500/90 text-amber-950 text-[10px] font-bold px-2 py-0.5 rounded-full shadow-sm">
                                    <Star className="w-2.5 h-2.5" />
                                    {screening.eventNote}
                                  </span>
                                </div>
                              )}
                            <Link
                              to="/booking/$screeningId"
                              params={{ screeningId: screening.id.toString() }}
                              data-ocid={`films.screening.item.${cardIdx}.button`}
                            >
                              <button
                                type="button"
                                className={[
                                  "glass-card rounded-xl px-5 py-3 flex flex-col items-center gap-1 cursor-pointer",
                                  "border border-border/40 hover:border-gold/50 hover:bg-gold/5",
                                  "transition-all duration-200 group",
                                  screening.isSpecialEvent ? "pt-4" : "",
                                ].join(" ")}
                              >
                                {/* Time badge */}
                                <span className="bg-gold/15 text-gold border border-gold/30 rounded-lg px-3 py-1 text-sm font-bold font-mono tracking-wider group-hover:bg-gold/25 transition-colors">
                                  {screening.time}
                                </span>
                                {/* Reserve label */}
                                <span className="text-[11px] text-ice/50 flex items-center gap-1 group-hover:text-ice/80 transition-colors">
                                  <Ticket className="w-3 h-3" />
                                  {t("home.book")}
                                </span>
                              </button>
                            </Link>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}

                {/* "... et X autres séances" */}
                {hiddenCount > 0 && (
                  <p className="text-xs text-muted-foreground italic pl-1 pt-1">
                    {language === "fr"
                      ? `... et ${hiddenCount} autre${hiddenCount > 1 ? "s" : ""} séance${hiddenCount > 1 ? "s" : ""}`
                      : `... and ${hiddenCount} more screening${hiddenCount > 1 ? "s" : ""}`}
                  </p>
                )}
              </div>
            )}

            {/* Pricing quick reference */}
            {filmScreenings.length > 0 && (
              <div className="mt-4 flex items-start gap-2 text-xs text-muted-foreground">
                <Tag className="w-3.5 h-3.5 mt-0.5 text-gold/60 shrink-0" />
                <span>{t("contact.faq.a1")}</span>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </main>
  );
}
