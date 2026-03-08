import type { Type__3 as Event } from "@/backend.d";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useLanguage } from "@/contexts/LanguageContext";
import { SEED_EVENTS } from "@/data/seedData";
import { useUpcomingEvents } from "@/hooks/useQueries";
import { Calendar, Clock, MessageSquare, Music, Users } from "lucide-react";
import { motion } from "motion/react";

function formatDate(dateStr: string, lang: string): string {
  const date = new Date(`${dateStr}T00:00:00`);
  return date.toLocaleDateString(lang === "fr" ? "fr-FR" : "en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function EventIcon({ title }: { title: string }) {
  const lower = title.toLowerCase();
  if (lower.includes("concert") || lower.includes("musique")) {
    return <Music className="w-6 h-6" />;
  }
  if (lower.includes("débat") || lower.includes("debate")) {
    return <MessageSquare className="w-6 h-6" />;
  }
  return <Calendar className="w-6 h-6" />;
}

function EventCard({ event, index }: { event: Event; index: number }) {
  const { t, language } = useLanguage();

  const isSpecial =
    event.title.toLowerCase().includes("nuages") ||
    event.title.toLowerCase().includes("pari");

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.1, duration: 0.5 }}
      data-ocid={`events.item.${index + 1}`}
    >
      <div
        className={`glass-card rounded-2xl overflow-hidden group hover:shadow-card-hover transition-all duration-300 ${
          isSpecial ? "ring-1 ring-gold/30" : ""
        }`}
      >
        {/* Color band based on event type */}
        <div
          className={`h-1.5 ${
            event.title.toLowerCase().includes("nuages")
              ? "bg-gradient-to-r from-blue-400 via-purple-500 to-pink-400"
              : event.title.toLowerCase().includes("pari")
                ? "bg-gradient-to-r from-green-400 via-emerald-500 to-teal-400"
                : "bg-gradient-to-r from-gold via-amber-400 to-gold"
          }`}
        />

        <div className="p-6">
          {/* Header */}
          <div className="flex items-start justify-between gap-4 mb-4">
            <div
              className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${
                event.isFree
                  ? "bg-green-500/20 text-green-300"
                  : "bg-primary/20 text-gold"
              }`}
            >
              <EventIcon title={event.title} />
            </div>

            <div className="flex flex-col items-end gap-1.5">
              {event.isFree && (
                <Badge className="bg-green-500/20 text-green-300 border-green-400/30 font-bold">
                  {t("events.free")}
                </Badge>
              )}
              {isSpecial && (
                <Badge className="bg-gold/20 text-gold border-gold/30 text-xs">
                  ★ {language === "fr" ? "Événement phare" : "Featured"}
                </Badge>
              )}
            </div>
          </div>

          <h3 className="font-display text-xl font-bold text-snow mb-2 group-hover:text-gold transition-colors">
            {event.title}
          </h3>

          <p className="text-muted-foreground text-sm leading-relaxed mb-4">
            {event.description}
          </p>

          {/* Meta */}
          <div className="flex flex-wrap gap-3 text-sm">
            <div className="flex items-center gap-1.5 text-ice/70">
              <Calendar className="w-4 h-4 text-gold" />
              <span className="capitalize">
                {formatDate(event.date, language)}
              </span>
            </div>
            <div className="flex items-center gap-1.5 text-ice/70">
              <Clock className="w-4 h-4 text-gold" />
              <span className="font-bold text-gold">{event.time}</span>
            </div>
            {event.targetAudience && (
              <div className="flex items-center gap-1.5 text-ice/70">
                <Users className="w-4 h-4 text-gold" />
                <span>{event.targetAudience}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export function EventsPage() {
  const { t, language } = useLanguage();
  const { data: events, isLoading } = useUpcomingEvents();

  const allEvents = events ?? SEED_EVENTS;

  return (
    <main
      className="container mx-auto px-4 pt-24 pb-16"
      data-ocid="events.page"
    >
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-10"
      >
        <div className="flex items-center gap-2 mb-2">
          <div className="w-6 h-0.5 bg-gold" />
          <span className="text-gold text-sm font-medium tracking-widest uppercase">
            {language === "fr" ? "Agenda culturel" : "Cultural agenda"}
          </span>
        </div>
        <h1 className="font-display text-4xl sm:text-5xl font-bold text-snow mb-2">
          {t("events.title")}
        </h1>
        <p className="text-muted-foreground text-lg">{t("events.subtitle")}</p>
      </motion.div>

      {/* Featured events highlight */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="glass-card rounded-2xl p-6 mb-10 border border-gold/20"
      >
        <h2 className="font-display text-xl font-semibold text-snow mb-4">
          ✨{" "}
          {language === "fr"
            ? "Événements gratuits à ne pas manquer"
            : "Free events not to be missed"}
        </h2>
        <div className="grid sm:grid-cols-2 gap-4">
          <div className="flex items-start gap-3">
            <Music className="w-5 h-5 text-gold mt-0.5 shrink-0" />
            <div>
              <p className="font-semibold text-snow">Nuages — Ciné-concert</p>
              <p className="text-muted-foreground text-sm">
                {language === "fr"
                  ? "13 mars 2026 · 18h00 · 0-3 ans & familles"
                  : "March 13, 2026 · 6:00 PM · 0-3 years & families"}
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <MessageSquare className="w-5 h-5 text-gold mt-0.5 shrink-0" />
            <div>
              <p className="font-semibold text-snow">Le Pari — Ciné-débat</p>
              <p className="text-muted-foreground text-sm">
                {language === "fr"
                  ? "24 mars 2026 · 19h30 · Tout public"
                  : "March 24, 2026 · 7:30 PM · All ages"}
              </p>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Events grid */}
      {isLoading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-64 rounded-2xl" />
          ))}
        </div>
      ) : allEvents.length === 0 ? (
        <div
          className="glass-card rounded-2xl p-12 text-center"
          data-ocid="events.empty_state"
        >
          <p className="text-muted-foreground">{t("events.empty")}</p>
        </div>
      ) : (
        <div
          className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6"
          data-ocid="events.list"
        >
          {allEvents.map((event, i) => (
            <EventCard key={event.id.toString()} event={event} index={i} />
          ))}
        </div>
      )}
    </main>
  );
}
