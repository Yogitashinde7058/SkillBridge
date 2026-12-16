import {
  CalendarDays,
  Coins,
  BookOpen
} from "lucide-react";

import StatusBadge from "./StatusBadge";

export default function BookingCard({
  booking,
  mentorMode = false,
  onUpdate,
  busy = false
}) {
  const pending = booking.status === "PENDING";
  const accepted = booking.status === "ACCEPTED";

  const sessionStarted =
    new Date(booking.sessionDate) <= new Date();

  return (
    <div className="booking-card">

      <div className="booking-card-top">
        <div className="booking-card-icon">
          <BookOpen size={25} />
        </div>

        <StatusBadge status={booking.status} />
      </div>

      <h3>{booking.skillTitle}</h3>

      <div className="booking-details">
        <p>
          <CalendarDays size={18} />
          {new Date(
            booking.sessionDate
          ).toLocaleString()}
        </p>

        <p>
          <Coins size={18} />
          {booking.credits} Credits
        </p>

        <p>
          Booking #{booking.id}
        </p>
      </div>

      <div className="booking-actions">

        {mentorMode && pending && (
          <>
            <button
              className="booking-accept"
              disabled={busy}
              onClick={() =>
                onUpdate(booking.id, "ACCEPTED")
              }
            >
              Accept
            </button>

            <button
              className="booking-reject"
              disabled={busy}
              onClick={() =>
                onUpdate(booking.id, "REJECTED")
              }
            >
              Reject
            </button>
          </>
        )}

        {mentorMode && accepted && (
          <button
            className="booking-primary"
            disabled={busy || !sessionStarted}
            onClick={() =>
              onUpdate(booking.id, "COMPLETED")
            }
          >
            {sessionStarted
              ? "Complete Session"
              : "Waiting for Session"}
          </button>
        )}

        {!mentorMode && pending && (
          <button
            className="booking-reject"
            disabled={busy}
            onClick={() =>
              onUpdate(booking.id, "CANCELLED")
            }
          >
            Cancel Booking
          </button>
        )}

      </div>
    </div>
  );
}