import type { Type__2 as Film } from "@/backend.d";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/contexts/LanguageContext";
import { Link } from "@tanstack/react-router";
import { Clock, Star } from "lucide-react";
import { motion } from "motion/react";

interface FilmCardProps {
  film: Film;
  index?: number;
  compact?: boolean;
}

const GENRE_COLORS: Record<string, string> = {
  Animation: "bg-blue-500/20 text-blue-300 border-blue-400/20",
  Comédie: "bg-amber-500/20 text-amber-300 border-amber-400/20",
  Drame: "bg-purple-500/20 text-purple-300 border-purple-400/20",
  Aventure: "bg-green-500/20 text-green-300 border-green-400/20",
  Documentaire: "bg-cyan-500/20 text-cyan-300 border-cyan-400/20",
  Biopic: "bg-rose-500/20 text-rose-300 border-rose-400/20",
  default: "bg-accent text-ice/80 border-border",
};

function getGenreColor(genre: string) {
  const key = Object.keys(GENRE_COLORS).find((k) =>
    genre.toLowerCase().includes(k.toLowerCase()),
  );
  return key ? GENRE_COLORS[key] : GENRE_COLORS.default;
}

export function FilmCard({ film, index = 0, compact = false }: FilmCardProps) {
  const { t, language } = useLanguage();

  const posterSrc =
    film.posterUrl ||
    "/assets/generated/film-poster-placeholder.dim_400x600.jpg";

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06, duration: 0.4 }}
      data-ocid={`films.item.${index + 1}`}
    >
      <Link
        to="/film/$id"
        params={{ id: film.id.toString() }}
        className="group block"
      >
        <div
          className={`glass-card rounded-xl overflow-hidden transition-all duration-300 hover:shadow-card-hover hover:-translate-y-1 ${compact ? "flex gap-3 p-3" : ""}`}
        >
          {/* Poster */}
          <div
            className={`relative overflow-hidden bg-navy-mid ${compact ? "w-16 h-22 rounded-lg shrink-0" : "aspect-[2/3]"}`}
            style={compact ? { height: "88px" } : {}}
          >
            <img
              src={posterSrc}
              alt={film.title}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              loading="lazy"
            />
            {/* Overlay gradient */}
            {!compact && (
              <div className="absolute inset-0 bg-gradient-to-t from-navy-deep/90 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            )}
            {/* Duration badge on poster */}
            {!compact && (
              <div className="absolute top-2 right-2 glass-card rounded-md px-2 py-1 flex items-center gap-1">
                <Clock className="w-3 h-3 text-gold" />
                <span className="text-xs text-snow font-medium">
                  {Number(film.durationMinutes)}
                  {t("general.minutes")}
                </span>
              </div>
            )}
          </div>

          {/* Info */}
          <div className={compact ? "flex-1 min-w-0" : "p-4"}>
            <div className="flex items-start gap-2 mb-1">
              <h3
                className={`font-display font-semibold text-snow group-hover:text-gold transition-colors line-clamp-2 ${compact ? "text-sm" : "text-base"}`}
              >
                {film.title}
              </h3>
            </div>

            <div className="flex items-center gap-2 flex-wrap mb-2">
              <span
                className={`inline-flex items-center px-2 py-0.5 rounded-md border text-xs font-medium ${getGenreColor(film.genre)}`}
              >
                {film.genre}
              </span>
              {compact && (
                <span className="flex items-center gap-0.5 text-xs text-muted-foreground">
                  <Clock className="w-3 h-3" />
                  {Number(film.durationMinutes)}
                  {t("general.minutes")}
                </span>
              )}
            </div>

            {!compact && (
              <p className="text-muted-foreground text-sm line-clamp-2 mb-3">
                {film.synopsis}
              </p>
            )}

            {!compact && (
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1 text-gold">
                  <Star className="w-3.5 h-3.5 fill-gold" />
                  <span className="text-xs">
                    {language === "fr" ? "À l'affiche" : "Now showing"}
                  </span>
                </div>
                <Button
                  size="sm"
                  variant="ghost"
                  className="text-xs text-ice/70 hover:text-gold px-2"
                  data-ocid={`films.item.${index + 1}.button`}
                >
                  {language === "fr" ? "Voir" : "View"} →
                </Button>
              </div>
            )}
          </div>
        </div>
      </Link>
    </motion.div>
  );
}

// Badge for film genre
export function FilmBadge({ film }: { film: Film }) {
  return (
    <Badge variant="outline" className={`text-xs ${getGenreColor(film.genre)}`}>
      {film.genre}
    </Badge>
  );
}
