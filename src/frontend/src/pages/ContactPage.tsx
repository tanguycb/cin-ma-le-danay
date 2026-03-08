import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useLanguage } from "@/contexts/LanguageContext";
import { Check, Mail, MapPin, Phone, Send } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";

function MapPlaceholder() {
  const { language } = useLanguage();
  return (
    <div
      className="relative rounded-2xl overflow-hidden h-64 sm:h-80 glass-card border border-border/30"
      style={{
        background:
          "linear-gradient(145deg, oklch(0.16 0.04 240) 0%, oklch(0.12 0.025 255) 100%)",
      }}
      data-ocid="contact.map_marker"
    >
      {/* Stylized map grid */}
      <svg
        viewBox="0 0 400 300"
        className="absolute inset-0 w-full h-full opacity-30"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        {/* Grid lines */}
        {[0, 40, 80, 120, 160, 200, 240, 280, 320, 360, 400].map((x) => (
          <line
            key={`v${x}`}
            x1={x}
            y1="0"
            x2={x}
            y2="300"
            stroke="oklch(0.5 0.08 240)"
            strokeWidth="0.5"
          />
        ))}
        {[0, 40, 80, 120, 160, 200, 240, 280].map((y) => (
          <line
            key={`h${y}`}
            x1="0"
            y1={y}
            x2="400"
            y2={y}
            stroke="oklch(0.5 0.08 240)"
            strokeWidth="0.5"
          />
        ))}
        {/* Road */}
        <path
          d="M50,150 Q120,130 200,150 Q280,170 350,160"
          stroke="oklch(0.6 0.1 240)"
          strokeWidth="3"
          fill="none"
        />
        <path
          d="M200,50 Q210,100 200,150 Q190,200 200,250"
          stroke="oklch(0.55 0.08 240)"
          strokeWidth="2"
          fill="none"
        />
        {/* Mountain shapes */}
        <polygon points="80,200 140,130 200,200" fill="oklch(0.25 0.05 250)" />
        <polygon points="160,200 230,110 300,200" fill="oklch(0.22 0.04 250)" />
        <polygon
          points="120,200 140,130 160,200"
          fill="oklch(0.95 0.008 240)"
          opacity="0.4"
        />
      </svg>

      {/* Location pin */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-full">
        <div className="relative">
          <div className="w-10 h-10 bg-primary rounded-full border-4 border-snow flex items-center justify-center shadow-gold-glow">
            <MapPin className="w-5 h-5 text-primary-foreground" />
          </div>
          <div className="w-2 h-2 bg-primary rounded-full mx-auto -mt-1" />
        </div>
      </div>

      {/* Label */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 glass-card rounded-xl px-4 py-2 text-center whitespace-nowrap">
        <p className="font-semibold text-snow text-sm">Cinéma Le Danay</p>
        <p className="text-muted-foreground text-xs">La Clusaz · 1040m</p>
      </div>

      {/* Overlay text */}
      <div className="absolute top-3 right-3 text-xs text-muted-foreground">
        La Clusaz, Haute-Savoie
      </div>

      {/* Google Maps button */}
      <a
        href="https://maps.google.com/?q=Cinéma+Le+Danay+La+Clusaz"
        target="_blank"
        rel="noopener noreferrer"
        className="absolute top-3 left-3 flex items-center gap-1.5 glass-card rounded-lg px-3 py-1.5 text-xs font-medium text-snow hover:text-gold transition-colors"
        data-ocid="contact.map_marker.button"
      >
        <MapPin className="w-3 h-3" />
        {language === "fr" ? "Voir sur Google Maps" : "View on Google Maps"}
      </a>
    </div>
  );
}

export function ContactPage() {
  const { t, language } = useLanguage();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !message) return;
    // Simulate sending
    setTimeout(() => setSubmitted(true), 500);
  };

  const faqs = [
    { q: t("contact.faq.q1"), a: t("contact.faq.a1") },
    { q: t("contact.faq.q2"), a: t("contact.faq.a2") },
    { q: t("contact.faq.q3"), a: t("contact.faq.a3") },
    { q: t("contact.faq.q4"), a: t("contact.faq.a4") },
  ];

  return (
    <main
      className="container mx-auto px-4 pt-24 pb-16"
      data-ocid="contact.page"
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
            {language === "fr" ? "Nous trouver" : "Find us"}
          </span>
        </div>
        <h1 className="font-display text-4xl sm:text-5xl font-bold text-snow mb-2">
          {t("contact.title")}
        </h1>
        <p className="text-muted-foreground text-lg">{t("contact.subtitle")}</p>
      </motion.div>

      <div className="grid lg:grid-cols-2 gap-12">
        {/* Left: Map + Contact info */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
        >
          <MapPlaceholder />

          <div className="mt-6 space-y-4">
            <div className="flex items-start gap-3 glass-card rounded-xl p-4">
              <MapPin className="w-5 h-5 text-gold shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-snow">Cinéma Le Danay</p>
                <p className="text-muted-foreground text-sm">
                  {t("contact.address")}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3 glass-card rounded-xl p-4">
              <Phone className="w-5 h-5 text-gold shrink-0" />
              <a
                href="tel:0450050121"
                className="text-snow hover:text-gold transition-colors"
                data-ocid="contact.phone.link"
              >
                {t("contact.phone")}
              </a>
            </div>
            <div className="flex items-center gap-3 glass-card rounded-xl p-4">
              <Mail className="w-5 h-5 text-gold shrink-0" />
              <span className="text-muted-foreground text-sm">
                {language === "fr"
                  ? "Via le formulaire de contact"
                  : "Via the contact form below"}
              </span>
            </div>
          </div>
        </motion.div>

        {/* Right: Contact form */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
        >
          {submitted ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="glass-card rounded-2xl p-8 text-center h-full flex flex-col items-center justify-center"
              data-ocid="contact.form.success_state"
            >
              <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <Check className="w-8 h-8 text-green-400" />
              </div>
              <h2 className="font-display text-2xl font-bold text-snow mb-2">
                {t("contact.success")}
              </h2>
              <p className="text-muted-foreground">
                {language === "fr"
                  ? "Nous vous répondrons dans les meilleurs délais."
                  : "We will get back to you as soon as possible."}
              </p>
              <Button
                className="mt-6 bg-primary text-primary-foreground"
                onClick={() => {
                  setSubmitted(false);
                  setName("");
                  setEmail("");
                  setMessage("");
                }}
                data-ocid="contact.form.reset.button"
              >
                {language === "fr" ? "Nouveau message" : "New message"}
              </Button>
            </motion.div>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="glass-card rounded-2xl p-6 space-y-4"
              data-ocid="contact.form.panel"
            >
              <h2 className="font-display text-xl font-semibold text-snow mb-2">
                {language === "fr" ? "Envoyer un message" : "Send a message"}
              </h2>

              <div>
                <Label
                  htmlFor="contact-name"
                  className="text-ice/80 text-sm mb-1.5 block"
                >
                  {t("contact.name")}
                </Label>
                <Input
                  id="contact-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={language === "fr" ? "Votre nom" : "Your name"}
                  className="bg-card border-border/50 text-snow"
                  autoComplete="name"
                  required
                  data-ocid="contact.name.input"
                />
              </div>

              <div>
                <Label
                  htmlFor="contact-email"
                  className="text-ice/80 text-sm mb-1.5 block"
                >
                  {t("contact.email")}
                </Label>
                <Input
                  id="contact-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={
                    language === "fr" ? "votre@email.fr" : "your@email.com"
                  }
                  className="bg-card border-border/50 text-snow"
                  autoComplete="email"
                  required
                  data-ocid="contact.email.input"
                />
              </div>

              <div>
                <Label
                  htmlFor="contact-message"
                  className="text-ice/80 text-sm mb-1.5 block"
                >
                  {t("contact.message")}
                </Label>
                <Textarea
                  id="contact-message"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder={
                    language === "fr" ? "Votre message..." : "Your message..."
                  }
                  className="bg-card border-border/50 text-snow min-h-32 resize-none"
                  required
                  data-ocid="contact.message.textarea"
                />
              </div>

              <Button
                type="submit"
                className="w-full bg-primary text-primary-foreground hover:bg-primary/90 shadow-gold-glow font-semibold"
                data-ocid="contact.form.submit_button"
              >
                <Send className="w-4 h-4 mr-2" />
                {t("contact.send")}
              </Button>
            </form>
          )}
        </motion.div>
      </div>

      {/* FAQ */}
      <motion.section
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
        className="mt-16"
        data-ocid="contact.faq.section"
      >
        <h2 className="font-display text-3xl font-bold text-snow mb-6">
          {t("contact.faq.title")}
        </h2>
        <Accordion type="single" collapsible className="space-y-3">
          {faqs.map((faq, i) => (
            <AccordionItem
              // biome-ignore lint/suspicious/noArrayIndexKey: static FAQ list
              key={i}
              value={`faq-${i}`}
              className="glass-card rounded-xl border border-border/30 px-4 overflow-hidden"
              data-ocid={`contact.faq.item.${i + 1}`}
            >
              <AccordionTrigger
                className="text-snow hover:text-gold transition-colors py-4 text-left"
                data-ocid={`contact.faq.item.${i + 1}.toggle`}
              >
                {faq.q}
              </AccordionTrigger>
              <AccordionContent className="text-ice/80 pb-4">
                {faq.a}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </motion.section>
    </main>
  );
}
