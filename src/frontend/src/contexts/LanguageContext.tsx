import type React from "react";
import { createContext, useContext, useEffect, useState } from "react";

export type Language = "fr" | "en";

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const translations = {
  fr: {
    // Navigation
    "nav.home": "Accueil",
    "nav.programme": "Programme",
    "nav.films": "Films",
    "nav.events": "Événements",
    "nav.about": "À propos",
    "nav.contact": "Contact",
    "nav.admin": "Admin",
    "nav.login": "Connexion",
    "nav.logout": "Déconnexion",

    // Homepage
    "home.tagline": "La Clusaz · Alpes Françaises",
    "home.subtitle": "Votre cinéma de montagne en plein cœur des Alpes",
    "home.today": "Aujourd'hui",
    "home.tomorrow": "Demain",
    "home.showtimes": "Les Séances",
    "home.films.title": "À l'Affiche",
    "home.films.subtitle": "Découvrez notre programmation",
    "home.weather.bad": "Parfait pour le cinéma !",
    "home.weather.snow": "❄️ Journée ski !",
    "home.book": "Réserver",
    "home.more": "Voir plus",
    "home.no.screenings": "Pas de séances ce jour",

    // Programme
    "programme.title": "Programme",
    "programme.subtitle": "Mars & Avril 2026",
    "programme.closed": "Fermeture",
    "programme.special": "Événement spécial",
    "programme.filter.all": "Tout",
    "programme.filter.films": "Films",
    "programme.filter.events": "Événements",

    // Film detail
    "film.duration": "Durée",
    "film.genre": "Genre",
    "film.synopsis": "Synopsis",
    "film.cast": "Distribution",
    "film.trailer": "Bande-annonce",
    "film.screenings": "Prochaines séances",
    "film.back": "Retour aux films",
    "film.minutes": "min",

    // Booking
    "booking.title": "Réservation",
    "booking.step1": "Sélection des sièges",
    "booking.step2": "Type de billets",
    "booking.step3": "Vos coordonnées",
    "booking.step4": "Paiement",
    "booking.seat.available": "Disponible",
    "booking.seat.occupied": "Occupé",
    "booking.seat.selected": "Sélectionné",
    "booking.ticket.adult": "Adulte",
    "booking.ticket.child": "Enfant (-14 ans)",
    "booking.ticket.pass": "Carte 10 places",
    "booking.total": "Total",
    "booking.name": "Nom complet",
    "booking.email": "Adresse e-mail",
    "booking.next": "Continuer",
    "booking.back": "Retour",
    "booking.confirm": "Confirmer la réservation",
    "booking.payment.stripe": "Payer en ligne",
    "booking.payment.unavailable": "Paiement bientôt disponible",
    "booking.success.title": "Réservation confirmée !",
    "booking.success.subtitle": "Votre réservation a été enregistrée.",
    "booking.select.seats": "Veuillez sélectionner vos sièges",
    "booking.row": "Rangée",
    "booking.screen": "ÉCRAN",
    "booking.seats.selected": "siège(s) sélectionné(s)",
    "booking.film": "Film",
    "booking.date": "Date",
    "booking.time": "Heure",

    // Events
    "events.title": "Événements",
    "events.subtitle": "Concerts, débats et projections spéciales",
    "events.free": "GRATUIT",
    "events.book": "Réserver",
    "events.audience": "Public",
    "events.more": "En savoir plus",
    "events.empty": "Aucun événement à venir",

    // About
    "about.title": "À propos",
    "about.subtitle": "Le cinéma du village alpin",
    "about.history.title": "Notre histoire",
    "about.history.text":
      "Cinéma Le Danay est le cinéma de La Clusaz, niché au cœur des Alpes françaises. Récemment repris par la Commune de La Clusaz, il incarne l'ambition culturelle d'une station qui dépasse le simple domaine skiable. Depuis sa reprise, le cinéma s'est engagé dans une programmation riche, mêlant films grand public, cinéma d'auteur, événements culturels et animations pour toute la famille.",
    "about.facilities.title": "Les équipements",
    "about.facilities.screen": "Écran numérique haute définition",
    "about.facilities.sound": "Son Dolby numérique",
    "about.facilities.capacity": "80 places assises",
    "about.facilities.accessibility":
      "Accessible aux personnes à mobilité réduite",
    "about.team.title": "L'équipe",
    "about.vision.title": "Notre vision",
    "about.vision.text":
      "Avec l'ambition 2027 de devenir un véritable pôle culturel, Cinéma Le Danay prépare l'accueil de concerts, de pièces de théâtre et d'expositions. Le cinéma est pensé comme un espace vivant, à l'image de la montagne : en perpétuelle transformation, toujours surprenant.",

    // Contact
    "contact.title": "Contact",
    "contact.subtitle": "Nous sommes à votre écoute",
    "contact.address": "La Clusaz, Haute-Savoie, France",
    "contact.phone": "04 50 05 01 21",
    "contact.name": "Votre nom",
    "contact.email": "Votre e-mail",
    "contact.message": "Votre message",
    "contact.send": "Envoyer le message",
    "contact.success": "Message envoyé avec succès !",
    "contact.faq.title": "Questions fréquentes",
    "contact.faq.q1": "Quels sont les tarifs ?",
    "contact.faq.a1":
      "Adulte : 9,90 € · Enfant (-14 ans) : 6,00 € · Carte 10 places : 75,00 €",
    "contact.faq.q2": "Quelle est la politique météo ?",
    "contact.faq.a2":
      "En cas de météo favorable (beau temps et ensoleillement), les séances peuvent être ajustées ou annulées. Consultez notre site ou appelez-nous pour vous renseigner.",
    "contact.faq.q3": "Quand est ouvert le cinéma ?",
    "contact.faq.a3":
      "Le cinéma est ouvert tous les jours sauf le lundi. Les séances ont lieu à 17h30 et 21h00.",
    "contact.faq.q4": "Le cinéma est-il accessible ?",
    "contact.faq.a4":
      "Oui, Cinéma Le Danay est entièrement accessible aux personnes à mobilité réduite.",

    // Admin
    "admin.title": "Administration",
    "admin.films": "Films",
    "admin.screenings": "Séances",
    "admin.events": "Événements",
    "admin.news": "Actualités",
    "admin.add": "Ajouter",
    "admin.edit": "Modifier",
    "admin.delete": "Supprimer",
    "admin.save": "Enregistrer",
    "admin.cancel": "Annuler",
    "admin.confirm.delete": "Êtes-vous sûr de vouloir supprimer cet élément ?",
    "admin.login.title": "Accès administrateur",
    "admin.login.button": "Se connecter avec Internet Identity",
    "admin.login.subtitle": "Réservé au personnel autorisé",
    "admin.not.admin":
      "Accès refusé. Vous n'avez pas les droits administrateur.",
    "admin.film.title": "Titre",
    "admin.film.originalTitle": "Titre original",
    "admin.film.synopsis": "Synopsis",
    "admin.film.genre": "Genre",
    "admin.film.duration": "Durée (min)",
    "admin.film.trailer": "URL Bande-annonce",
    "admin.film.poster": "URL Affiche",
    "admin.film.active": "Film actif",
    "admin.screening.film": "Film",
    "admin.screening.date": "Date",
    "admin.screening.time": "Heure",
    "admin.screening.special": "Événement spécial",
    "admin.screening.note": "Note",
    "admin.event.title": "Titre",
    "admin.event.description": "Description",
    "admin.event.date": "Date",
    "admin.event.time": "Heure",
    "admin.event.free": "Gratuit",
    "admin.event.audience": "Public",
    "admin.news.title": "Titre",
    "admin.news.body": "Contenu",
    "admin.news.published": "Publié",

    // General
    "general.loading": "Chargement...",
    "general.error": "Une erreur est survenue",
    "general.empty": "Aucun résultat",
    "general.close": "Fermer",
    "general.minutes": "min",
    "general.free": "Gratuit",
    "general.back": "Retour",
  },
  en: {
    // Navigation
    "nav.home": "Home",
    "nav.programme": "Programme",
    "nav.films": "Films",
    "nav.events": "Events",
    "nav.about": "About",
    "nav.contact": "Contact",
    "nav.admin": "Admin",
    "nav.login": "Login",
    "nav.logout": "Logout",

    // Homepage
    "home.tagline": "La Clusaz · French Alps",
    "home.subtitle": "Your mountain cinema in the heart of the Alps",
    "home.today": "Today",
    "home.tomorrow": "Tomorrow",
    "home.showtimes": "Showtimes",
    "home.films.title": "Now Showing",
    "home.films.subtitle": "Discover our programme",
    "home.weather.bad": "Perfect for cinema!",
    "home.weather.snow": "❄️ Ski day!",
    "home.book": "Book",
    "home.more": "See more",
    "home.no.screenings": "No screenings today",

    // Programme
    "programme.title": "Programme",
    "programme.subtitle": "March & April 2026",
    "programme.closed": "Closed",
    "programme.special": "Special Event",
    "programme.filter.all": "All",
    "programme.filter.films": "Films",
    "programme.filter.events": "Events",

    // Film detail
    "film.duration": "Duration",
    "film.genre": "Genre",
    "film.synopsis": "Synopsis",
    "film.cast": "Cast",
    "film.trailer": "Trailer",
    "film.screenings": "Upcoming screenings",
    "film.back": "Back to films",
    "film.minutes": "min",

    // Booking
    "booking.title": "Booking",
    "booking.step1": "Seat Selection",
    "booking.step2": "Ticket Types",
    "booking.step3": "Your Details",
    "booking.step4": "Payment",
    "booking.seat.available": "Available",
    "booking.seat.occupied": "Occupied",
    "booking.seat.selected": "Selected",
    "booking.ticket.adult": "Adult",
    "booking.ticket.child": "Child (under 14)",
    "booking.ticket.pass": "10-visit pass",
    "booking.total": "Total",
    "booking.name": "Full name",
    "booking.email": "Email address",
    "booking.next": "Continue",
    "booking.back": "Back",
    "booking.confirm": "Confirm booking",
    "booking.payment.stripe": "Pay online",
    "booking.payment.unavailable": "Payment coming soon",
    "booking.success.title": "Booking confirmed!",
    "booking.success.subtitle": "Your booking has been recorded.",
    "booking.select.seats": "Please select your seats",
    "booking.row": "Row",
    "booking.screen": "SCREEN",
    "booking.seats.selected": "seat(s) selected",
    "booking.film": "Film",
    "booking.date": "Date",
    "booking.time": "Time",

    // Events
    "events.title": "Events",
    "events.subtitle": "Concerts, debates and special screenings",
    "events.free": "FREE",
    "events.book": "Book",
    "events.audience": "Audience",
    "events.more": "Learn more",
    "events.empty": "No upcoming events",

    // About
    "about.title": "About",
    "about.subtitle": "The alpine village cinema",
    "about.history.title": "Our history",
    "about.history.text":
      "Cinéma Le Danay is the cinema of La Clusaz, nestled in the heart of the French Alps. Recently taken over by the Municipality of La Clusaz, it embodies the cultural ambition of a resort that goes beyond just a ski area. Since its takeover, the cinema has committed to a rich programme combining mainstream films, arthouse cinema, cultural events and family entertainment.",
    "about.facilities.title": "Facilities",
    "about.facilities.screen": "High-definition digital screen",
    "about.facilities.sound": "Dolby digital sound",
    "about.facilities.capacity": "80 seats",
    "about.facilities.accessibility": "Wheelchair accessible",
    "about.team.title": "Our team",
    "about.vision.title": "Our vision",
    "about.vision.text":
      "With the 2027 ambition to become a true cultural hub, Cinéma Le Danay is preparing to host concerts, theatre performances and exhibitions. The cinema is envisioned as a living space, like the mountain: constantly evolving, always surprising.",

    // Contact
    "contact.title": "Contact",
    "contact.subtitle": "We're here for you",
    "contact.address": "La Clusaz, Haute-Savoie, France",
    "contact.phone": "04 50 05 01 21",
    "contact.name": "Your name",
    "contact.email": "Your email",
    "contact.message": "Your message",
    "contact.send": "Send message",
    "contact.success": "Message sent successfully!",
    "contact.faq.title": "Frequently Asked Questions",
    "contact.faq.q1": "What are the ticket prices?",
    "contact.faq.a1":
      "Adult: €9.90 · Child (under 14): €6.00 · 10-visit pass: €75.00",
    "contact.faq.q2": "What is the weather policy?",
    "contact.faq.a2":
      "In case of good weather (sunshine), screenings may be adjusted or cancelled. Check our website or call us for updates.",
    "contact.faq.q3": "When is the cinema open?",
    "contact.faq.a3":
      "The cinema is open every day except Monday. Screenings are at 5:30 PM and 9:00 PM.",
    "contact.faq.q4": "Is the cinema accessible?",
    "contact.faq.a4": "Yes, Cinéma Le Danay is fully wheelchair accessible.",

    // Admin
    "admin.title": "Administration",
    "admin.films": "Films",
    "admin.screenings": "Screenings",
    "admin.events": "Events",
    "admin.news": "News",
    "admin.add": "Add",
    "admin.edit": "Edit",
    "admin.delete": "Delete",
    "admin.save": "Save",
    "admin.cancel": "Cancel",
    "admin.confirm.delete": "Are you sure you want to delete this item?",
    "admin.login.title": "Admin Access",
    "admin.login.button": "Login with Internet Identity",
    "admin.login.subtitle": "Restricted to authorized staff only",
    "admin.not.admin": "Access denied. You don't have admin rights.",
    "admin.film.title": "Title",
    "admin.film.originalTitle": "Original title",
    "admin.film.synopsis": "Synopsis",
    "admin.film.genre": "Genre",
    "admin.film.duration": "Duration (min)",
    "admin.film.trailer": "Trailer URL",
    "admin.film.poster": "Poster URL",
    "admin.film.active": "Active film",
    "admin.screening.film": "Film",
    "admin.screening.date": "Date",
    "admin.screening.time": "Time",
    "admin.screening.special": "Special event",
    "admin.screening.note": "Note",
    "admin.event.title": "Title",
    "admin.event.description": "Description",
    "admin.event.date": "Date",
    "admin.event.time": "Time",
    "admin.event.free": "Free",
    "admin.event.audience": "Audience",
    "admin.news.title": "Title",
    "admin.news.body": "Content",
    "admin.news.published": "Published",

    // General
    "general.loading": "Loading...",
    "general.error": "An error occurred",
    "general.empty": "No results",
    "general.close": "Close",
    "general.minutes": "min",
    "general.free": "Free",
    "general.back": "Back",
  },
} as const;

type TranslationKey = keyof typeof translations.fr;

const LanguageContext = createContext<LanguageContextType | undefined>(
  undefined,
);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>(() => {
    const stored = localStorage.getItem("cinema-language");
    return stored === "en" || stored === "fr" ? stored : "fr";
  });

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem("cinema-language", lang);
  };

  const t = (key: string): string => {
    const dict = translations[language] as Record<string, string>;
    return dict[key as TranslationKey] ?? key;
  };

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context)
    throw new Error("useLanguage must be used within LanguageProvider");
  return context;
}
