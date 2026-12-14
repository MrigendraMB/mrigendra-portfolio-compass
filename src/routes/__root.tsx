import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    // Replace these placeholders with the app's name and description when first building the app.
    // Each content route, / included, must still set its own head(). Never add og:image or
    // twitter:image here: every page without its own would inherit the root's preview image.
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Mrigendra Man Baidhya - Full-Stack & AI/ML Portfolio" },
      {
        name: "description",
        content:
          "Portfolio of Mrigendra Man Baidhya, a Computer Science student in Kathmandu, Nepal interested in full-stack development, AI/ML engineering, and Tableau data visualization.",
      },
      { name: "author", content: "Mrigendra Man Baidhya" },
      { property: "og:title", content: "Mrigendra Man Baidhya - Full-Stack & AI/ML Portfolio" },
      {
        property: "og:description",
        content:
          "Full-Stack Developer with AI Engineering capabilities, based in Kathmandu, Nepal.",
      },
      { property: "og:type", content: "website" },
      { property: "og:site_name", content: "Mrigendra Man Baidhya" },
      { property: "og:url", content: "https://www.mrigendramb.com.np/" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: "Mrigendra Man Baidhya - Full-Stack & AI/ML Portfolio" },
      {
        name: "twitter:description",
        content:
          "Full-Stack Developer with AI Engineering capabilities, based in Kathmandu, Nepal.",
      },
      { name: "twitter:url", content: "https://www.mrigendramb.com.np/" },
    ],
    links: [
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;650;700;750;800&family=JetBrains+Mono:wght@400;500&display=swap",
      },
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "icon", href: "/favicon.svg?v=2", type: "image/svg+xml" },
      { rel: "icon", href: "/favicon.ico?v=2", type: "image/x-icon", sizes: "any" },
      { rel: "shortcut icon", href: "/favicon.ico?v=2" },
      { rel: "apple-touch-icon", href: "/apple-touch-icon.png?v=2", sizes: "180x180" },
      { rel: "manifest", href: "/site.webmanifest?v=2" },
    ],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "WebSite",
              "@id": "https://www.mrigendramb.com.np/#website",
              url: "https://www.mrigendramb.com.np/",
              name: "Mrigendra Man Baidhya",
              description:
                "Portfolio of Mrigendra Man Baidhya, a Computer Science student in Kathmandu, Nepal interested in full-stack development, AI/ML engineering, and Tableau data visualization.",
            },
            {
              "@type": "Person",
              "@id": "https://www.mrigendramb.com.np/#person",
              name: "Mrigendra Man Baidhya",
              url: "https://www.mrigendramb.com.np/",
              email: "mailto:mrigendra.baidhya@gmail.com",
              jobTitle: "Full-Stack Developer with AI Engineering Capabilities",
              address: {
                "@type": "PostalAddress",
                addressLocality: "Kathmandu",
                addressCountry: "NP",
              },
              sameAs: [
                "https://github.com/MrigendraMB",
                "https://www.linkedin.com/in/mrigendra-man-baidhya/",
                "https://public.tableau.com/app/profile/mrigendra.man.baidhya7776/vizzes",
              ],
            },
          ],
        }),
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  return (
    <QueryClientProvider client={queryClient}>
      {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
      <Outlet />
    </QueryClientProvider>
  );
}
