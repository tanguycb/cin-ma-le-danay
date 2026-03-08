import { FilmCard } from "@/components/cinema/FilmCard";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { useLanguage } from "@/contexts/LanguageContext";
import { SEED_FILMS } from "@/data/seedData";
import { useActiveFilms } from "@/hooks/useQueries";
import { Search } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";

export function FilmsPage() {
  const { t, language } = useLanguage();
  const { data: films, isLoading } = useActiveFilms();
  const [search, setSearch] = useState("");
  const [activeGenre, setActiveGenre] = useState<string | null>(null);

  const allFilms = films ?? SEED_FILMS;

  // Extract unique genres
  const genres = [
    ...new Set(
      allFilms.map((f) => {
        const g = f.genre.split("/")[0].trim();
        return g;
      }),
    ),
  ];

  const filtered = allFilms.filter((f) => {
    const matchesSearch =
      !search ||
      f.title.toLowerCase().includes(search.toLowerCase()) ||
      f.genre.toLowerCase().includes(search.toLowerCase());
    const matchesGenre =
      !activeGenre || f.genre.toLowerCase().includes(activeGenre.toLowerCase());
    return matchesSearch && matchesGenre;
  });

  return (
    <main className="container mx-auto px-4 pt-24 pb-16" data-ocid="films.page">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <div className="flex items-center gap-2 mb-2">
          <div className="w-6 h-0.5 bg-gold" />
          <span className="text-gold text-sm font-medium tracking-widest uppercase">
            {language === "fr" ? "Programmation" : "Programme"}
          </span>
        </div>
        <h1 className="font-display text-4xl sm:text-5xl font-bold text-snow mb-2">
          {t("home.films.title")}
        </h1>
        <p className="text-muted-foreground">
          {language === "fr"
            ? `${allFilms.length} films à l'affiche`
            : `${allFilms.length} films now showing`}
        </p>
      </motion.div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-8">
        <div className="relative flex-1 max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder={
              language === "fr" ? "Rechercher un film..." : "Search films..."
            }
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10 bg-card border-border/50 text-snow placeholder:text-muted-foreground"
            data-ocid="films.search_input"
          />
        </div>
        <div className="flex gap-2 flex-wrap" data-ocid="films.genre.filter">
          <button
            type="button"
            onClick={() => setActiveGenre(null)}
            data-ocid="films.genre.tab"
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors border ${
              !activeGenre
                ? "bg-primary/20 border-gold/40 text-gold"
                : "border-border/40 text-muted-foreground hover:text-snow hover:border-border"
            }`}
          >
            {language === "fr" ? "Tous" : "All"}
          </button>
          {genres.map((genre) => (
            <button
              type="button"
              key={genre}
              onClick={() =>
                setActiveGenre(activeGenre === genre ? null : genre)
              }
              data-ocid="films.genre.tab"
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors border ${
                activeGenre === genre
                  ? "bg-primary/20 border-gold/40 text-gold"
                  : "border-border/40 text-muted-foreground hover:text-snow hover:border-border"
              }`}
            >
              {genre}
            </button>
          ))}
        </div>
      </div>

      {/* Films grid */}
      {isLoading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {Array.from({ length: 10 }, (_, i) => `skeleton-${i}`).map((key) => (
            <div
              key={key}
              className="aspect-[2/3] rounded-xl bg-card animate-pulse"
            />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div
          className="glass-card rounded-2xl p-12 text-center"
          data-ocid="films.empty_state"
        >
          <p className="text-muted-foreground">{t("general.empty")}</p>
        </div>
      ) : (
        <div
          className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4"
          data-ocid="films.list"
        >
          {filtered.map((film, i) => (
            <FilmCard key={film.id.toString()} film={film} index={i} />
          ))}
        </div>
      )}

      {/* Genre count */}
      {filtered.length > 0 && (
        <p className="text-muted-foreground text-sm text-center mt-8">
          {language === "fr"
            ? `${filtered.length} film${filtered.length > 1 ? "s" : ""} affiché${filtered.length > 1 ? "s" : ""}`
            : `Showing ${filtered.length} film${filtered.length > 1 ? "s" : ""}`}
        </p>
      )}
    </main>
  );
}
