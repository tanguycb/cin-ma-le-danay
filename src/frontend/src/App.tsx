import { Footer } from "@/components/cinema/Footer";
import { Navbar } from "@/components/cinema/Navbar";
import { Toaster } from "@/components/ui/sonner";
import { LanguageProvider } from "@/contexts/LanguageContext";
import { AboutPage } from "@/pages/AboutPage";
import { AdminPage } from "@/pages/AdminPage";
import { BookingPage } from "@/pages/BookingPage";
import { CancellationPolicyPage } from "@/pages/CancellationPolicyPage";
import { ContactPage } from "@/pages/ContactPage";
import { EventsPage } from "@/pages/EventsPage";
import { FilmDetailPage } from "@/pages/FilmDetailPage";
import { FilmsPage } from "@/pages/FilmsPage";
import { HomePage } from "@/pages/HomePage";
import { ProgrammePage } from "@/pages/ProgrammePage";
import {
  Outlet,
  RouterProvider,
  createRootRoute,
  createRoute,
  createRouter,
} from "@tanstack/react-router";

// ===== ROOT LAYOUT =====
function RootLayout() {
  return (
    <LanguageProvider>
      <div className="min-h-screen flex flex-col bg-background">
        <Navbar />
        <div className="flex-1">
          <Outlet />
        </div>
        <Footer />
        <Toaster
          theme="dark"
          toastOptions={{
            style: {
              background: "oklch(0.16 0.03 255)",
              border: "1px solid oklch(0.28 0.04 250)",
              color: "oklch(0.96 0.008 250)",
            },
          }}
        />
      </div>
    </LanguageProvider>
  );
}

// ===== ROUTES =====
const rootRoute = createRootRoute({ component: RootLayout });

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  component: HomePage,
});

const programmeRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/programme",
  component: ProgrammePage,
});

const filmsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/films",
  component: FilmsPage,
});

const filmDetailRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/film/$id",
  component: FilmDetailPage,
});

const bookingRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/booking/$screeningId",
  component: BookingPage,
});

const eventsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/evenements",
  component: EventsPage,
});

const aboutRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/a-propos",
  component: AboutPage,
});

const contactRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/contact",
  component: ContactPage,
});

const adminRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/admin",
  component: AdminPage,
});

const cancellationPolicyRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/politique-annulation",
  component: CancellationPolicyPage,
});

// ===== ROUTER =====
const routeTree = rootRoute.addChildren([
  indexRoute,
  programmeRoute,
  filmsRoute,
  filmDetailRoute,
  bookingRoute,
  eventsRoute,
  aboutRoute,
  contactRoute,
  adminRoute,
  cancellationPolicyRoute,
]);

const router = createRouter({ routeTree });

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

export default function App() {
  return <RouterProvider router={router} />;
}
