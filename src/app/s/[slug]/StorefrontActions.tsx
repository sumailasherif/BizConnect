"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import type { BookingConfig } from "@/lib/showcase-shops";

interface StorefrontActionsProps {
  shopName: string;
  shopSlug: string;
  shopImg: string;
  whatsappPhone?: string | null;
  bookable?: boolean;
  bookingConfig?: BookingConfig | null;
  hasMapPin?: boolean;
  items: [string, number][];
  /** The signed-in owner: no buttons for contacting or buying from yourself. */
  isOwner?: boolean;
}

interface CartItem {
  title: string;
  price: number;
  qty: number;
  img: string;
  shop?: string;
  shopSlug?: string;
}

const MORNING_SLOTS = ["09:00", "09:30", "10:00", "10:30", "11:00", "11:30", "12:00", "12:30"];
const AFTERNOON_SLOTS = ["13:00", "13:30", "14:00", "14:30", "15:00", "15:30", "16:00", "16:30"];
const EVENING_SLOTS = ["17:00", "17:30", "18:00", "18:30"];
const DEFAULT_BOOKED = new Set(["11:00", "15:00", "15:30"]);
const DEFAULT_PASSED_TODAY = new Set(["09:00", "09:30"]);

export function StorefrontActions({
  shopName,
  shopSlug,
  shopImg,
  whatsappPhone,
  bookable,
  bookingConfig,
  hasMapPin,
  items,
  isOwner,
}: StorefrontActionsProps) {
  const router = useRouter();
  const [copied, setCopied] = useState(false);
  const [saved, setSaved] = useState(false);
  const [justAdded, setJustAdded] = useState<string | null>(null);

  // 2-step Salon/Service Booking Flow (Date & Time -> Review & Confirm)
  const bookingSheetRef = useRef<HTMLDivElement | null>(null);
  const [bookingService, setBookingService] = useState<{ title: string; price: number } | null>(null);
  const [bookingStep, setBookingStep] = useState<1 | 2>(1);
  const [weekOffset, setWeekOffset] = useState(0);
  const [selectedDayIdx, setSelectedDayIdx] = useState(1);
  const [selectedSlot, setSelectedSlot] = useState("11:30");
  const [custName, setCustName] = useState("");
  const [custPhone, setCustPhone] = useState("");
  const [custNote, setCustNote] = useState("");
  const [bookingConfirmed, setBookingConfirmed] = useState<{
    id: string;
    waText: string;
    summary: string;
  } | null>(null);

  const weekDays = useMemo(() => {
    const out: { iso: string; dow: string; num: number; monthName: string; label: string; isFirstDay: boolean }[] = [];
    const base = new Date();
    base.setHours(0, 0, 0, 0);
    base.setDate(base.getDate() + weekOffset * 6);
    for (let i = 0; i < 6; i++) {
      const d = new Date(base);
      d.setDate(base.getDate() + i);
      out.push({
        iso: d.toISOString().slice(0, 10),
        dow: d.toLocaleDateString("en-US", { weekday: "short" }),
        num: d.getDate(),
        monthName: d.toLocaleDateString("en-US", { month: "long" }),
        label: d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" }),
        isFirstDay: weekOffset === 0 && i === 0,
      });
    }
    return out;
  }, [weekOffset]);

  const activeDay = weekDays[selectedDayIdx] || weekDays[0];

  function getSlotState(slot: string): "passed" | "booked" | "chosen" | "available" {
    if (selectedSlot === slot) return "chosen";
    if (activeDay?.isFirstDay && DEFAULT_PASSED_TODAY.has(slot)) return "passed";
    if (DEFAULT_BOOKED.has(slot)) return "booked";
    return "available";
  }

  useEffect(() => {
    function syncBadge() {
      try {
        if (!localStorage.getItem("bazar-cart-v2")) {
          const legacy = JSON.parse(localStorage.getItem("bazar-cart") || "null");
          if (
            Array.isArray(legacy) &&
            legacy.length === 2 &&
            !legacy[0]?.shopSlug &&
            !legacy[1]?.shopSlug &&
            /chocolate fudge cake/i.test(legacy[0]?.title || "") &&
            /roasted beans/i.test(legacy[1]?.title || "")
          ) {
            localStorage.removeItem("bazar-cart");
          }
          localStorage.setItem("bazar-cart-v2", "1");
        }
        const raw = localStorage.getItem("bazar-cart");
        const list: CartItem[] = raw ? JSON.parse(raw) : [];
        const count = Array.isArray(list)
          ? list.reduce((s, x) => s + (Number(x?.qty) || 0), 0)
          : 0;
        const badge = document.getElementById("sharedCartBadge");
        if (badge) {
          badge.textContent = String(count);
          badge.style.display = count > 0 ? "grid" : "none";
        }
      } catch {
        // ignore storage errors
      }
    }
    syncBadge();
    window.addEventListener("storage", syncBadge);
    return () => window.removeEventListener("storage", syncBadge);
  }, []);

  function addItemToCart(title: string, price: number) {
    try {
      const raw = localStorage.getItem("bazar-cart");
      const current: CartItem[] = raw ? JSON.parse(raw) : [];
      const list = Array.isArray(current) ? current : [];
      const found = list.find(
        (x) => x.title === title && (!x.shopSlug || x.shopSlug === shopSlug),
      );
      if (found) {
        found.qty = Math.min(99, (Number(found.qty) || 1) + 1);
        found.shop = shopName;
        found.shopSlug = shopSlug;
      } else {
        list.push({ title, price, qty: 1, img: shopImg, shop: shopName, shopSlug });
      }
      localStorage.setItem("bazar-cart", JSON.stringify(list));
      localStorage.setItem("bazar-cart-v2", "1");
      window.dispatchEvent(new StorageEvent("storage", { key: "bazar-cart" }));
      const badge = document.getElementById("sharedCartBadge");
      if (badge) {
        const count = list.reduce((s, x) => s + (Number(x.qty) || 1), 0);
        badge.textContent = String(count);
        badge.style.display = count > 0 ? "grid" : "none";
      }
      setJustAdded(title);
      setTimeout(() => setJustAdded((prev) => (prev === title ? null : prev)), 1300);
    } catch {
      router.push("/index.html?drawer=cart");
    }
  }

  function openBookingFor(title: string, price: number) {
    setBookingService({ title, price });
    setBookingStep(1);
    setSelectedSlot("11:30");
    setBookingConfirmed(null);
    setTimeout(() => {
      bookingSheetRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 60);
  }

  function submitBooking(e: React.FormEvent) {
    e.preventDefault();
    if (!bookingService || !custName.trim() || !activeDay) return;
    const id = "BK-" + Date.now().toString().slice(-4);
    const record = {
      id,
      customer: custName.trim(),
      phone: custPhone.trim(),
      service: bookingService.title,
      shop: shopName,
      shopSlug,
      day: activeDay.label,
      date: activeDay.iso,
      time: selectedSlot,
      duration: bookingConfig?.durationMin || 45,
      price: bookingService.price,
      mode: bookingConfig?.mode || "In-Shop",
      status: "pending",
      note: custNote.trim(),
      createdAt: new Date().toISOString(),
    };
    try {
      const raw = localStorage.getItem("bazar-bookings");
      const existing = raw ? JSON.parse(raw) : [];
      const list = Array.isArray(existing) ? existing : [];
      list.unshift(record);
      localStorage.setItem("bazar-bookings", JSON.stringify(list));
      window.dispatchEvent(new StorageEvent("storage", { key: "bazar-bookings" }));
    } catch {
      // ignore storage errors
    }
    const waText = `Bonzour ${shopName}! I just booked #${id} on BizConnect Mauritius:\n• Service: ${record.service}${record.price > 0 ? ` (Rs ${record.price.toLocaleString()})` : ""}\n• Date: ${record.day} at ${record.time}\n• Name: ${record.customer} (${record.phone})${record.note ? `\n• Details: ${record.note}` : ""}`;
    setBookingConfirmed({
      id,
      waText,
      summary: `Booking #${id} confirmed for ${activeDay.label} at ${selectedSlot}! Synced to Business Dashboard.`,
    });
  }

  function shareShopLink() {
    const url = `${window.location.origin}/s/${shopSlug}`;
    if (navigator.share) {
      navigator.share({ title: `${shopName} on BizConnect.`, url }).catch(() => {});
      return;
    }
    if (navigator.clipboard) {
      navigator.clipboard.writeText(url).then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 1600);
      });
    }
  }

  const cleanDigits = whatsappPhone ? whatsappPhone.replace(/\D/g, "") : "";
  const waNumber = cleanDigits
    ? cleanDigits.startsWith("230")
      ? cleanDigits
      : `230${cleanDigits}`
    : "";
  const waHref = `https://wa.me/${waNumber}?text=${encodeURIComponent(
    `Bonzour ${shopName}! I found your business on BizConnect Mauritius (/s/${shopSlug}) and would like to enquire.`,
  )}`;
  const telHref = cleanDigits ? `tel:+${waNumber}` : null;

  function renderSlotGroup(label: string, slots: string[]) {
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        <div style={{ fontSize: "0.8rem", fontWeight: 600, color: "var(--muted)" }}>{label}</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 8 }}>
          {slots.map((slot) => {
            const st = getSlotState(slot);
            const disabled = st === "booked" || st === "passed";
            return (
              <button
                key={slot}
                type="button"
                disabled={disabled}
                onClick={() => setSelectedSlot(slot)}
                style={{
                  height: 40,
                  borderRadius: 999,
                  fontSize: "0.82rem",
                  fontWeight: st === "chosen" ? 800 : 600,
                  textDecoration: st === "booked" ? "line-through" : "none",
                  cursor: disabled ? "not-allowed" : "pointer",
                  border:
                    st === "chosen"
                      ? "1.5px solid rgba(14, 14, 12, 0.25)"
                      : "1px solid var(--line)",
                  background:
                    st === "chosen"
                      ? "linear-gradient(135deg, #fde8e8 0%, #f3e8ff 48%, #d4f53c 100%)"
                      : st === "booked"
                        ? "rgba(14, 14, 12, 0.07)"
                        : st === "passed"
                          ? "rgba(14, 14, 12, 0.03)"
                          : "#ffffff",
                  color:
                    st === "booked"
                      ? "#8e8a80"
                      : st === "passed"
                        ? "#b8b3a6"
                        : "#0e0e0c",
                  boxShadow:
                    st === "chosen" ? "0 6px 16px rgba(14, 14, 12, 0.1)" : "none",
                  transition: "transform .15s, box-shadow .15s",
                }}
              >
                {slot}
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      {/* Action Bar (WhatsApp · Message · Call · Directions · FB Share · Save) */}
      <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
        {isOwner ? null : (
          <>
        <a
          href={waHref}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-black"
          style={{ flex: "1 1 150px", minBlockSize: 44 }}
        >
          WhatsApp ↗
        </a>
        <a
          href={`/index.html?drawer=messages&shop=${encodeURIComponent(shopName)}`}
          className="btn btn-lime"
          style={{ flex: "1 1 150px", minBlockSize: 44 }}
        >
          Message on BizConnect.
        </a>
        {telHref ? (
          <a
            href={telHref}
            className="btn"
            style={{
              flex: "0 1 auto",
              minBlockSize: 44,
              padding: "0 16px",
              background: "var(--card)",
              border: "1px solid var(--line)",
            }}
          >
            Call {whatsappPhone}
          </a>
        ) : null}
          </>
        )}
        {hasMapPin ? (
          <a
            href={`/map?shop=${encodeURIComponent(shopSlug)}`}
            className="btn"
            style={{
              flex: "0 1 auto",
              minBlockSize: 44,
              padding: "0 16px",
              background: "var(--card)",
              border: "1px solid var(--line)",
            }}
          >
            Directions ↗
          </a>
        ) : null}
        <button
          type="button"
          onClick={shareShopLink}
          className="btn"
          style={{
            flex: "0 1 auto",
            minBlockSize: 44,
            padding: "0 16px",
            background: "var(--card)",
            border: "1px solid var(--line)",
          }}
        >
          {copied ? "Copied ✓" : "Share"}
        </button>
        {isOwner ? null : (
        <button
          type="button"
          onClick={() => setSaved((s) => !s)}
          aria-label="Save business"
          className="btn"
          style={{
            flex: "0 0 44px",
            minBlockSize: 44,
            padding: 0,
            background: saved ? "var(--black)" : "var(--card)",
            color: saved ? "var(--lime)" : "var(--black)",
            border: "1px solid var(--line)",
          }}
        >
          {saved ? "♥" : "♡"}
        </button>
        )}
      </div>

      {/* Screenshot-Matched 2-Step "Date and time" Salon & Service Booking UI */}
      {bookingService && bookable ? (
        <div
          ref={bookingSheetRef}
          style={{
            background: "linear-gradient(165deg, #fbf8f4 0%, #f5efe6 100%)",
            color: "#141218",
            border: "1px solid var(--line)",
            borderRadius: 28,
            padding: "20px 18px",
            maxWidth: 480,
            boxShadow: "0 20px 50px rgba(14, 14, 12, 0.12)",
            display: "flex",
            flexDirection: "column",
            gap: 16,
          }}
        >
          {/* Top App Header inside Booking Sheet */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <button
              type="button"
              onClick={() => (bookingStep === 2 ? setBookingStep(1) : setBookingService(null))}
              aria-label="Back"
              style={{
                width: 38,
                height: 38,
                borderRadius: 999,
                background: "#ffffff",
                border: "1px solid rgba(14,14,12,0.08)",
                display: "grid",
                placeItems: "center",
                fontWeight: 700,
              }}
            >
              ←
            </button>
            <b style={{ fontSize: "0.95rem", fontWeight: 700 }}>
              {bookingStep === 1 ? "Date and time" : "Review & confirm"}
            </b>
            <button
              type="button"
              onClick={() => setBookingService(null)}
              aria-label="Close"
              style={{
                width: 38,
                height: 38,
                borderRadius: 999,
                background: "#ffffff",
                border: "1px solid rgba(14,14,12,0.08)",
                display: "grid",
                placeItems: "center",
                fontSize: "0.85rem",
              }}
            >
              ✕
            </button>
          </div>

          {bookingStep === 1 ? (
            <>
              {/* Month Title + Week Arrows */}
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 2 }}>
                <div style={{ fontSize: "1.6rem", fontWeight: 800, letterSpacing: "-0.03em" }}>
                  {activeDay?.monthName}
                </div>
                <div style={{ display: "flex", gap: 8 }}>
                  <button
                    type="button"
                    disabled={weekOffset === 0}
                    onClick={() => setWeekOffset((w) => Math.max(0, w - 1))}
                    style={{
                      width: 32,
                      height: 32,
                      borderRadius: 999,
                      background: "#ffffff",
                      border: "1px solid rgba(14,14,12,0.1)",
                      opacity: weekOffset === 0 ? 0.4 : 1,
                    }}
                  >
                    ‹
                  </button>
                  <button
                    type="button"
                    onClick={() => setWeekOffset((w) => w + 1)}
                    style={{
                      width: 32,
                      height: 32,
                      borderRadius: 999,
                      background: "#ffffff",
                      border: "1px solid rgba(14,14,12,0.1)",
                    }}
                  >
                    ›
                  </button>
                </div>
              </div>

              {/* 6 Vertical Pill Day Capsules */}
              <div style={{ display: "grid", gridTemplateColumns: "repeat(6, 1fr)", gap: 8 }}>
                {weekDays.map((d, idx) => {
                  const active = idx === selectedDayIdx;
                  return (
                    <button
                      key={d.iso}
                      type="button"
                      onClick={() => setSelectedDayIdx(idx)}
                      style={{
                        padding: "12px 4px",
                        borderRadius: 999,
                        border: active ? "1px solid #141218" : "1px solid rgba(14,14,12,0.08)",
                        background: active ? "#141218" : "#ffffff",
                        color: active ? "#ffffff" : "#141218",
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        gap: 4,
                        boxShadow: active ? "0 8px 20px rgba(20,18,24,0.22)" : "none",
                      }}
                    >
                      <span style={{ fontSize: "0.72rem", opacity: active ? 0.8 : 0.55, fontWeight: 600 }}>
                        {d.dow}
                      </span>
                      <b style={{ fontSize: "0.98rem", fontWeight: 800 }}>{d.num}</b>
                    </button>
                  );
                })}
              </div>

              {/* 4-State Status Legend */}
              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  gap: 12,
                  fontSize: "0.74rem",
                  color: "#6b665e",
                  fontWeight: 600,
                }}
              >
                <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
                  <i style={{ width: 10, height: 10, borderRadius: 999, background: "#ffffff", border: "1px solid #ccc", display: "inline-block" }} />
                  Available
                </span>
                <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
                  <i style={{ width: 10, height: 10, borderRadius: 999, background: "linear-gradient(135deg, #fbcfe8, #d4f53c)", display: "inline-block" }} />
                  Chosen
                </span>
                <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
                  <i style={{ width: 10, height: 10, borderRadius: 999, background: "#d6d3cd", display: "inline-block" }} />
                  Booked
                </span>
                <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
                  <i style={{ width: 10, height: 10, borderRadius: 999, border: "1px dashed #c7c2b8", display: "inline-block" }} />
                  Passed
                </span>
              </div>

              {/* Morning / Afternoon / Evening Grids */}
              {renderSlotGroup("Morning", MORNING_SLOTS)}
              {renderSlotGroup("Afternoon", AFTERNOON_SLOTS)}
              {renderSlotGroup("Evening", EVENING_SLOTS)}

              {/* Bottom Pill Continue Button */}
              <button
                type="button"
                onClick={() => setBookingStep(2)}
                style={{
                  marginTop: 6,
                  height: 50,
                  width: "100%",
                  borderRadius: 999,
                  background: "#141218",
                  color: "#ffffff",
                  fontWeight: 700,
                  fontSize: "0.95rem",
                  boxShadow: "0 10px 24px rgba(20,18,24,0.22)",
                }}
              >
                Continue
              </button>
            </>
          ) : (
            <form onSubmit={submitBooking} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {/* Service Summary Card */}
              <div
                style={{
                  background: "#ffffff",
                  borderRadius: 18,
                  padding: 14,
                  border: "1px solid rgba(14,14,12,0.08)",
                  display: "flex",
                  flexDirection: "column",
                  gap: 8,
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <b>{bookingService.title}</b>
                  <b style={{ color: "#496100" }}>
                    {bookingService.price > 0 ? `Rs ${bookingService.price.toLocaleString()}` : "Free Quote"}
                  </b>
                </div>
                <div style={{ fontSize: "0.8rem", color: "#6b665e" }}>
                  {shopName} · {bookingConfig?.durationMin || 45} min · {bookingConfig?.mode || "In-Shop"}
                </div>
                <div style={{ borderTop: "1px solid #eee", paddingTop: 8, fontSize: "0.82rem", display: "flex", gap: 14, flexWrap: "wrap" }}>
                  <span>📅 <b>{activeDay?.label}</b></span>
                  <span>🕒 <b>{selectedSlot}</b></span>
                </div>
              </div>

              <input
                type="text"
                required
                placeholder="Your full name"
                value={custName}
                onChange={(e) => setCustName(e.target.value)}
                style={{ height: 44, padding: "0 14px", borderRadius: 14, border: "1px solid rgba(14,14,12,0.14)", background: "#ffffff", font: "inherit", color: "#141218" }}
              />
              <input
                type="tel"
                required
                placeholder="WhatsApp / Mobile (e.g. 5 712 3456)"
                value={custPhone}
                onChange={(e) => setCustPhone(e.target.value)}
                style={{ height: 44, padding: "0 14px", borderRadius: 14, border: "1px solid rgba(14,14,12,0.14)", background: "#ffffff", font: "inherit", color: "#141218" }}
              />
              <input
                type="text"
                required={Boolean(bookingConfig?.requiresAddress)}
                placeholder={bookingConfig?.notePlaceholder || "Address or special notes (optional)"}
                value={custNote}
                onChange={(e) => setCustNote(e.target.value)}
                style={{ height: 44, padding: "0 14px", borderRadius: 14, border: "1px solid rgba(14,14,12,0.14)", background: "#ffffff", font: "inherit", color: "#141218" }}
              />

              {bookingConfirmed ? (
                <div style={{ padding: 12, borderRadius: 14, background: "#ecfccb", border: "1px solid #84cc16", fontSize: "0.82rem", fontWeight: 700, display: "flex", flexDirection: "column", gap: 8 }}>
                  <div>✓ {bookingConfirmed.summary}</div>
                  <a
                    href={`https://wa.me/${waNumber}?text=${encodeURIComponent(bookingConfirmed.waText)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      display: "inline-flex",
                      justifyContent: "center",
                      alignItems: "center",
                      height: 38,
                      borderRadius: 999,
                      background: "#141218",
                      color: "#d4f53c",
                      textDecoration: "none",
                      fontWeight: 700,
                    }}
                  >
                    Send Booking via WhatsApp ↗
                  </a>
                </div>
              ) : (
                <button
                  type="submit"
                  style={{
                    height: 50,
                    width: "100%",
                    borderRadius: 999,
                    background: "#141218",
                    color: "#ffffff",
                    fontWeight: 700,
                    fontSize: "0.95rem",
                  }}
                >
                  Confirm Booking
                </button>
              )}
            </form>
          )}
        </div>
      ) : null}

      {/* Catalogue / Services Section */}
      <section aria-label="Shop catalogue">
        <div className="row-head">
          <h2 className="t-h2">
            {bookable ? "Services & Bookable Packages" : "Shop Catalogue"}
          </h2>
          {isOwner ? (
            <a href="/dashboard#catalog" className="more">
              Manage products ↗
            </a>
          ) : (
            <a href="/index.html?drawer=cart" className="more">
              Open Cart &amp; Delivery ↗
            </a>
          )}
        </div>

        {items.length > 0 ? (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 17rem), 1fr))",
              gap: 14,
            }}
          >
            {items.map(([title, price]) => {
              const added = justAdded === title;
              return (
                <article
                  key={title}
                  className="card"
                  style={{
                    background: "var(--card)",
                    border: "1px solid var(--line)",
                    borderRadius: 18,
                    padding: 16,
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    gap: 12,
                  }}
                >
                  <div>
                    <h3 className="t-h3" style={{ fontSize: "0.95rem" }}>
                      {title}
                    </h3>
                    <p
                      style={{
                        color: "var(--muted)",
                        fontSize: "0.78rem",
                        marginTop: 4,
                      }}
                    >
                      {bookable
                        ? `${bookingConfig?.mode || "In-Shop"} · ${bookingConfig?.durationMin || 45} min`
                        : "Mauritius delivery or store pickup"}
                    </p>
                  </div>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: 8,
                      paddingTop: 10,
                      borderTop: "1px solid var(--line)",
                    }}
                  >
                    <b style={{ fontSize: "1rem", fontWeight: 800 }}>
                      {price > 0 ? `Rs ${price.toLocaleString()}` : "Free Quote"}
                    </b>
                    {isOwner ? null : bookable ? (
                      <button
                        type="button"
                        onClick={() => openBookingFor(title, price)}
                        className="add-deliv-btn"
                        style={{
                          padding: "7px 14px",
                          borderRadius: 999,
                          fontSize: "0.78rem",
                          fontWeight: 700,
                          background: "var(--black)",
                          color: "var(--lime)",
                        }}
                      >
                        Book Slot →
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => addItemToCart(title, price)}
                        className="add-deliv-btn"
                        style={{
                          padding: "7px 14px",
                          borderRadius: 999,
                          fontSize: "0.78rem",
                          fontWeight: 700,
                          background: added ? "var(--lime)" : "var(--black)",
                          color: added ? "#0e0e0c" : "var(--lime)",
                        }}
                      >
                        {added ? "✓ Added" : "+ Add to Cart"}
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div
            style={{
              background: "var(--card)",
              border: "1px solid var(--line)",
              borderRadius: 18,
              padding: 24,
              textAlign: "center",
            }}
          >
            <b className="t-h3" style={{ display: "block" }}>
              {isOwner ? "No products on your public page yet" : "First catalogue items coming soon"}
            </b>
            <p style={{ color: "var(--muted)", marginTop: 6 }}>
              {isOwner
                ? "You can build your product list in the dashboard. Showing it on this page isn't connected yet."
                : `Message ${shopName} directly above to ask about today's stock, custom orders, or cash-on-delivery across Mauritius.`}
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
