import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { StorefrontActions } from "./StorefrontActions";
import { getUser } from "@/lib/auth";
import { DISTRICT_LABELS } from "@/lib/districts";
import { hasSupabaseEnv } from "@/lib/env";
import {
  DEFAULT_BOOKING_CONFIG,
  SHOWCASE_SHOPS,
  type BookingConfig,
} from "@/lib/showcase-shops";
import { getShopBySlug, getShopProducts } from "@/lib/shops";

interface ResolvedShopView {
  slug: string;
  name: string;
  categoryLabel: string;
  placeLabel: string;
  tagline: string;
  description: string;
  badge: string;
  verified: boolean;
  rating: string;
  revs: number;
  logoUrl: string | null;
  logoText: string;
  logoBg: string;
  logoFg: string;
  coverUrl: string;
  whatsappPhone: string | null;
  address: string | null;
  hours: string | null;
  openNow: boolean;
  types: ("Shop" | "Services")[];
  bookable: boolean;
  booking: BookingConfig | null;
  hasMapPin: boolean;
  items: [string, number][];
  /** Account that owns the shop; null for showcase shops. */
  ownerId: string | null;
}

async function resolveStorefront(slug: string): Promise<ResolvedShopView | null> {
  const key = slug.toLowerCase();

  if (hasSupabaseEnv()) {
    try {
      const dbShop = await Promise.race([
        getShopBySlug(key),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 1500)),
      ]);
      if (dbShop) {
        const district = DISTRICT_LABELS[dbShop.district] ?? "Mauritius";
        const catName = dbShop.category?.name_en ?? "Local Business";
        const isService = dbShop.category?.type === "service";
        const products = await getShopProducts(dbShop.id).catch(() => []);
        const bookable = isService || products.some((p) => p.kind === "service");
        const initials = dbShop.name
          .trim()
          .split(/\s+/)
          .map((w) => w.charAt(0))
          .join("")
          .slice(0, 2)
          .toUpperCase();
        return {
          slug: dbShop.slug,
          name: dbShop.name,
          categoryLabel: catName,
          placeLabel: `${district}, Mauritius`,
          tagline:
            dbShop.description ||
            `Trusted local business in ${district}, Mauritius.`,
          description:
            dbShop.description ||
            `Welcome to ${dbShop.name} in ${district}, Mauritius. Order directly or send us an enquiry on BizConnect.`,
          badge:
            dbShop.verification_status === "verified"
              ? "Verified Shop"
              : "New on BizConnect",
          verified: dbShop.verification_status === "verified",
          rating: dbShop.rating_count > 0 ? Number(dbShop.rating_avg).toFixed(1) : "New",
          revs: dbShop.rating_count,
          logoUrl: dbShop.logo_url,
          logoText: initials,
          logoBg: "#0e0e0c",
          logoFg: "#d4f53c",
          coverUrl: dbShop.cover_url || "/photos/mu-caudan-harbour.jpg",
          whatsappPhone: dbShop.whatsapp_phone,
          address: `${district}, Mauritius`,
          hours: "Mon–Sat · 09:00–17:30",
          openNow: true,
          types: bookable ? ["Services"] : ["Shop"],
          bookable,
          booking: bookable ? DEFAULT_BOOKING_CONFIG : null,
          hasMapPin: true,
          items: products.map((p) => [p.name, Number(p.price_mur)] as [string, number]),
          ownerId: dbShop.owner_id,
        };
      }
    } catch {
      // Fall back cleanly to showcase directory if DB is unreachable
    }
  }

  const demo = SHOWCASE_SHOPS[key];
  if (!demo) return null;

  const initials =
    demo.logoText ||
    demo.name
      .trim()
      .split(/\s+/)
      .map((w) => w.charAt(0))
      .join("")
      .slice(0, 2)
      .toUpperCase();
  const isBookable = Boolean(demo.bookable);

  return {
    slug: demo.id,
    name: demo.name,
    categoryLabel: demo.cat,
    placeLabel: demo.meta,
    tagline:
      demo.tagline ||
      `Verified Mauritian SME · ${demo.meta}. Order directly or book with instant confirmation.`,
    description:
      demo.tagline ||
      `${demo.name} (${demo.meta}) — explore featured items, check availability, and order with island-wide delivery or store pickup on BizConnect Mauritius.`,
    badge: demo.badge,
    verified: true,
    rating: demo.rating,
    revs: demo.revs,
    logoUrl: null,
    logoText: initials,
    logoBg: demo.logoBg || "#0e0e0c",
    logoFg: demo.logoFg || "#d4f53c",
    coverUrl: demo.img,
    whatsappPhone: demo.phone || null,
    address: demo.address || demo.meta,
    hours: demo.hours || "Mon–Sat · 09:00–17:30",
    openNow: demo.openNow !== false,
    types: demo.types || (isBookable ? ["Services"] : ["Shop"]),
    bookable: isBookable,
    booking: isBookable ? demo.booking || DEFAULT_BOOKING_CONFIG : null,
    hasMapPin: true,
    items: demo.items,
    ownerId: null,
  };
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const shop = await resolveStorefront(slug);
  if (!shop) {
    return { title: "Shop not found" };
  }
  return {
    title: shop.name,
    description: shop.description,
    openGraph: {
      title: `${shop.name} — BizConnect Mauritius`,
      description: shop.description,
      images: shop.coverUrl ? [{ url: shop.coverUrl }] : undefined,
    },
  };
}

export default async function PublicShopPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ view?: string }>;
}) {
  const { slug } = await params;
  const { view } = await searchParams;
  const shop = await resolveStorefront(slug);
  if (!shop) notFound();

  // The owner gets business tools; "?view=customer" shows what buyers see.
  const isMine = shop.ownerId ? (await getUser())?.id === shop.ownerId : false;
  const isOwner = isMine && view !== "customer";

  return (
    <>
      {/* Shared App Bar */}
      <header className="app-bar">
        <div className="wrap">
          <a href="/" className="logo">
            bazar
          </a>
          {isOwner ? (
            <nav className="top-nav" aria-label="Business">
              <a href="/dashboard">Dashboard</a>
              {shop.bookable ? (
                <a href="/dashboard#bookings">Bookings</a>
              ) : (
                <a href="/dashboard#catalog">Products</a>
              )}
              <a href="/dashboard#invoices">Invoices</a>
            </nav>
          ) : (
          <nav className="top-nav" aria-label="Primary">
            <a href="/index.html">Home</a>
            <a href="/map">Map</a>
            <a href="/resell">Resell</a>
            <a href="/index.html?drawer=orders">Orders</a>
          </nav>
          )}
          {isOwner ? null : (
          <div className="right">
            <a className="icon-btn" href="/index.html?drawer=messages" aria-label="Messages">
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2Z" />
              </svg>
            </a>
            <a className="icon-btn" href="/index.html?drawer=cart" aria-label="Cart">
              <span className="cnt-badge" id="sharedCartBadge" style={{ display: "none" }}>
                0
              </span>
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
                <path d="M3 6h18" />
                <path d="M16 10a4 4 0 0 1-8 0" />
              </svg>
            </a>
          </div>
          )}
        </div>
      </header>

      <main className="wrap" style={{ paddingTop: 18 }}>
        {isMine ? (
          <section
            aria-label="Owner tools"
            style={{
              background: "var(--card)",
              border: "1px solid var(--line)",
              borderRadius: 18,
              padding: 16,
              marginBottom: 12,
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 12,
            }}
          >
            <div>
              <b style={{ display: "block" }}>
                {isOwner ? "This is your shop" : "You're seeing your shop as a customer"}
              </b>
              <span style={{ fontSize: "0.82rem", color: "var(--muted)" }}>
                {isOwner
                  ? "Manage it from your business dashboard."
                  : "Buyer buttons are shown below."}
              </span>
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              <a href="/dashboard" className="btn btn-lime" style={{ minBlockSize: 44, padding: "0 16px" }}>
                Go to dashboard
              </a>
              <a
                href={isOwner ? `/s/${shop.slug}?view=customer` : `/s/${shop.slug}`}
                className="btn btn-black"
                style={{ minBlockSize: 44, padding: "0 16px" }}
              >
                {isOwner ? "See as customer" : "Back to owner view"}
              </a>
            </div>
          </section>
        ) : null}

        {/* Back Breadcrumb */}
        <div style={{ marginBottom: 12 }}>
          <a
            href={isOwner ? "/dashboard" : "/index.html"}
            style={{
              fontSize: "0.8125rem",
              fontWeight: 600,
              color: "var(--muted)",
            }}
          >
            {isOwner ? "← Back to dashboard" : "← Back to BizConnect Marketplace"}
          </a>
        </div>

        {/* Storefront Hero Card (Cover Background + Overlapping Logo Badge Format) */}
        <section
          style={{
            background: "var(--card)",
            border: "1px solid var(--line)",
            borderRadius: 24,
            overflow: "hidden",
            marginBottom: 24,
          }}
        >
          <div
            style={{
              position: "relative",
              height: "clamp(190px, 30vw, 280px)",
              background: "#151812",
              overflow: "hidden",
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={shop.coverUrl}
              alt={shop.name}
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
            <div
              style={{
                position: "absolute",
                inset: 0,
                background:
                  "linear-gradient(180deg, rgba(14,14,12,0.12) 0%, rgba(14,14,12,0.55) 100%)",
              }}
            />
            <span
              className="badge"
              style={{
                position: "absolute",
                top: 14,
                left: 14,
                background: "var(--lime)",
                color: "#0e0e0c",
                padding: "5px 12px",
                borderRadius: 999,
                fontSize: "0.75rem",
                fontWeight: 700,
              }}
            >
              {shop.badge}
            </span>
            <div
              style={{
                position: "absolute",
                top: 14,
                right: 14,
                padding: "6px 12px",
                borderRadius: 999,
                background: "rgba(14, 14, 12, 0.78)",
                color: "#fbf8f1",
                fontWeight: 700,
                fontSize: "0.8rem",
                backdropFilter: "blur(6px)",
              }}
            >
              ★ {shop.rating}
              {shop.revs > 0 ? ` (${shop.revs})` : ""}
            </div>
          </div>

          <div
            style={{
              padding: "0 22px 22px",
              display: "flex",
              flexDirection: "column",
              gap: 16,
            }}
          >
            {/* Overlapping Logo + Eyebrow + Title + Status/Type Pills */}
            <div
              style={{
                display: "flex",
                alignItems: "flex-end",
                gap: 16,
                flexWrap: "wrap",
                marginTop: -38,
                position: "relative",
                zIndex: 2,
              }}
            >
              <div
                className="mono"
                style={{
                  width: 76,
                  height: 76,
                  borderRadius: 20,
                  background: shop.logoBg,
                  color: shop.logoFg,
                  border: "4px solid var(--card)",
                  boxShadow: "0 10px 24px rgba(14, 14, 12, 0.22)",
                  display: "grid",
                  placeItems: "center",
                  fontSize: "1.45rem",
                  fontWeight: 800,
                  overflow: "hidden",
                  flex: "none",
                }}
              >
                {shop.logoUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={shop.logoUrl}
                    alt=""
                    style={{ width: "100%", height: "100%", objectFit: "cover" }}
                  />
                ) : (
                  shop.logoText
                )}
              </div>

              <div style={{ flex: 1, minWidth: 220, paddingTop: 42 }}>
                <div
                  style={{
                    fontSize: "0.72rem",
                    fontWeight: 800,
                    letterSpacing: "0.08em",
                    textTransform: "uppercase",
                    color: "var(--lime-ink)",
                    marginBottom: 4,
                  }}
                >
                  {shop.categoryLabel} · {shop.placeLabel}
                </div>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    flexWrap: "wrap",
                  }}
                >
                  <h1 className="t-h1" style={{ fontSize: "clamp(1.4rem, 2.4vw, 1.85rem)" }}>
                    {shop.name}
                  </h1>
                  {shop.verified ? (
                    <span
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 4,
                        fontSize: "0.74rem",
                        fontWeight: 700,
                        color: "var(--lime-ink)",
                      }}
                    >
                      ✓ Verified
                    </span>
                  ) : null}
                </div>
                <p
                  style={{
                    color: "var(--black-2)",
                    fontSize: "0.92rem",
                    marginTop: 4,
                    maxWidth: "66ch",
                  }}
                >
                  {shop.tagline}
                </p>

                {/* Status & Type Pills (Open now · Shop · Services · Hours) */}
                <div
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    gap: 8,
                    marginTop: 10,
                    alignItems: "center",
                  }}
                >
                  <span
                    style={{
                      padding: "4px 11px",
                      borderRadius: 999,
                      fontSize: "0.75rem",
                      fontWeight: 700,
                      background: shop.openNow
                        ? "rgba(212, 245, 60, 0.35)"
                        : "rgba(220, 38, 38, 0.12)",
                      color: shop.openNow ? "var(--lime-ink)" : "#b91c1c",
                    }}
                  >
                    ● {shop.openNow ? "Open now" : "Closed now"}
                  </span>
                  {shop.types.map((t) => (
                    <span
                      key={t}
                      style={{
                        padding: "4px 11px",
                        borderRadius: 999,
                        fontSize: "0.75rem",
                        fontWeight: 700,
                        background: "var(--cream)",
                        border: "1px solid var(--line)",
                        color: "var(--black)",
                      }}
                    >
                      {t}
                    </span>
                  ))}
                  {shop.hours ? (
                    <span style={{ fontSize: "0.78rem", color: "var(--muted)", fontWeight: 600 }}>
                      {shop.hours}
                    </span>
                  ) : null}
                  {shop.address ? (
                    <span style={{ fontSize: "0.78rem", color: "var(--muted)" }}>
                      · {shop.address}
                    </span>
                  ) : null}
                </div>
              </div>
            </div>

            <StorefrontActions
              shopName={shop.name}
              shopSlug={shop.slug}
              shopImg={shop.coverUrl}
              whatsappPhone={shop.whatsappPhone}
              bookable={shop.bookable}
              bookingConfig={shop.booking}
              hasMapPin={shop.hasMapPin}
              items={shop.items}
              isOwner={isOwner}
            />
          </div>
        </section>
      </main>

      {/* Mobile / Tablet Bottom Tab Bar */}
      {isOwner ? (
        <nav className="tab-bar t-caption" aria-label="Business">
          <a href="/dashboard">Dashboard</a>
          {shop.bookable ? (
            <a href="/dashboard#bookings">Bookings</a>
          ) : (
            <a href="/dashboard#catalog">Products</a>
          )}
          <a href="/dashboard#invoices">Invoices</a>
        </nav>
      ) : (
      <nav className="tab-bar t-caption" aria-label="Bottom">
        <a href="/index.html">
          <span className="pill">
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1Z" />
            </svg>
          </span>
          <span>Home</span>
        </a>
        <a href="/map">
          <span className="pill">
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M3 6.5 9 4l6 2.5L21 4v13.5L15 20l-6-2.5L3 20Z" />
              <path d="M9 4v13.5M15 6.5V20" />
            </svg>
          </span>
          <span>Map</span>
        </a>
        <a href="/resell">
          <span className="pill">
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            >
              <rect x="3" y="3" width="18" height="18" rx="5" />
              <path d="M12 8v8M8 12h8" />
            </svg>
          </span>
          <span>Resell</span>
        </a>
        <a href="/index.html?drawer=orders">
          <span className="pill">
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M21 8 12 3 3 8v8l9 5 9-5Z" />
              <path d="m3 8 9 5 9-5M12 13v8" />
            </svg>
          </span>
          <span>Orders</span>
        </a>
      </nav>
      )}
    </>
  );
}
