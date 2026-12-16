import { useEffect, useState } from "react";
import { Star } from "lucide-react";
import toast from "react-hot-toast";

import { getMyBookings } from "../services/bookingService";

import {
  getGivenReviews,
  getReceivedReviews,
  createReview
} from "../services/platformService";

import "../career.css";
import "../platform.css";

export default function Reviews() {
  const [bookings, setBookings] = useState([]);
  const [given, setGiven] = useState([]);
  const [received, setReceived] = useState([]);
  const [bookingId, setBookingId] = useState("");
  const [rating, setRating] = useState(5);
  const [feedback, setFeedback] = useState("");
  const [busy, setBusy] = useState(false);

  async function load() {
    try {
      const [b, g, r] = await Promise.all([
        getMyBookings(),
        getGivenReviews(),
        getReceivedReviews()
      ]);

      setBookings(b);
      setGiven(g);
      setReceived(r);
    } catch {
      toast.error("Unable to load reviews");
    }
  }

  useEffect(() => {
    load();
  }, []);

  const eligible = bookings.filter(b =>
    b.status === "COMPLETED" &&
    !given.some(r => r.bookingId === b.id)
  );

  async function submit(e) {
    e.preventDefault();

    if (!bookingId || !feedback.trim() || busy) return;

    setBusy(true);

    try {
      await createReview({
        bookingId: Number(bookingId),
        rating,
        feedback
      });

      toast.success("Review submitted");
      setFeedback("");
      setBookingId("");
      await load();
    } catch {
      toast.error("Unable to submit review");
    } finally {
      setBusy(false);
    }
  }

  const average = received.length
    ? (
        received.reduce((sum, r) => sum + r.rating, 0)
        / received.length
      ).toFixed(1)
    : "No ratings";

  return (
    <div className="career-page">
      <h1>Reviews & Ratings</h1>

      <div className="career-hero">
        <Star size={40} />
        <h2>Mentor Rating: {average}</h2>
        <p>{received.length} reviews received</p>
      </div>

      <form
        className="career-panel review-form"
        onSubmit={submit}
      >
        <h2>Write a Review</h2>

        <select
          value={bookingId}
          onChange={e => setBookingId(e.target.value)}
          required
        >
          <option value="">Select completed session</option>

          {eligible.map(b => (
            <option key={b.id} value={b.id}>
              {b.skillTitle}
            </option>
          ))}
        </select>

        <div className="rating-stars">
          {[1,2,3,4,5].map(n => (
            <button
              type="button"
              key={n}
              onClick={() => setRating(n)}
              aria-label={`${n} stars`}
            >
              <Star
                size={30}
                fill={n <= rating ? "#f59e0b" : "none"}
              />
            </button>
          ))}
        </div>

        <textarea
          rows={5}
          maxLength={2000}
          placeholder="Share your learning experience..."
          value={feedback}
          onChange={e => setFeedback(e.target.value)}
          required
        />

        <button disabled={busy || !bookingId}>
          Submit Review
        </button>
      </form>

      <h2>Received Reviews</h2>

      {received.length === 0 && <p>No reviews received yet.</p>}

      {received.map(r => (
        <div className="career-panel" key={r.id}>
          <div className="review-rating">
            {"★".repeat(r.rating)}
            {"☆".repeat(5 - r.rating)}
          </div>

          <p>{r.feedback}</p>
        </div>
      ))}

      <h2>Reviews Given</h2>

      {given.map(r => (
        <div className="career-panel" key={r.id}>
          <div className="review-rating">
            {"★".repeat(r.rating)}
          </div>
          <p>{r.feedback}</p>
        </div>
      ))}
    </div>
  );
}