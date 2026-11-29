"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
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
}

interface CartItem {
  title: string;
  price: number;
  qty: number;
  img: string;
  shop?: string;
}

export function StorefrontActions({
  shopName,
  shopSlug,
  shopImg,
  whatsappPhone,
  bookable,
  bookingConfig,
  hasMapPin,
  items,
}: StorefrontActionsProps) {
  const router = useRouter();
  const [copied, setCopied] = useState(false);
  const [saved, setSaved] = useState(false);
  const [justAdded, setJustAdded] = useState<string | null>(null);

  // Service booking configurator state
  const [bookingService, setBookingService] = useState<{ title: string; price: number } | null>(null);
  const [selectedDay, setSelectedDay] = useState<string>(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().slice(0, 10);
  });
  const [selectedSlot, setSelectedSlot] = useState<string>(
    bookingConfig?.slots?.[0] || "10:00",
  );
  const [custName, setCustName] = useState("");
  const [custPhone, setCustPhone] = useState("");
  const [custNote, setCustNote] = useState("");
  const [bookingConfirmed, setBookingConfirmed] = useState<string | null>(null);

  function addItemToCart(title: string, price: number) {
    try {
      const raw = localStorage.getItem("bazar-cart");
      const current: CartItem[] = raw ? JSON.parse(raw) : [];
      const list = Array.isArray(current) ? current : [];
      const found = list.find((x) => x.title === title);
      if (found) found.qty += 1;
      else list.push({ title, price, qty: 1, img: shopImg, shop: shopName });
      localStorage.setItem("bazar-cart", JSON.stringify(list));
      window.dispatchEvent(new StorageEvent("storage", { key: "bazar-cart" }));
      const badge = document.getElementById("sharedCartBadge");
      if (badge) {
        const count = list.reduce((s, x) => s + (Number(x.qty) || 1), 0);
        badge.textContent = String(count);
        badge.style.display = "grid";
      }
      setJustAdded(title);
      setTimeout(() => setJustAdded((prev) => (prev === title ? null : prev)), 1300);
    } catch {
      router.push("/index.html?drawer=orders");
    }
  }

  function openBookingFor(title: string, price: number) {
    setBookingService({ title, price });
    setSelectedSlot(bookingConfig?.slots?.[0] || "10:00");
    setBookingConfirmed(null);
  }

  function submitBooking(e: React.FormEvent) {
    e.preventDefault();
    if (!bookingService || !custName.trim()) return;
    const id = "BK-" + Date.now().toString().slice(-4);
    const dayObj = new Date(selectedDay + "T00:00:00");
    const dayLabel = isNaN(dayObj.getTime())
      ? selectedDay
      : dayObj.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });
    const record = {
      id,
      customer: custName.trim(),
      phone: custPhone.trim(),
      service: bookingService.title,
      shop: shopName,
      shopSlug,
      day: dayLabel,
      date: selectedDay,
      time: selectedSlot,
      duration: bookingConfig?.durationMin || 60,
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
    setBookingConfirmed(
      `Booking #${id} sent to ${shopName} for ${dayLabel} at ${selectedSlot} (${record.mode}). It is now live in the Business Dashboard.`,
    );
  }

  function shareShopLink() {
    const url = `${window.location.origin}/s/${shopSlug}`;
    if (navigator.share) {
      navigator.share({ title: `${shopName} on Bazar`, url }).catch(() => {});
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
  const waHref = cleanDigits
    ? `https://wa.me/${cleanDigits.startsWith("230") ? cleanDigits : `230${cleanDigits}`}?text=${encodeURIComponent(
        `Bonzour ${shopName}! I found your business on Bazar Mauritius (/s/${shopSlug}) and would like to enquire.`,
      )}`
    : null;
  const telHref = cleanDigits
    ? `tel:+${cleanDigits.startsWith("230") ? cleanDigits : `230${cleanDigits}`}`
    : null;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      {/* Action Bar (WhatsApp · Call · Directions · Message · Share · Save) */}
      <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
        {waHref ? (
          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-black"
            style={{ flex: "1 1 150px", minBlockSize: 44 }}
          >
            WhatsApp ↗
          </a>
        ) : null}
        <a
          href={`/index.html?drawer=messages&shop=${encodeURIComponent(shopName)}`}
          className="btn btn-lime"
          style={{ flex: "1 1 150px", minBlockSize: 44 }}
        >
          Message on Bazar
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
      </div>

      {/* Service Booking Config Summary Strip */}
      {bookable && bookingConfig ? (
        <div
          style={{
            background: "var(--cream)",
            border: "1px solid var(--line)",
            borderRadius: 16,
            padding: "12px 16px",
            display: "flex",
            flexWrap: "wrap",
            gap: 12,
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ fontSize: "0.82rem", color: "var(--black-2)" }}>
            <b style={{ color: "var(--black)" }}>Booking Config:</b>{" "}
            {bookingConfig.mode} · {bookingConfig.durationMin} min slots ·{" "}
            {bookingConfig.days.join(", ")} ·{" "}
            {bookingConfig.depositMur > 0
              ? `Rs ${bookingConfig.depositMur} deposit`
              : "No deposit required"}
          </div>
          <span
            style={{
              fontSize: "0.75rem",
              fontWeight: 700,
              color: "var(--lime-ink)",
            }}
          >
            ● {bookingConfig.slots.length} daily slots open
          </span>
        </div>
      ) : null}

      {/* Interactive Service Booking Panel */}
      {bookingService && bookable ? (
        <form
          onSubmit={submitBooking}
          style={{
            background: "var(--cream)",
            border: "2px solid var(--black)",
            borderRadius: 20,
            padding: 18,
            display: "flex",
            flexDirection: "column",
            gap: 12,
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10 }}>
            <div>
              <div style={{ fontSize: "0.72rem", fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.08em", color: "var(--lime-ink)" }}>
                Book Service · {bookingConfig?.mode || "In-Shop"}
              </div>
              <b style={{ fontSize: "1.05rem" }}>
                {bookingService.title}{" "}
                {bookingService.price > 0
                  ? `· Rs ${bookingService.price.toLocaleString()}`
                  : "· Free Quote"}
              </b>
            </div>
            <button
              type="button"
              onClick={() => setBookingService(null)}
              style={{ width: 34, height: 34, borderRadius: 999, border: "1px solid var(--line)", background: "var(--card)" }}
              aria-label="Close booking form"
            >
              ✕
            </button>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 10 }}>
            <label style={{ display: "flex", flexDirection: "column", gap: 4, fontSize: "0.78rem", fontWeight: 700 }}>
              Preferred Date
              <input
                type="date"
                required
                value={selectedDay}
                onChange={(e) => setSelectedDay(e.target.value)}
                style={{ height: 40, padding: "0 12px", borderRadius: 12, border: "1px solid var(--line)", background: "var(--card)", font: "inherit" }}
              />
            </label>
            <label style={{ display: "flex", flexDirection: "column", gap: 4, fontSize: "0.78rem", fontWeight: 700 }}>
              Your Name
              <input
                type="text"
                required
                placeholder="e.g. Priya S."
                value={custName}
                onChange={(e) => setCustName(e.target.value)}
                style={{ height: 40, padding: "0 12px", borderRadius: 12, border: "1px solid var(--line)", background: "var(--card)", font: "inherit" }}
              />
            </label>
            <label style={{ display: "flex", flexDirection: "column", gap: 4, fontSize: "0.78rem", fontWeight: 700 }}>
              WhatsApp / Mobile (Mauritius)
              <input
                type="tel"
                required
                placeholder="e.g. 5 712 3456"
                value={custPhone}
                onChange={(e) => setCustPhone(e.target.value)}
                style={{ height: 40, padding: "0 12px", borderRadius: 12, border: "1px solid var(--line)", background: "var(--card)", font: "inherit" }}
              />
            </label>
          </div>

          <div>
            <div style={{ fontSize: "0.78rem", fontWeight: 700, marginBottom: 6 }}>
              Choose Time Slot ({bookingConfig?.durationMin || 60} min)
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
              {(bookingConfig?.slots || ["09:30", "11:00", "14:00", "16:00"]).map((slot) => (
                <button
                  key={slot}
                  type="button"
                  onClick={() => setSelectedSlot(slot)}
                  style={{
                    padding: "7px 14px",
                    borderRadius: 999,
                    fontSize: "0.8rem",
                    fontWeight: 700,
                    background: selectedSlot === slot ? "var(--black)" : "var(--card)",
                    color: selectedSlot === slot ? "var(--lime)" : "var(--black)",
                    border: "1px solid var(--line)",
                  }}
                >
                  {slot}
                </button>
              ))}
            </div>
          </div>

          <label style={{ display: "flex", flexDirection: "column", gap: 4, fontSize: "0.78rem", fontWeight: 700 }}>
            {bookingConfig?.requiresAddress ? "Mauritius Address / Pickup Details" : "Notes (optional)"}
            <input
              type="text"
              required={Boolean(bookingConfig?.requiresAddress)}
              placeholder={bookingConfig?.notePlaceholder || "Any notes for the business"}
              value={custNote}
              onChange={(e) => setCustNote(e.target.value)}
              style={{ height: 40, padding: "0 12px", borderRadius: 12, border: "1px solid var(--line)", background: "var(--card)", font: "inherit" }}
            />
          </label>

          {bookingConfirmed ? (
            <div style={{ padding: "10px 14px", borderRadius: 12, background: "rgba(212,245,60,0.38)", color: "var(--black)", fontSize: "0.84rem", fontWeight: 700 }}>
              ✓ {bookingConfirmed}
            </div>
          ) : null}

          <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", flexWrap: "wrap" }}>
            <button
              type="button"
              onClick={() => setBookingService(null)}
              className="btn"
              style={{ minBlockSize: 40, padding: "0 16px", background: "var(--card)", border: "1px solid var(--line)" }}
            >
              Close
            </button>
            <button
              type="submit"
              className="btn btn-black"
              style={{ minBlockSize: 40, padding: "0 20px" }}
            >
              Confirm Booking Slot
            </button>
          </div>
        </form>
      ) : null}

      {/* Catalogue / Services Section */}
      <section aria-label="Shop catalogue">
        <div className="row-head">
          <h2 className="t-h2">
            {bookable ? "Services & Bookable Packages" : "Shop Catalogue"}
          </h2>
          <a href="/index.html?drawer=orders" className="more">
            Open Cart &amp; Delivery ↗
          </a>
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
                        ? `${bookingConfig?.mode || "In-Shop"} · ${bookingConfig?.durationMin || 60} min slot`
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
                    {bookable ? (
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
              First catalogue items coming soon
            </b>
            <p style={{ color: "var(--muted)", marginTop: 6 }}>
              Message {shopName} directly above to ask about today&apos;s stock,
              custom orders, or cash-on-delivery across Mauritius.
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
