import { useState } from "react";
import { X, CalendarDays, Coins, User } from "lucide-react";
import toast from "react-hot-toast";
import { createBooking } from "../../services/bookingService";
import "../../booking.css";

export default function BookingModal({
  skill,
  onClose,
  onSuccess
}) {
  const [sessionDate, setSessionDate] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();

    if (!sessionDate || new Date(sessionDate) <= new Date()) {
      toast.error("Please select a future session date");
      return;
    }

    setLoading(true);

    try {
      const booking = await createBooking({
        skillId: skill.id,
        sessionDate: sessionDate
      });

      toast.success("Session booked successfully");
      onSuccess?.(booking);
      onClose();
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
        (error.response?.status === 401
          ? "Please login again"
          : "Unable to book session")
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="booking-overlay">
      <div
        className="booking-modal"
        role="dialog"
        aria-modal="true"
        aria-label="Book a session"
      >
        <div className="booking-modal-header">
          <h2>Book a Session</h2>

          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            aria-label="Close"
          >
            <X size={22} />
          </button>
        </div>

        <div className="booking-skill-preview">
          <h3>{skill.title}</h3>

          <p>
            <User size={18} />
            {skill.mentor}
          </p>

          <p>
            <Coins size={18} />
            {skill.credits} Credits
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <label>
            <CalendarDays size={18} />
            Select Session Date & Time
          </label>

          <input
            type="datetime-local"
            value={sessionDate}
            onChange={event =>
              setSessionDate(event.target.value)
            }
            required
          />

          <div className="booking-note">
            Credits will be transferred after
            the session is completed.
          </div>

          <button
            className="booking-primary"
            type="submit"
            disabled={loading}
          >
            {loading
              ? "Booking Session..."
              : "Confirm Booking"}
          </button>
        </form>
      </div>
    </div>
  );
}