import { useEffect, useState } from "react";
import { Users, RefreshCw } from "lucide-react";
import toast from "react-hot-toast";

import BookingCard from "../components/booking/BookingCard";

import {
  getMentorBookings,
  updateBookingStatus
} from "../services/bookingService";

import "../booking.css";

export default function MentorRequests() {
  const [bookings, setBookings] = useState([]);
  const [filter, setFilter] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(null);
  const [error, setError] = useState("");

  async function loadBookings() {
    setLoading(true);
    setError("");

    try {
      const data = await getMentorBookings();
      setBookings(data);
    } catch (error) {
      setError(
        error.response?.status === 401
          ? "Session expired. Please login again."
          : "Unable to load mentor requests"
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
      status === "COMPLETED" &&
      !window.confirm("Confirm session completion and credit transfer?")
    ) return;

    setBusy(id);

    try {
      const updated = await updateBookingStatus(id, status);

      setBookings(previous =>
        previous.map(item =>
          item.id === id ? updated : item
        )
      );

      toast.success(`Booking ${status.toLowerCase()} successfully`);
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
          <h1>Mentor Requests</h1>
          <p>Manage learners, sessions and incoming requests.</p>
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
          ["Total Requests", bookings.length],
          ["Pending Requests", bookings.filter(b => b.status === "PENDING").length],
          ["Accepted Sessions", bookings.filter(b => b.status === "ACCEPTED").length],
          ["Completed Sessions", bookings.filter(b => b.status === "COMPLETED").length]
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
          Loading mentor requests...
        </div>
      ) : error ? (
        <div className="booking-empty">{error}</div>
      ) : filtered.length === 0 ? (
        <div className="booking-empty">
          <Users size={48} />
          <h3>No requests found</h3>
          <p>Incoming learner requests will appear here.</p>
        </div>
      ) : (
        <div className="booking-grid">
          {filtered.map(booking => (
            <BookingCard
              key={booking.id}
              booking={booking}
              mentorMode={true}
              onUpdate={handleUpdate}
              busy={busy !== null}
            />
          ))}
        </div>
      )}
    </div>
  );
}