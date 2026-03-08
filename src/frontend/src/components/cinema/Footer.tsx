import { useLanguage } from "@/contexts/LanguageContext";
import { Link } from "@tanstack/react-router";
import { Heart, MapPin, Mountain, Phone } from "lucide-react";

export function Footer() {
  const { t } = useLanguage();
  const year = new Date().getFullYear();
  const hostname = encodeURIComponent(window.location.hostname);

  return (
    <footer className="bg-navy-deep border-t border-border/30 mt-auto">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 bg-primary rounded-sm flex items-center justify-center">
                <Mountain className="w-5 h-5 text-primary-foreground" />
              </div>
              <span className="font-display text-xl font-bold text-snow">
                Le Danay
              </span>
            </div>
            <p className="text-muted-foreground text-sm leading-relaxed">
              {t("home.subtitle")}
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-semibold text-snow mb-3 text-sm uppercase tracking-wider">
              Navigation
            </h3>
            <ul className="space-y-2">
              {[
                { path: "/", label: t("nav.home") },
                { path: "/programme", label: t("nav.programme") },
                { path: "/evenements", label: t("nav.events") },
                { path: "/a-propos", label: t("nav.about") },
                { path: "/contact", label: t("nav.contact") },
              ].map((link) => (
                <li key={link.path}>
                  <Link
                    to={link.path}
                    className="text-muted-foreground hover:text-gold text-sm transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="font-semibold text-snow mb-3 text-sm uppercase tracking-wider">
              Contact
            </h3>
            <div className="space-y-2">
              <div className="flex items-start gap-2 text-sm text-muted-foreground">
                <MapPin className="w-4 h-4 mt-0.5 shrink-0 text-gold" />
                <span>
                  La Clusaz, Haute-Savoie
                  <br />
                  France
                </span>
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Phone className="w-4 h-4 shrink-0 text-gold" />
                <a
                  href="tel:0450050121"
                  className="hover:text-gold transition-colors"
                >
                  04 50 05 01 21
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom */}
        <div className="pt-6 border-t border-border/20 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex flex-col sm:flex-row items-center gap-3">
            <p className="text-muted-foreground text-xs">
              © {year} Cinéma Le Danay · La Clusaz, Haute-Savoie
            </p>
            <Link
              to="/politique-annulation"
              className="text-xs text-muted-foreground hover:text-gold transition-colors"
              data-ocid="footer.cancellation.link"
            >
              Politique d&apos;annulation / Cancellation policy
            </Link>
          </div>
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${hostname}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs text-muted-foreground hover:text-gold transition-colors flex items-center gap-1"
          >
            Built with{" "}
            <Heart className="w-3 h-3 text-destructive fill-destructive mx-0.5" />{" "}
            using caffeine.ai
          </a>
        </div>
      </div>
    </footer>
  );
}
