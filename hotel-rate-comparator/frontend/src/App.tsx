import { FormEvent, useState } from "react";
import { searchHotels } from "./api";
import type { HotelOffer } from "./types";

function todayString(): string {
  const date = new Date();
  const offset = date.getTimezoneOffset();
  return new Date(date.getTime() - offset * 60_000).toISOString().slice(0, 10);
}

export default function App() {
  const [city, setCity] = useState("");
  const [checkIn, setCheckIn] = useState(todayString());
  const [checkOut, setCheckOut] = useState("");
  const [hotel, setHotel] = useState<HotelOffer | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    setHotel(null);
    try {
      const result = await searchHotels({ city: city.trim(), checkIn, checkOut });
      setHotel(result.hotel);
      if (!result.hotel) setError(result.message ?? "No hotels found.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="page">
      <nav className="nav"><span className="brand-mark">H</span><span>StayWise</span><span className="nav-caption">HOTEL RATE COMPARATOR</span></nav>
      <section className="hero">
        <p className="eyebrow">COMPARE. CHOOSE. TRAVEL.</p>
        <h1>Find your stay.<br /><span>At the best rate.</span></h1>
        <p className="subtitle">Search hotel offers from multiple suppliers in one place.</p>
      </section>

      <section className="search-card">
        <form onSubmit={handleSubmit}>
          <div className="field city-field">
            <label htmlFor="city">DESTINATION</label>
            <input id="city" value={city} onChange={(e) => setCity(e.target.value)} placeholder="Where are you going?" required />
          </div>
          <div className="field">
            <label htmlFor="checkin">CHECK-IN</label>
            <input id="checkin" type="date" min={todayString()} value={checkIn} onChange={(e) => setCheckIn(e.target.value)} required />
          </div>
          <div className="field">
            <label htmlFor="checkout">CHECK-OUT</label>
            <input id="checkout" type="date" min={checkIn || todayString()} value={checkOut} onChange={(e) => setCheckOut(e.target.value)} required />
          </div>
          <button type="submit" disabled={loading}>{loading ? "Searching..." : "Search hotels"} <span>→</span></button>
        </form>
        {loading && <div className="loading"><span className="spinner" /> Comparing rates from both suppliers…</div>}
        {error && !loading && <div className="error" role="alert">{error}</div>}
      </section>

      {hotel && !loading && (
        <section className="result-card">
          <div className="result-top"><span className="best-label">✦ BEST AVAILABLE RATE</span><span className="supplier">{hotel.supplier}</span></div>
          <h2>{hotel.name}</h2>
          <p className="hotel-id">Hotel reference: {hotel.hotelId}</p>
          <div className="price-row"><div><span className="price-label">TOTAL DISPLAYED PRICE</span><div className="price">₹{hotel.price.toLocaleString("en-IN")}<small> / stay</small></div></div><span className="best-pill">Lowest price</span></div>
        </section>
      )}
      <footer>Powered by reliable workflows · Temporal + TypeScript</footer>
    </main>
  );
}
