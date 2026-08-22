import { useState, useEffect } from "react";
import { getAllFeedback, getFeedbackStats, resolveFeedback, deleteFeedback, createFeedback, updateFeedback } from "../api/feedback";
import { getPickupRequests } from "../api/pickup";

const RATING_COLORS = { 1: "#ef4444", 2: "#f97316", 3: "#f59e0b", 4: "#22c55e", 5: "#16a34a" };

function StarDisplay({ rating }) {
  return (
    <span>
      {[1, 2, 3, 4, 5].map((s) => (
        <span key={s} style={{ color: s <= rating ? "#f59e0b" : "#d1d5db", fontSize: 14 }}>★</span>
      ))}
    </span>
  );
}

function StatCard({ icon, label, value, color = "#4f46e5" }) {
  return (
    <div style={{ background: "white", border: "1px solid #e2e8f0", borderRadius: 12, padding: "16px 20px", display: "flex", alignItems: "center", gap: 14, boxShadow: "0 1px 4px rgba(0,0,0,0.05)" }}>
      <div style={{ width: 44, height: 44, borderRadius: 10, background: `${color}18`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22 }}>{icon}</div>
      <div>
        <p style={{ margin: 0, fontSize: 11, color: "#64748b", textTransform: "uppercase", letterSpacing: "0.05em", fontWeight: 600 }}>{label}</p>
        <p style={{ margin: "2px 0 0 0", fontSize: 22, fontWeight: 700, color: "#1e293b" }}>{value}</p>
      </div>
    </div>
  );
}

export default function FeedbackPage() {
  const [feedbacks, setFeedbacks] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ page: 1, pageSize: 10, minRating: "", maxRating: "", isResolved: "", issueType: "" });
  const [totalCount, setTotalCount] = useState(0);
  const [pickupRequests, setPickupRequests] = useState([]);
  const [resolveModal, setResolveModal] = useState(null); // { id, notes }
  const [formModal, setFormModal] = useState(null); // { isEdit, id, requestId, rating, comment, issueType }
  const [toast, setToast] = useState(null);

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleSaveFeedback = async () => {
    try {
      if (formModal.isEdit) {
        await updateFeedback(formModal.id, {
          rating: formModal.rating,
          comment: formModal.comment
        });
        showToast("Feedback updated successfully!");
      } else {
        await createFeedback({
          requestId: formModal.requestId,
          rating: formModal.rating,
          comment: formModal.comment,
          issueType: formModal.issueType
        });
        showToast("Feedback created successfully!");
      }
      setFormModal(null);
      fetchAll();
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to save feedback.", "error");
    }
  };

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [fbResult, statsResult] = await Promise.all([
        getAllFeedback(filters),
        getFeedbackStats(),
      ]);
      setFeedbacks(fbResult.items ?? []);
      setTotalCount(fbResult.totalCount ?? 0);
      setStats(statsResult);
    } catch (err) {
      console.error("Failed to load feedback", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchAll(); }, [filters]);
  
  useEffect(() => {
    const fetchRequests = async () => {
      try {
        const result = await getPickupRequests();
        setPickupRequests(result.items || (Array.isArray(result) ? result : []));
      } catch (err) {
        console.error("Failed to fetch pickup requests", err);
      }
    };
    fetchRequests();
  }, []);

  const handleResolve = async () => {
    try {
      await resolveFeedback(resolveModal.id, resolveModal.notes || null);
      showToast("Feedback resolved successfully!");
      setResolveModal(null);
      fetchAll();
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to resolve feedback.", "error");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this feedback permanently?")) return;
    try {
      await deleteFeedback(id);
      showToast("Feedback deleted.");
      fetchAll();
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to delete.", "error");
    }
  };

  const totalPages = Math.ceil(totalCount / filters.pageSize);

  return (
    <div style={{ padding: "0 4px" }}>
      {toast && (
        <div style={{
          position: "fixed", top: 20, right: 20, zIndex: 9999,
          background: toast.type === "error" ? "#fef2f2" : "#f0fdf4",
          border: `1px solid ${toast.type === "error" ? "#fecaca" : "#bbf7d0"}`,
          color: toast.type === "error" ? "#b91c1c" : "#166534",
          padding: "12px 20px", borderRadius: 10, fontWeight: 600, boxShadow: "0 4px 20px rgba(0,0,0,0.1)"
        }}>
          {toast.type === "error" ? "❌" : "✅"} {toast.msg}
        </div>
      )}

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
        <div>
          <h2 style={{ margin: 0, fontSize: 22, fontWeight: 700, color: "#1e293b" }}>⭐ Feedback Management</h2>
          <p style={{ margin: "4px 0 0 0", color: "#64748b", fontSize: 13 }}>Review, resolve, and analyze customer feedback</p>
        </div>
        <button
          onClick={() => setFormModal({ isEdit: false, requestId: "", rating: 5, comment: "", issueType: "" })}
          style={{ padding: "10px 16px", background: "#4f46e5", color: "white", border: "none", borderRadius: 8, cursor: "pointer", fontWeight: 600 }}
        >
          + Add Feedback
        </button>
      </div>

      {/* Stats Cards */}
      {stats && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 14, marginBottom: 28 }}>
          <StatCard icon="📝" label="Total Feedback" value={stats.totalFeedbacks} color="#4f46e5" />
          <StatCard icon="⭐" label="Avg Rating" value={`${(stats.averageRating ?? 0).toFixed(1)} / 5`} color="#f59e0b" />
          <StatCard icon="✅" label="Resolved" value={stats.resolvedFeedbacks} color="#22c55e" />
          <StatCard icon="🔴" label="Unresolved" value={stats.unresolvedFeedbacks} color="#ef4444" />
        </div>
      )}

      {/* Rating Bar Distribution */}
      {stats && (
        <div className="glass-card" style={{ width: "100%", boxSizing: "border-box", marginBottom: 24, padding: "16px 20px" }}>
          <h4 style={{ margin: "0 0 14px 0", fontSize: 14, color: "#374151" }}>Rating Distribution</h4>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {[5, 4, 3, 2, 1].map((star) => {
              const count = stats.ratingDistribution?.[star] ?? 0;
              const pct = stats.totalFeedbacks > 0 ? (count / stats.totalFeedbacks) * 100 : 0;
              return (
                <div key={star} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <span style={{ width: 16, fontSize: 12, fontWeight: 600, color: RATING_COLORS[star] }}>{star}★</span>
                  <div style={{ flex: 1, height: 10, background: "#f1f5f9", borderRadius: 5, overflow: "hidden" }}>
                    <div style={{ height: "100%", width: `${pct}%`, background: RATING_COLORS[star], borderRadius: 5, transition: "width 0.5s" }} />
                  </div>
                  <span style={{ fontSize: 12, color: "#64748b", width: 28, textAlign: "right" }}>{count}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="glass-card" style={{ width: "100%", boxSizing: "border-box", marginBottom: 20, padding: "14px 16px" }}>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
          <select value={filters.minRating} onChange={(e) => setFilters({ ...filters, minRating: e.target.value, page: 1 })} style={{ padding: "8px 12px", borderRadius: 8, border: "1px solid #d1d5db", fontSize: 13 }}>
            <option value="">Min Rating</option>
            {[1, 2, 3, 4, 5].map((r) => <option key={r} value={r}>{r} ★</option>)}
          </select>
          <select value={filters.maxRating} onChange={(e) => setFilters({ ...filters, maxRating: e.target.value, page: 1 })} style={{ padding: "8px 12px", borderRadius: 8, border: "1px solid #d1d5db", fontSize: 13 }}>
            <option value="">Max Rating</option>
            {[1, 2, 3, 4, 5].map((r) => <option key={r} value={r}>{r} ★</option>)}
          </select>
          <select value={filters.isResolved} onChange={(e) => setFilters({ ...filters, isResolved: e.target.value, page: 1 })} style={{ padding: "8px 12px", borderRadius: 8, border: "1px solid #d1d5db", fontSize: 13 }}>
            <option value="">All Statuses</option>
            <option value="false">Unresolved</option>
            <option value="true">Resolved</option>
          </select>
          <button onClick={() => setFilters({ page: 1, pageSize: 10, minRating: "", maxRating: "", isResolved: "", issueType: "" })} style={{ padding: "8px 16px", borderRadius: 8, border: "1px solid #d1d5db", background: "#f8fafc", cursor: "pointer", fontSize: 13 }}>
            Reset
          </button>
          <span style={{ marginLeft: "auto", fontSize: 13, color: "#64748b" }}>{totalCount} results</span>
        </div>
      </div>

      {/* Table */}
      <div className="glass-card" style={{ width: "100%", boxSizing: "border-box", overflowX: "auto", padding: 0 }}>
        {loading ? (
          <div style={{ padding: 40, textAlign: "center", color: "#64748b" }}>Loading feedback...</div>
        ) : feedbacks.length === 0 ? (
          <div style={{ padding: 40, textAlign: "center", color: "#94a3b8" }}>
            <div style={{ fontSize: 40, marginBottom: 10 }}>⭐</div>
            <p>No feedback found.</p>
          </div>
        ) : (
          <table className="user-table" style={{ margin: 0 }}>
            <thead>
              <tr>
                <th>ID</th>
                <th>User</th>
                <th>Address</th>
                <th>Rating</th>
                <th>Issue</th>
                <th>Comment</th>
                <th>Status</th>
                <th>Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {feedbacks.map((fb) => (
                <tr key={fb.id}>
                  <td>#{fb.id}</td>
                  <td>
                    <div style={{ fontWeight: 600, fontSize: 13 }}>{fb.userName}</div>
                    <div style={{ fontSize: 11, color: "#94a3b8" }}>{fb.userEmail}</div>
                  </td>
                  <td style={{ maxWidth: 160, fontSize: 12, color: "#475569" }}>{fb.pickupAddress}</td>
                  <td>
                    <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 2 }}>
                      <StarDisplay rating={fb.rating} />
                      <span style={{ fontSize: 11, color: RATING_COLORS[fb.rating], fontWeight: 700 }}>{fb.rating}/5</span>
                    </div>
                  </td>
                  <td>
                    {fb.issueType ? (
                      <span style={{ background: "#fff7ed", color: "#c2410c", padding: "2px 8px", borderRadius: 12, fontSize: 11, fontWeight: 600 }}>{fb.issueType}</span>
                    ) : <span style={{ color: "#94a3b8", fontSize: 12 }}>—</span>}
                  </td>
                  <td style={{ maxWidth: 200, fontSize: 12, color: "#475569", fontStyle: fb.comment ? "normal" : "italic" }}>
                    {fb.comment ? (fb.comment.length > 80 ? fb.comment.slice(0, 80) + "..." : fb.comment) : "No comment"}
                  </td>
                  <td>
                    {fb.isResolved ? (
                      <span style={{ background: "#d1fae5", color: "#065f46", padding: "2px 10px", borderRadius: 12, fontSize: 11, fontWeight: 700 }}>✅ Resolved</span>
                    ) : (
                      <span style={{ background: "#fee2e2", color: "#991b1b", padding: "2px 10px", borderRadius: 12, fontSize: 11, fontWeight: 700 }}>⏳ Open</span>
                    )}
                    {fb.isResolved && fb.resolvedByName && (
                      <div style={{ fontSize: 10, color: "#94a3b8", marginTop: 2 }}>by {fb.resolvedByName}</div>
                    )}
                  </td>
                  <td style={{ fontSize: 12, color: "#64748b" }}>{new Date(fb.createdAt).toLocaleDateString()}</td>
                  <td>
                    <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                      {!fb.isResolved && (
                        <button
                          onClick={() => setResolveModal({ id: fb.id, notes: "" })}
                          style={{ padding: "4px 10px", fontSize: 11, background: "#22c55e", color: "white", border: "none", borderRadius: 6, cursor: "pointer", fontWeight: 600 }}
                        >
                          ✅ Resolve
                        </button>
                      )}
                      <button
                        onClick={() => setFormModal({ isEdit: true, id: fb.id, requestId: fb.requestId, rating: fb.rating, comment: fb.comment || "", issueType: fb.issueType || "" })}
                        style={{ padding: "4px 10px", fontSize: 11, background: "#3b82f6", color: "white", border: "none", borderRadius: 6, cursor: "pointer", fontWeight: 600 }}
                      >
                        ✏️ Edit
                      </button>
                      <button
                        onClick={() => handleDelete(fb.id)}
                        style={{ padding: "4px 10px", fontSize: 11, background: "#ef4444", color: "white", border: "none", borderRadius: 6, cursor: "pointer", fontWeight: 600 }}
                      >
                        🗑
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 16 }}>
          <button disabled={filters.page <= 1} onClick={() => setFilters({ ...filters, page: filters.page - 1 })} style={{ padding: "8px 16px", borderRadius: 8, border: "1px solid #d1d5db", cursor: "pointer" }}>← Previous</button>
          <span style={{ fontSize: 13, color: "#64748b" }}>Page {filters.page} of {totalPages}</span>
          <button disabled={filters.page >= totalPages} onClick={() => setFilters({ ...filters, page: filters.page + 1 })} style={{ padding: "8px 16px", borderRadius: 8, border: "1px solid #d1d5db", cursor: "pointer" }}>Next →</button>
        </div>
      )}

      {/* Resolve Modal */}
      {resolveModal && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 3000 }}>
          <div style={{ background: "white", borderRadius: 14, width: 420, boxShadow: "0 20px 60px rgba(0,0,0,0.2)", overflow: "hidden" }}>
            <div style={{ background: "#22c55e", padding: "16px 20px", color: "white" }}>
              <h3 style={{ margin: 0, fontWeight: 700 }}>✅ Resolve Feedback #{resolveModal.id}</h3>
            </div>
            <div style={{ padding: 20 }}>
              <label style={{ fontSize: 13, fontWeight: 600, color: "#374151", display: "block", marginBottom: 6 }}>Resolution Notes (optional)</label>
              <textarea
                rows={3}
                value={resolveModal.notes}
                onChange={(e) => setResolveModal({ ...resolveModal, notes: e.target.value })}
                placeholder="Describe how this was resolved..."
                style={{ width: "100%", padding: "10px 12px", borderRadius: 8, border: "1px solid #d1d5db", fontSize: 14, boxSizing: "border-box", resize: "vertical" }}
              />
              <div style={{ display: "flex", gap: 10, marginTop: 16 }}>
                <button onClick={handleResolve} style={{ flex: 1, background: "#22c55e", color: "white", border: "none", padding: "11px 0", borderRadius: 8, fontWeight: 600, cursor: "pointer" }}>Mark Resolved</button>
                <button onClick={() => setResolveModal(null)} style={{ flex: 1, background: "#f1f5f9", color: "#64748b", border: "none", padding: "11px 0", borderRadius: 8, fontWeight: 600, cursor: "pointer" }}>Cancel</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Create / Edit Form Modal */}
      {formModal && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 3000 }}>
          <div style={{ background: "white", borderRadius: 14, width: 420, boxShadow: "0 20px 60px rgba(0,0,0,0.2)", overflow: "hidden" }}>
            <div style={{ background: formModal.isEdit ? "#3b82f6" : "#4f46e5", padding: "16px 20px", color: "white" }}>
              <h3 style={{ margin: 0, fontWeight: 700 }}>{formModal.isEdit ? "✏️ Edit Feedback" : "+ Add Feedback"}</h3>
            </div>
            <div style={{ padding: 20 }}>
              
              {!formModal.isEdit && (
                <div style={{ marginBottom: 12 }}>
                  <label style={{ fontSize: 13, fontWeight: 600, color: "#374151", display: "block", marginBottom: 6 }}>Request Reference</label>
                  <select
                    value={formModal.requestId}
                    onChange={(e) => setFormModal({ ...formModal, requestId: e.target.value ? parseInt(e.target.value) : "" })}
                    style={{ width: "100%", padding: "10px 12px", borderRadius: 8, border: "1px solid #d1d5db", boxSizing: "border-box", backgroundColor: "white" }}
                  >
                    <option value="">Select a request...</option>
                    {pickupRequests.map(r => (
                      <option key={r.id} value={r.id}>
                        {`${r.userId || ''}${r.id}${r.userName || ''}`}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div style={{ marginBottom: 12 }}>
                <label style={{ fontSize: 13, fontWeight: 600, color: "#374151", display: "block", marginBottom: 6 }}>Rating (1-5)</label>
                <input
                  type="number"
                  min="1"
                  max="5"
                  value={formModal.rating}
                  onChange={(e) => setFormModal({ ...formModal, rating: parseInt(e.target.value) })}
                  style={{ width: "100%", padding: "10px 12px", borderRadius: 8, border: "1px solid #d1d5db", boxSizing: "border-box" }}
                />
              </div>

              {!formModal.isEdit && (
                <div style={{ marginBottom: 12 }}>
                  <label style={{ fontSize: 13, fontWeight: 600, color: "#374151", display: "block", marginBottom: 6 }}>Issue Type</label>
                  <input
                    type="text"
                    value={formModal.issueType}
                    onChange={(e) => setFormModal({ ...formModal, issueType: e.target.value })}
                    placeholder="e.g. Delay, Driver Behavior..."
                    style={{ width: "100%", padding: "10px 12px", borderRadius: 8, border: "1px solid #d1d5db", boxSizing: "border-box" }}
                  />
                </div>
              )}

              <div style={{ marginBottom: 16 }}>
                <label style={{ fontSize: 13, fontWeight: 600, color: "#374151", display: "block", marginBottom: 6 }}>Comment</label>
                <textarea
                  rows={3}
                  value={formModal.comment}
                  onChange={(e) => setFormModal({ ...formModal, comment: e.target.value })}
                  style={{ width: "100%", padding: "10px 12px", borderRadius: 8, border: "1px solid #d1d5db", boxSizing: "border-box", resize: "vertical" }}
                />
              </div>

              <div style={{ display: "flex", gap: 10 }}>
                <button onClick={handleSaveFeedback} style={{ flex: 1, background: formModal.isEdit ? "#3b82f6" : "#4f46e5", color: "white", border: "none", padding: "11px 0", borderRadius: 8, fontWeight: 600, cursor: "pointer" }}>Save</button>
                <button onClick={() => setFormModal(null)} style={{ flex: 1, background: "#f1f5f9", color: "#64748b", border: "none", padding: "11px 0", borderRadius: 8, fontWeight: 600, cursor: "pointer" }}>Cancel</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
