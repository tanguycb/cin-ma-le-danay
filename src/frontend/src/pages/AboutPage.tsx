import { MountainIcon } from "@/components/cinema/MountainSVG";
import { useLanguage } from "@/contexts/LanguageContext";
import {
  Accessibility,
  Building2,
  Mountain,
  Star,
  Tv,
  Users,
  Volume2,
} from "lucide-react";
import { motion } from "motion/react";

const facilities = [
  {
    icon: Tv,
    keyFr: "about.facilities.screen",
    keyEn: "about.facilities.screen",
  },
  {
    icon: Volume2,
    keyFr: "about.facilities.sound",
    keyEn: "about.facilities.sound",
  },
  {
    icon: Users,
    keyFr: "about.facilities.capacity",
    keyEn: "about.facilities.capacity",
  },
  {
    icon: Accessibility,
    keyFr: "about.facilities.accessibility",
    keyEn: "about.facilities.accessibility",
  },
];

export function AboutPage() {
  const { t, language } = useLanguage();

  return (
    <main data-ocid="about.page">
      {/* Hero section */}
      <section className="relative pt-32 pb-20 overflow-hidden hero-bg">
        <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-background to-transparent" />
        <div className="container mx-auto px-4 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="max-w-2xl"
          >
            <div className="flex items-center gap-2 mb-3">
              <div className="w-6 h-0.5 bg-gold" />
              <span className="text-gold text-sm font-medium tracking-widest uppercase">
                Cinéma Le Danay
              </span>
            </div>
            <h1 className="font-display text-5xl sm:text-6xl font-bold text-snow mb-4">
              {t("about.title")}
            </h1>
            <p className="text-ice/80 text-xl">{t("about.subtitle")}</p>
          </motion.div>
        </div>
      </section>

      <div className="container mx-auto px-4 py-16 space-y-16">
        {/* History */}
        <motion.section
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          data-ocid="about.history.section"
        >
          <div className="grid md:grid-cols-2 gap-8 items-center">
            <div>
              <h2 className="font-display text-3xl font-bold text-snow mb-4">
                {t("about.history.title")}
              </h2>
              <p className="text-ice/80 leading-relaxed text-lg">
                {t("about.history.text")}
              </p>
            </div>
            <div className="relative">
              <div className="glass-card rounded-2xl p-8 text-center">
                <MountainIcon className="w-24 h-16 text-gold mx-auto mb-4" />
                <p className="text-snow font-display text-xl font-semibold">
                  La Clusaz
                </p>
                <p className="text-muted-foreground text-sm">
                  Haute-Savoie · 1040m
                </p>
                <div className="mt-4 flex items-center justify-center gap-2">
                  <Mountain className="w-4 h-4 text-gold" />
                  <span className="text-gold text-sm font-medium">
                    {language === "fr"
                      ? "Commune de La Clusaz"
                      : "Municipality of La Clusaz"}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </motion.section>

        {/* Facilities */}
        <motion.section
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          data-ocid="about.facilities.section"
        >
          <h2 className="font-display text-3xl font-bold text-snow mb-8">
            {t("about.facilities.title")}
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {facilities.map((facility, i) => {
              const Icon = facility.icon;
              return (
                <motion.div
                  // biome-ignore lint/suspicious/noArrayIndexKey: static facilities list
                  key={i}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  className="glass-card rounded-xl p-6 text-center"
                >
                  <div className="w-12 h-12 bg-primary/20 rounded-xl flex items-center justify-center mx-auto mb-3">
                    <Icon className="w-6 h-6 text-gold" />
                  </div>
                  <p className="text-snow font-medium text-sm">
                    {t(facility.keyFr)}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </motion.section>

        {/* Vision 2027 */}
        <motion.section
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="glass-card rounded-2xl p-8 border border-gold/20"
          data-ocid="about.vision.section"
        >
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 bg-primary/20 rounded-xl flex items-center justify-center shrink-0">
              <Star className="w-6 h-6 text-gold" />
            </div>
            <div>
              <h2 className="font-display text-2xl font-bold text-snow mb-3">
                {t("about.vision.title")}
              </h2>
              <p className="text-ice/80 leading-relaxed">
                {t("about.vision.text")}
              </p>
              <div className="mt-4 inline-flex items-center gap-2 bg-gold/10 border border-gold/20 rounded-lg px-4 py-2">
                <span className="text-gold font-bold">2027</span>
                <span className="text-ice/70 text-sm">
                  {language === "fr"
                    ? "Pôle culturel · Concerts · Théâtre · Expositions"
                    : "Cultural hub · Concerts · Theatre · Exhibitions"}
                </span>
              </div>
            </div>
          </div>
        </motion.section>

        {/* Team */}
        <motion.section
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          data-ocid="about.team.section"
        >
          <h2 className="font-display text-3xl font-bold text-snow mb-8">
            {t("about.team.title")}
          </h2>
          <div className="grid sm:grid-cols-3 gap-6">
            {[
              {
                role: language === "fr" ? "Direction" : "Management",
                name:
                  language === "fr"
                    ? "Commune de La Clusaz"
                    : "Municipality of La Clusaz",
                desc:
                  language === "fr" ? "Reprise en 2024" : "Took over in 2024",
              },
              {
                role: language === "fr" ? "Programmation" : "Programming",
                name: language === "fr" ? "Équipe cinéma" : "Cinema team",
                desc:
                  language === "fr"
                    ? "Sélection artistique"
                    : "Artistic selection",
              },
              {
                role: language === "fr" ? "Accueil" : "Reception",
                name: language === "fr" ? "L'équipe du Danay" : "Le Danay team",
                desc: language === "fr" ? "À votre service" : "At your service",
              },
            ].map((member, i) => (
              <motion.div
                // biome-ignore lint/suspicious/noArrayIndexKey: static team members
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="glass-card rounded-xl p-6"
              >
                <div className="w-12 h-12 bg-primary/20 rounded-full flex items-center justify-center mb-3">
                  <Building2 className="w-6 h-6 text-gold" />
                </div>
                <p className="text-xs text-gold uppercase tracking-wider mb-1">
                  {member.role}
                </p>
                <p className="font-semibold text-snow">{member.name}</p>
                <p className="text-muted-foreground text-sm mt-1">
                  {member.desc}
                </p>
              </motion.div>
            ))}
          </div>
        </motion.section>
      </div>
    </main>
  );
}
