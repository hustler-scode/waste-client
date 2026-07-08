import { useState } from "react";
import { createFeedback } from "../api/feedback";

const ISSUE_TYPES = ["Late Pickup", "Missed Pickup", "Poor Service", "Wrong Waste Type", "Other"];

const StarRating = ({ value, onChange }) => (
  <div style={{ display: "flex", gap: 6 }}>
    {[1, 2, 3, 4, 5].map((star) => (
      <button
        key={star}
        type="button"
        onClick={() => onChange(star)}
        style={{
          background: "none",
          border: "none",
          cursor: "pointer",
          fontSize: 28,
          color: star <= value ? "#f59e0b" : "#d1d5db",
          transition: "color 0.15s, transform 0.1s",
          transform: star <= value ? "scale(1.15)" : "scale(1)",
          padding: 0,
        }}
      >
        ★
      </button>
    ))}
  </div>
);

export default function FeedbackFormModal({ requestId, pickupAddress, onClose, onSuccess }) {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [issueType, setIssueType] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const ratingLabels = ["", "Poor", "Fair", "Good", "Very Good", "Excellent"];

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (rating === 0) { setError("Please select a rating."); return; }
    setError("");
    setLoading(true);
    try {
      await createFeedback({ requestId, rating, comment: comment || null, issueType: issueType || null });
      onSuccess?.();
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to submit feedback.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      position: "fixed", inset: 0, background: "rgba(0,0,0,0.55)",
      display: "flex", alignItems: "center", justifyContent: "center", zIndex: 3000
    }}>
      <div style={{
        background: "white", borderRadius: 16, width: "100%", maxWidth: 480,
        boxShadow: "0 25px 60px rgba(0,0,0,0.25)", overflow: "hidden"
      }}>
        {/* Header */}
        <div style={{ background: "linear-gradient(135deg, #4f46e5, #7c3aed)", padding: "20px 24px", color: "white" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div>
              <h3 style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>⭐ Rate Your Experience</h3>
              <p style={{ margin: "4px 0 0 0", fontSize: 12, opacity: 0.85 }}>{pickupAddress}</p>
            </div>
            <button onClick={onClose} style={{ background: "rgba(255,255,255,0.2)", border: "none", color: "white", padding: "6px 10px", borderRadius: 8, cursor: "pointer", fontSize: 16 }}>✕</button>
          </div>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} style={{ padding: 24 }}>
          {/* Star Rating */}
          <div style={{ textAlign: "center", marginBottom: 24 }}>
            <p style={{ color: "#64748b", fontSize: 13, marginBottom: 10 }}>How was your pickup experience?</p>
            <StarRating value={rating} onChange={setRating} />
            {rating > 0 && (
              <p style={{ color: "#4f46e5", fontWeight: 600, marginTop: 8, fontSize: 14 }}>
                {ratingLabels[rating]}
              </p>
            )}
          </div>

          {/* Issue Type (shown only for low ratings) */}
          {rating > 0 && rating <= 3 && (
            <div style={{ marginBottom: 16 }}>
              <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: "#374151", marginBottom: 6 }}>
                Issue Type
              </label>
              <select
                value={issueType}
                onChange={(e) => setIssueType(e.target.value)}
                style={{ width: "100%", padding: "10px 12px", borderRadius: 8, border: "1px solid #d1d5db", fontSize: 14 }}
              >
                <option value="">Select issue type (optional)</option>
                {ISSUE_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
          )}

          {/* Comment */}
          <div style={{ marginBottom: 20 }}>
            <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: "#374151", marginBottom: 6 }}>
              Comment <span style={{ color: "#9ca3af", fontWeight: 400 }}>(optional)</span>
            </label>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              rows={3}
              placeholder="Tell us more about your experience..."
              style={{ width: "100%", padding: "10px 12px", borderRadius: 8, border: "1px solid #d1d5db", fontSize: 14, resize: "vertical", boxSizing: "border-box" }}
            />
          </div>

          {error && (
            <div style={{ background: "#fef2f2", border: "1px solid #fecaca", color: "#b91c1c", padding: "10px 14px", borderRadius: 8, marginBottom: 16, fontSize: 13 }}>
              {error}
            </div>
          )}

          <div style={{ display: "flex", gap: 10 }}>
            <button
              type="submit"
              disabled={loading}
              style={{ flex: 1, background: "linear-gradient(135deg, #4f46e5, #7c3aed)", color: "white", border: "none", padding: "12px 0", borderRadius: 8, fontWeight: 600, cursor: loading ? "not-allowed" : "pointer", fontSize: 14 }}
            >
              {loading ? "Submitting..." : "Submit Feedback"}
            </button>
            <button
              type="button"
              onClick={onClose}
              style={{ flex: 1, background: "#f1f5f9", color: "#64748b", border: "none", padding: "12px 0", borderRadius: 8, fontWeight: 600, cursor: "pointer", fontSize: 14 }}
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
