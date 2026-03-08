import { Button } from "@/components/ui/button";
import { useLanguage } from "@/contexts/LanguageContext";
import { Link } from "@tanstack/react-router";
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle,
  Clock,
  Mail,
  Phone,
  Users,
} from "lucide-react";
import { motion } from "motion/react";

const FR_CONTENT = {
  title: "Politique d'annulation et de remboursement",
  subtitle: "Cinéma Le Danay — La Clusaz",
  sections: [
    {
      icon: CheckCircle,
      color: "text-green-400",
      bg: "bg-green-500/10 border-green-500/20",
      heading: "Annulation avant 24h — Remboursement intégral",
      body: "Les réservations peuvent être annulées jusqu'à 24 heures avant la séance pour un remboursement complet. Le remboursement sera effectué sur le moyen de paiement utilisé lors de la réservation, dans un délai de 5 à 10 jours ouvrés.",
    },
    {
      icon: Clock,
      color: "text-amber-400",
      bg: "bg-amber-500/10 border-amber-500/20",
      heading: "Annulation entre 24h et 1h avant la séance — Avoir",
      body: "En cas d'annulation entre 24 heures et 1 heure avant la séance, un avoir d'une valeur équivalente au montant payé, valable 6 mois, vous sera proposé. Cet avoir peut être utilisé pour toute réservation future au Cinéma Le Danay.",
    },
    {
      icon: AlertTriangle,
      color: "text-red-400",
      bg: "bg-destructive/10 border-destructive/20",
      heading: "Annulation de dernière minute — Aucun remboursement",
      body: "Aucun remboursement ni avoir ne sera accordé pour les annulations effectuées moins d'1 heure avant la séance ou en cas de non-présentation (no-show). Nous vous recommandons de contacter le cinéma le plus tôt possible en cas d'imprévu.",
    },
    {
      icon: CheckCircle,
      color: "text-blue-400",
      bg: "bg-blue-500/10 border-blue-500/20",
      heading: "Conditions météorologiques exceptionnelles",
      body: "En cas d'intempéries exceptionnelles entraînant la fermeture du domaine skiable de La Clusaz pour des raisons de sécurité, le cinéma pourra annuler une séance. Dans ce cas, une séance de remplacement ou un remboursement intégral sera proposé à tous les réservants.",
    },
    {
      icon: Users,
      color: "text-purple-400",
      bg: "bg-purple-500/10 border-purple-500/20",
      heading: "Billets de groupe (10 personnes et plus)",
      body: "Les réservations de groupe (10 personnes et plus) sont soumises à des conditions spécifiques qui peuvent différer de la politique standard. Veuillez nous contacter directement pour obtenir un devis et connaître les modalités d'annulation applicables à votre groupe.",
    },
  ],
  contact: {
    heading: "Contact",
    body: "Pour toute demande d'annulation ou question relative à cette politique, contactez-nous :",
    email: "contact@cinema-ledanay.fr",
    phone: "+33 (0)4 50 05 01 21",
    note: "Notre équipe est disponible du mardi au dimanche, de 16h à 22h.",
  },
  backLabel: "Retour",
};

const EN_CONTENT = {
  title: "Cancellation & Refund Policy",
  subtitle: "Cinéma Le Danay — La Clusaz",
  sections: [
    {
      icon: CheckCircle,
      color: "text-green-400",
      bg: "bg-green-500/10 border-green-500/20",
      heading: "Cancellation before 24h — Full refund",
      body: "Reservations can be cancelled up to 24 hours before the screening for a full refund. The refund will be processed to the original payment method within 5 to 10 business days.",
    },
    {
      icon: Clock,
      color: "text-amber-400",
      bg: "bg-amber-500/10 border-amber-500/20",
      heading: "Cancellation between 24h and 1h before — Credit voucher",
      body: "In the event of a cancellation between 24 hours and 1 hour before the screening, a credit voucher of equivalent value, valid for 6 months, will be offered. This credit can be used for any future booking at Cinéma Le Danay.",
    },
    {
      icon: AlertTriangle,
      color: "text-red-400",
      bg: "bg-destructive/10 border-destructive/20",
      heading: "Last-minute cancellation — No refund",
      body: "No refund or credit will be given for cancellations made less than 1 hour before the screening or in cases of no-show. We recommend contacting the cinema as early as possible in case of unforeseen circumstances.",
    },
    {
      icon: CheckCircle,
      color: "text-blue-400",
      bg: "bg-blue-500/10 border-blue-500/20",
      heading: "Exceptional weather conditions",
      body: "In the event of exceptional weather conditions causing the closure of the La Clusaz ski resort for safety reasons, the cinema may cancel a screening. In this case, a replacement screening or a full refund will be offered to all ticket holders.",
    },
    {
      icon: Users,
      color: "text-purple-400",
      bg: "bg-purple-500/10 border-purple-500/20",
      heading: "Group bookings (10 people or more)",
      body: "Group reservations (10 people or more) are subject to specific conditions that may differ from the standard policy. Please contact us directly to receive a quote and learn about the cancellation terms applicable to your group.",
    },
  ],
  contact: {
    heading: "Contact",
    body: "For any cancellation request or questions regarding this policy, please contact us:",
    email: "contact@cinema-ledanay.fr",
    phone: "+33 (0)4 50 05 01 21",
    note: "Our team is available Tuesday through Sunday, from 4pm to 10pm.",
  },
  backLabel: "Back",
};

export function CancellationPolicyPage() {
  const { language } = useLanguage();
  const content = language === "fr" ? FR_CONTENT : EN_CONTENT;

  return (
    <main
      className="container mx-auto px-4 pt-24 pb-16 max-w-3xl"
      data-ocid="cancellation.page"
    >
      {/* Back */}
      <Link to="/" data-ocid="cancellation.back.link">
        <Button
          variant="ghost"
          className="text-muted-foreground hover:text-gold mb-8 -ml-2"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          {content.backLabel}
        </Button>
      </Link>

      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-10"
      >
        <p className="text-gold text-sm font-medium tracking-wider uppercase mb-2">
          {content.subtitle}
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-snow leading-tight">
          {content.title}
        </h1>
      </motion.div>

      {/* Policy sections */}
      <div className="space-y-4 mb-10">
        {content.sections.map((section, sectionIdx) => {
          const Icon = section.icon;
          return (
            <motion.div
              key={section.heading}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: sectionIdx * 0.07 }}
              className={`glass-card rounded-2xl p-6 border ${section.bg}`}
            >
              <div className="flex items-start gap-4">
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${section.bg}`}
                >
                  <Icon className={`w-5 h-5 ${section.color}`} />
                </div>
                <div>
                  <h2 className="font-semibold text-snow mb-2 leading-snug">
                    {section.heading}
                  </h2>
                  <p className="text-ice/70 text-sm leading-relaxed">
                    {section.body}
                  </p>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Contact section */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="glass-card rounded-2xl p-6 border border-border/30"
      >
        <h2 className="font-display text-xl font-semibold text-snow mb-2">
          {content.contact.heading}
        </h2>
        <p className="text-muted-foreground text-sm mb-4">
          {content.contact.body}
        </p>
        <div className="space-y-2">
          <a
            href={`mailto:${content.contact.email}`}
            className="flex items-center gap-3 text-sm text-ice/80 hover:text-gold transition-colors group"
          >
            <div className="w-8 h-8 rounded-lg bg-gold/10 flex items-center justify-center group-hover:bg-gold/20 transition-colors">
              <Mail className="w-4 h-4 text-gold" />
            </div>
            {content.contact.email}
          </a>
          <a
            href={`tel:${content.contact.phone.replace(/\s/g, "")}`}
            className="flex items-center gap-3 text-sm text-ice/80 hover:text-gold transition-colors group"
          >
            <div className="w-8 h-8 rounded-lg bg-gold/10 flex items-center justify-center group-hover:bg-gold/20 transition-colors">
              <Phone className="w-4 h-4 text-gold" />
            </div>
            {content.contact.phone}
          </a>
        </div>
        <p className="text-muted-foreground text-xs mt-4 italic">
          {content.contact.note}
        </p>
      </motion.div>
    </main>
  );
}
