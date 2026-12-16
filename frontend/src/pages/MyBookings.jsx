import { useEffect, useState } from "react";
import { CalendarDays, RefreshCw } from "lucide-react";
import toast from "react-hot-toast";

import BookingCard from "../components/booking/BookingCard";

import {
  getMyBookings,
  updateBookingStatus
} from "../services/bookingService";

import "../booking.css";

export default function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [filter, setFilter] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(null);
  const [error, setError] = useState("");

  async function loadBookings() {
    setLoading(true);
    setError("");

    try {
      const data = await getMyBookings();
      setBookings(data);
    } catch (error) {
      setError(
        error.response?.status === 401
          ? "Session expired. Please login again."
          : "Unable to load bookings"
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadBookings();
  }, []);

  async function handleUpdate(id, status) {
    if (
      status === "CANCELLED" &&
      !window.confirm("Cancel this booking?")
    ) return;

    setBusy(id);

    try {
      const updated = await updateBookingStatus(id, status);

      setBookings(previous =>
        previous.map(item =>
          item.id === id ? updated : item
        )
      );

      toast.success("Booking updated successfully");
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
        "Unable to update booking"
      );
    } finally {
      setBusy(null);
    }
  }

  const filtered = bookings.filter(
    item => filter === "ALL" || item.status === filter
  );

  return (
    <div className="booking-page">

      <div className="booking-page-header">
        <div>
          <h1>My Bookings</h1>
          <p>Manage your learning sessions and track progress.</p>
        </div>

        <button
          className="booking-refresh"
          onClick={loadBookings}
          disabled={loading || busy !== null}
        >
          <RefreshCw size={18} />
          Refresh
        </button>
      </div>

      <div className="booking-summary">
        {[
          ["Total Bookings", bookings.length],
          ["Pending", bookings.filter(b => b.status === "PENDING").length],
          ["Accepted", bookings.filter(b => b.status === "ACCEPTED").length],
          ["Completed", bookings.filter(b => b.status === "COMPLETED").length]
        ].map(([label, value]) => (
          <div className="booking-stat" key={label}>
            <p>{label}</p>
            <h2>{value}</h2>
          </div>
        ))}
      </div>

      <div className="booking-filters">
        {[
          "ALL",
          "PENDING",
          "ACCEPTED",
          "COMPLETED",
          "REJECTED",
          "CANCELLED"
        ].map(status => (
          <button
            key={status}
            className={filter === status ? "active" : ""}
            onClick={() => setFilter(status)}
          >
            {status}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="booking-empty">
          Loading bookings...
        </div>
      ) : error ? (
        <div className="booking-empty">{error}</div>
      ) : filtered.length === 0 ? (
        <div className="booking-empty">
          <CalendarDays size={48} />
          <h3>No bookings found</h3>
          <p>Your learning sessions will appear here.</p>
        </div>
      ) : (
        <div className="booking-grid">
          {filtered.map(booking => (
            <BookingCard
              key={booking.id}
              booking={booking}
              onUpdate={handleUpdate}
              busy={busy !== null}
            />
          ))}
        </div>
      )}
    </div>
  );
}