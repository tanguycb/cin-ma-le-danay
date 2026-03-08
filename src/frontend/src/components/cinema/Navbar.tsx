import { Button } from "@/components/ui/button";
import { useLanguage } from "@/contexts/LanguageContext";
import { useInternetIdentity } from "@/hooks/useInternetIdentity";
import { Link, useLocation } from "@tanstack/react-router";
import { Film, Menu, Mountain, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { t, language, setLanguage } = useLanguage();
  const { login, clear, identity, loginStatus } = useInternetIdentity();
  const location = useLocation();

  const isActive = (path: string) => location.pathname === path;

  const navLinks = [
    { path: "/", label: t("nav.home") },
    { path: "/programme", label: t("nav.programme") },
    { path: "/films", label: t("nav.films") },
    { path: "/evenements", label: t("nav.events") },
    { path: "/a-propos", label: t("nav.about") },
    { path: "/contact", label: t("nav.contact") },
  ];

  return (
    <header className="fixed top-0 left-0 right-0 z-50 glass-card border-b border-border/50">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link
          to="/"
          className="flex items-center gap-2 group"
          data-ocid="nav.link"
        >
          <div className="w-8 h-8 bg-primary rounded-sm flex items-center justify-center shadow-gold-glow">
            <Mountain className="w-5 h-5 text-primary-foreground" />
          </div>
          <span className="font-display text-xl font-bold text-snow group-hover:text-gold transition-colors">
            Le Danay
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav
          className="hidden lg:flex items-center gap-1"
          aria-label="Navigation principale"
        >
          {navLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              data-ocid={`nav.${link.path === "/" ? "home" : link.path.replace("/", "")}.link`}
              className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                isActive(link.path)
                  ? "text-gold bg-accent"
                  : "text-ice/80 hover:text-snow hover:bg-accent/50"
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Right Controls */}
        <div className="hidden lg:flex items-center gap-2">
          {/* Language Toggle */}
          <button
            type="button"
            data-ocid="nav.language.toggle"
            onClick={() => setLanguage(language === "fr" ? "en" : "fr")}
            className="flex items-center gap-1 px-3 py-1.5 rounded-md border border-border/50 text-sm font-medium text-ice hover:text-snow hover:border-gold/50 transition-all"
            aria-label={
              language === "fr" ? "Switch to English" : "Passer en français"
            }
          >
            <Film className="w-3.5 h-3.5" />
            {language === "fr" ? "EN" : "FR"}
          </button>

          {/* Auth */}
          {identity ? (
            <div className="flex items-center gap-2">
              <Link to="/admin" data-ocid="nav.admin.link">
                <Button
                  size="sm"
                  variant="outline"
                  className="text-gold border-gold/40 hover:bg-gold/10"
                >
                  {t("nav.admin")}
                </Button>
              </Link>
              <Button
                size="sm"
                variant="ghost"
                className="text-ice/70 hover:text-snow"
                onClick={() => clear()}
                data-ocid="nav.logout.button"
              >
                {t("nav.logout")}
              </Button>
            </div>
          ) : (
            <Button
              size="sm"
              variant="ghost"
              className="text-ice/70 hover:text-snow text-sm"
              onClick={() => login()}
              disabled={loginStatus === "logging-in"}
              data-ocid="nav.login.button"
            >
              {t("nav.login")}
            </Button>
          )}
        </div>

        {/* Mobile Hamburger */}
        <div className="flex lg:hidden items-center gap-2">
          <button
            type="button"
            data-ocid="nav.language.toggle"
            onClick={() => setLanguage(language === "fr" ? "en" : "fr")}
            className="px-2 py-1 rounded border border-border/50 text-xs text-ice"
          >
            {language === "fr" ? "EN" : "FR"}
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            className="p-2 rounded-md text-ice hover:text-snow"
            aria-label="Menu"
            data-ocid="nav.mobile.toggle"
          >
            {mobileOpen ? (
              <X className="w-5 h-5" />
            ) : (
              <Menu className="w-5 h-5" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="lg:hidden border-t border-border/30 bg-navy-deep/95 backdrop-blur-lg"
          >
            <nav className="container mx-auto px-4 py-4 flex flex-col gap-1">
              {navLinks.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  onClick={() => setMobileOpen(false)}
                  data-ocid={`nav.${link.path === "/" ? "home" : link.path.replace("/", "")}.link`}
                  className={`px-4 py-3 rounded-md text-sm font-medium transition-colors ${
                    isActive(link.path)
                      ? "text-gold bg-accent"
                      : "text-ice/80 hover:text-snow hover:bg-accent/50"
                  }`}
                >
                  {link.label}
                </Link>
              ))}
              <div className="mt-2 pt-2 border-t border-border/30 flex items-center gap-2">
                {identity ? (
                  <>
                    <Link
                      to="/admin"
                      onClick={() => setMobileOpen(false)}
                      data-ocid="nav.admin.link"
                    >
                      <Button
                        size="sm"
                        variant="outline"
                        className="text-gold border-gold/40"
                      >
                        {t("nav.admin")}
                      </Button>
                    </Link>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => {
                        clear();
                        setMobileOpen(false);
                      }}
                      data-ocid="nav.logout.button"
                    >
                      {t("nav.logout")}
                    </Button>
                  </>
                ) : (
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => {
                      login();
                      setMobileOpen(false);
                    }}
                    data-ocid="nav.login.button"
                  >
                    {t("nav.login")}
                  </Button>
                )}
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
