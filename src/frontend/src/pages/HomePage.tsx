import type { Type__2 as Film, Type as Screening } from "@/backend.d";
import { FilmCard } from "@/components/cinema/FilmCard";
import { MountainSilhouette } from "@/components/cinema/MountainSVG";
import { WeatherWidget } from "@/components/cinema/WeatherWidget";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useLanguage } from "@/contexts/LanguageContext";
import { SEED_FILMS } from "@/data/seedData";
import { useActiveFilms, useScreeningsByDate } from "@/hooks/useQueries";
import { Link } from "@tanstack/react-router";
import {
  Calendar,
  ChevronRight,
  Clock,
  CreditCard,
  Ticket,
} from "lucide-react";
import { motion } from "motion/react";

function formatDate(daysFromNow: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysFromNow);
  return d.toISOString().split("T")[0];
}

function formatDateDisplay(dateStr: string, lang: string): string {
  const date = new Date(`${dateStr}T00:00:00`);
  return date.toLocaleDateString(lang === "fr" ? "fr-FR" : "en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
}

function ScreeningList({
  date,
  films,
  label,
}: {
  date: string;
  films: Film[];
  label: string;
}) {
  const { data: screenings, isLoading } = useScreeningsByDate(date);
  const { t, language } = useLanguage();

  const getFilm = (filmId: bigint) =>
    films.find((f) => f.id === filmId) ??
    SEED_FILMS.find((f) => f.id === filmId);

  return (
    <div data-ocid={`home.${label.toLowerCase()}.section`}>
      <div className="flex items-center gap-3 mb-4">
        <Calendar className="w-5 h-5 text-gold" />
        <h3 className="font-display text-xl font-semibold text-snow">
          {label}
        </h3>
        <span className="text-muted-foreground text-sm hidden sm:inline">
          {formatDateDisplay(date, language)}
        </span>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[1, 2].map((i) => (
            <Skeleton key={i} className="h-20 rounded-xl" />
          ))}
        </div>
      ) : !screenings?.length ? (
        <div
          className="glass-card rounded-xl p-6 text-center text-muted-foreground"
          data-ocid={`home.${label.toLowerCase()}.empty_state`}
        >
          {t("home.no.screenings")}
        </div>
      ) : (
        <div className="space-y-3">
          {screenings.map((screening: Screening, idx: number) => {
            const film = getFilm(screening.filmId);
            return (
              <motion.div
                key={screening.id.toString()}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.08 }}
                className="glass-card rounded-xl p-4 flex items-center gap-4 group hover:border-gold/40 transition-all"
                data-ocid={`home.screening.item.${idx + 1}`}
              >
                {/* Time */}
                <div className="text-center shrink-0">
                  <div className="w-14 h-14 bg-primary/20 border border-gold/30 rounded-xl flex flex-col items-center justify-center">
                    <Clock className="w-3.5 h-3.5 text-gold mb-0.5" />
                    <span className="font-bold text-gold text-sm leading-none">
                      {screening.time}
                    </span>
                  </div>
                </div>

                {/* Film info */}
                <div className="flex-1 min-w-0">
                  {film ? (
                    <>
                      <p className="font-semibold text-snow text-sm truncate group-hover:text-gold transition-colors">
                        {film.title}
                      </p>
                      <p className="text-xs text-muted-foreground truncate">
                        {film.genre} · {Number(film.durationMinutes)}
                        {t("general.minutes")}
                      </p>
                    </>
                  ) : (
                    <p className="text-snow text-sm">
                      {language === "fr" ? "Film" : "Film"} #
                      {screening.filmId.toString()}
                    </p>
                  )}
                  {screening.isSpecialEvent && (
                    <span className="inline-flex items-center text-xs text-amber-300 bg-amber-500/20 border border-amber-400/20 rounded-md px-2 py-0.5 mt-1">
                      ★ {screening.eventNote || t("programme.special")}
                    </span>
                  )}
                </div>

                {/* Book button */}
                <Link
                  to="/booking/$screeningId"
                  params={{ screeningId: screening.id.toString() }}
                  data-ocid={`home.screening.item.${idx + 1}.button`}
                >
                  <Button
                    size="sm"
                    className="bg-primary text-primary-foreground hover:bg-primary/90 shadow-gold-glow shrink-0 text-xs"
                  >
                    <Ticket className="w-3.5 h-3.5 mr-1" />
                    {t("home.book")}
                  </Button>
                </Link>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function HomePage() {
  const { t, language } = useLanguage();
  const { data: films, isLoading: filmsLoading } = useActiveFilms();

  const today = formatDate(0);
  const tomorrow = formatDate(1);

  return (
    <main>
      {/* ===== HERO ===== */}
      <section
        className="relative min-h-[85vh] flex items-center overflow-hidden hero-bg grain"
        data-ocid="home.section"
      >
        {/* Background image */}
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{
            backgroundImage: `url('/assets/generated/hero-cinema-alps.dim_1600x700.jpg')`,
            opacity: 0.35,
          }}
        />

        {/* Mountain silhouette overlay */}
        <div className="absolute bottom-0 left-0 right-0">
          <MountainSilhouette className="w-full h-40 sm:h-56" />
        </div>

        {/* Content */}
        <div className="relative z-10 container mx-auto px-4 py-20">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="max-w-3xl"
          >
            {/* Eyebrow */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2, duration: 0.6 }}
              className="flex items-center gap-2 mb-4"
            >
              <div className="w-8 h-0.5 bg-gold" />
              <span className="text-gold text-sm font-medium tracking-widest uppercase">
                {t("home.tagline")}
              </span>
            </motion.div>

            {/* Title */}
            <h1 className="font-display text-5xl sm:text-6xl md:text-7xl font-bold text-snow leading-tight mb-4">
              Cinéma <span className="italic text-gold">Le Danay</span>
            </h1>

            <p className="text-ice/80 text-lg sm:text-xl mb-8 max-w-xl">
              {t("home.subtitle")}
            </p>

            {/* CTA buttons */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5, duration: 0.5 }}
              className="flex flex-wrap gap-3"
            >
              <Link to="/programme" data-ocid="home.programme.link">
                <Button
                  size="lg"
                  className="bg-primary text-primary-foreground hover:bg-primary/90 shadow-gold-glow font-semibold"
                  data-ocid="home.programme.primary_button"
                >
                  <Calendar className="w-4 h-4 mr-2" />
                  {t("nav.programme")}
                </Button>
              </Link>
              <Link to="/films" data-ocid="home.films.link">
                <Button
                  size="lg"
                  variant="outline"
                  className="border-ice/30 text-snow hover:bg-accent/50 hover:border-gold/50 font-medium"
                  data-ocid="home.films.secondary_button"
                >
                  {t("home.films.title")}
                  <ChevronRight className="w-4 h-4 ml-1" />
                </Button>
              </Link>
            </motion.div>
          </motion.div>

          {/* Weather Widget */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.7, duration: 0.6 }}
            className="absolute top-1/2 -translate-y-1/2 right-8 hidden xl:block w-72"
          >
            <WeatherWidget />
          </motion.div>
        </div>
      </section>

      {/* Weather on mobile */}
      <section className="xl:hidden container mx-auto px-4 -mt-6 mb-8 relative z-10">
        <WeatherWidget />
      </section>

      {/* ===== SHOWTIMES ===== */}
      <section className="container mx-auto px-4 py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
        >
          <div className="flex items-center justify-between mb-8">
            <h2 className="font-display text-3xl font-bold text-snow">
              {t("home.showtimes")}
            </h2>
            <Link to="/programme" data-ocid="home.showtimes.link">
              <Button
                variant="ghost"
                className="text-gold hover:text-gold/80 gap-1"
              >
                {t("home.more")} <ChevronRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>

          <div className="grid md:grid-cols-2 gap-6 sm:gap-8">
            <ScreeningList
              date={today}
              films={films ?? SEED_FILMS}
              label={t("home.today")}
            />
            <ScreeningList
              date={tomorrow}
              films={films ?? SEED_FILMS}
              label={t("home.tomorrow")}
            />
          </div>
        </motion.div>
      </section>

      {/* ===== PRICING ===== */}
      <section
        className="container mx-auto px-4 py-10"
        data-ocid="home.pricing.section"
      >
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
        >
          <div className="flex items-center gap-3 mb-6">
            <CreditCard className="w-5 h-5 text-gold" />
            <h2 className="font-display text-2xl font-bold text-snow">
              {language === "fr" ? "Tarifs" : "Prices"}
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {/* Adult */}
            <div
              className="glass-card rounded-xl p-5 flex items-center gap-4"
              data-ocid="home.pricing.adult.card"
            >
              <div className="w-10 h-10 rounded-full bg-primary/20 border border-gold/30 flex items-center justify-center shrink-0">
                <Ticket className="w-5 h-5 text-gold" />
              </div>
              <div>
                <p className="text-snow font-semibold text-sm">
                  {language === "fr" ? "Adulte" : "Adult"}
                </p>
                <p className="text-gold font-bold text-xl">9,90 €</p>
              </div>
            </div>
            {/* Child */}
            <div
              className="glass-card rounded-xl p-5 flex items-center gap-4"
              data-ocid="home.pricing.child.card"
            >
              <div className="w-10 h-10 rounded-full bg-primary/20 border border-gold/30 flex items-center justify-center shrink-0">
                <Ticket className="w-5 h-5 text-gold" />
              </div>
              <div>
                <p className="text-snow font-semibold text-sm">
                  {language === "fr" ? "Enfant (-14 ans)" : "Child (under 14)"}
                </p>
                <p className="text-gold font-bold text-xl">6,00 €</p>
              </div>
            </div>
            {/* Pass */}
            <div
              className="glass-card rounded-xl p-5 flex items-center gap-4 border border-gold/20"
              data-ocid="home.pricing.pass.card"
            >
              <div className="w-10 h-10 rounded-full bg-gold/20 border border-gold/50 flex items-center justify-center shrink-0">
                <CreditCard className="w-5 h-5 text-gold" />
              </div>
              <div>
                <p className="text-snow font-semibold text-sm">
                  {language === "fr" ? "Carte 10 places" : "10-visit pass"}
                </p>
                <p className="text-gold font-bold text-xl">75,00 €</p>
                <p className="text-muted-foreground text-xs">
                  {language === "fr" ? "7,50 € / place" : "7.50 € / seat"}
                </p>
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* ===== FILMS CAROUSEL ===== */}
      <section className="py-12 bg-navy-mid/40" data-ocid="home.films.section">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="font-display text-3xl font-bold text-snow">
                  {t("home.films.title")}
                </h2>
                <p className="text-muted-foreground text-sm mt-1">
                  {t("home.films.subtitle")}
                </p>
              </div>
              <Link to="/films" data-ocid="home.films_all.link">
                <Button
                  variant="ghost"
                  className="text-gold hover:text-gold/80 gap-1"
                >
                  {t("home.more")} <ChevronRight className="w-4 h-4" />
                </Button>
              </Link>
            </div>

            {filmsLoading ? (
              <div className="flex gap-4 overflow-hidden">
                {[1, 2, 3, 4].map((i) => (
                  <Skeleton key={i} className="h-80 w-52 rounded-xl shrink-0" />
                ))}
              </div>
            ) : (
              <div
                className="flex gap-4 overflow-x-auto pb-4 no-scrollbar"
                data-ocid="home.films.list"
              >
                {(films ?? SEED_FILMS).slice(0, 8).map((film, i) => (
                  <div key={film.id.toString()} className="w-52 shrink-0">
                    <FilmCard film={film} index={i} />
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        </div>
      </section>

      {/* ===== EVENTS TEASER ===== */}
      <section className="container mx-auto px-4 py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="glass-card rounded-2xl p-8 text-center"
        >
          <span className="text-gold text-sm font-medium tracking-widest uppercase mb-3 block">
            {language === "fr" ? "Événements à venir" : "Upcoming events"}
          </span>
          <h2 className="font-display text-3xl font-bold text-snow mb-3">
            {language === "fr"
              ? "Ciné-concert & Ciné-débat"
              : "Cine-concert & Cine-debate"}
          </h2>
          <p className="text-muted-foreground max-w-lg mx-auto mb-6">
            {language === "fr"
              ? "Nuages (13 mars · 18h00) & Le Pari (24 mars · 19h30) — Entrée gratuite"
              : "Nuages (March 13 · 6:00 PM) & Le Pari (March 24 · 7:30 PM) — Free entry"}
          </p>
          <Link to="/evenements" data-ocid="home.events.link">
            <Button
              className="bg-primary text-primary-foreground hover:bg-primary/90 shadow-gold-glow"
              data-ocid="home.events.primary_button"
            >
              {t("nav.events")}
              <ChevronRight className="w-4 h-4 ml-1" />
            </Button>
          </Link>
        </motion.div>
      </section>
    </main>
  );
}
