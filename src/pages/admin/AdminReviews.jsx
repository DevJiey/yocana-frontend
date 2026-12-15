import { useEffect, useMemo, useState } from "react"
import { AnimatePresence, motion } from "motion/react"
import {
  FiCheck,
  FiEyeOff,
  FiMessageSquare,
  FiRefreshCw,
  FiSearch,
  FiStar,
  FiTrash2,
  FiX,
} from "react-icons/fi"

import { API_URL } from "../../config/api"
import AdminLayout from "../../layouts/AdminLayout"
import BrandLoader from "../../components/BrandLoader"

function AdminReviews() {
  const [reviews, setReviews] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [filter, setFilter] = useState("all")
  const [search, setSearch] = useState("")

  const [busyId, setBusyId] = useState(null)
  const [replyingId, setReplyingId] = useState(null)
  const [replyDraft, setReplyDraft] = useState("")
  const [previewPhoto, setPreviewPhoto] = useState("")
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [loaderOpen, setLoaderOpen] = useState(false)
  const [loaderStatus, setLoaderStatus] = useState("loading")
  const [loaderMessage, setLoaderMessage] = useState("")

  const token = localStorage.getItem("yocana_token")

  const loadReviews = async () => {
    try {
      setLoading(true)
      setError("")

      const response = await fetch(`${API_URL}/api/reviews/admin`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      const data = await response.json()
      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to load reviews")
      }

      setReviews(data.reviews || [])
    } catch (err) {
      setError(err.message || "Failed to load reviews")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadReviews()
  }, [])

  const updateReview = async (reviewId, payload) => {
    try {
      setBusyId(reviewId)
      setError("")

      const response = await fetch(`${API_URL}/api/reviews/admin/${reviewId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      })

      const data = await response.json()
      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to update review")
      }

      setReviews((prev) =>
        prev.map((item) => (item.id === reviewId ? data.review : item))
      )

      if (replyingId === reviewId && "admin_reply" in payload) {
        setReplyingId(null)
        setReplyDraft("")
      }
    } catch (err) {
      setError(err.message || "Failed to update review")
    } finally {
      setBusyId(null)
    }
  }

  const confirmDeleteReview = async () => {
    if (!deleteTarget) return
    const reviewId = deleteTarget.id

    try {
      setBusyId(reviewId)
      setError("")
      setDeleteTarget(null)
      setLoaderStatus("loading")
      setLoaderMessage("Deleting review")
      setLoaderOpen(true)

      const response = await fetch(`${API_URL}/api/reviews/admin/${reviewId}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      const data = await response.json()
      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to delete review")
      }

      setReviews((prev) => prev.filter((item) => item.id !== reviewId))
      setLoaderStatus("success")
      setLoaderMessage("Review deleted")

      setTimeout(() => {
        setLoaderOpen(false)
      }, 1200)
    } catch (err) {
      setLoaderOpen(false)
      setError(err.message || "Failed to delete review")
    } finally {
      setBusyId(null)
    }
  }

  const counts = useMemo(() => {
    return {
      all: reviews.length,
      pending: reviews.filter((r) => r.status === "pending").length,
      approved: reviews.filter((r) => r.status === "approved").length,
      hidden: reviews.filter((r) => r.status === "hidden").length,
      featured: reviews.filter((r) => r.is_featured).length,
    }
  }, [reviews])

  const filteredReviews = useMemo(() => {
    const q = search.trim().toLowerCase()
    return reviews.filter((r) => {
      if (filter === "featured" && !r.is_featured) return false
      if (
        ["pending", "approved", "hidden"].includes(filter) &&
        r.status !== filter
      ) {
        return false
      }
      if (!q) return true
      return (
        (r.customer_name || "").toLowerCase().includes(q) ||
        (r.product_name || "").toLowerCase().includes(q) ||
        (r.review_text || "").toLowerCase().includes(q)
      )
    })
  }, [reviews, filter, search])

  const formatDate = (value) => {
    if (!value) return "—"
    return new Date(value).toLocaleString("en-PH", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
    })
  }

  const statusBadgeClass = (status) => {
    if (status === "approved") {
      return "border-emerald-500/30 bg-emerald-500/10 text-emerald-400"
    }
    if (status === "pending") {
      return "border-yellow-500/30 bg-yellow-500/10 text-yellow-400"
    }
    return "border-white/15 bg-white/5 text-white/45"
  }

  return (
    <AdminLayout>
      <BrandLoader
        show={loaderOpen}
        status={loaderStatus}
        message={loaderMessage}
      />
      <div className="px-4 py-7 sm:px-5 md:px-8">
        <div className="mx-auto max-w-6xl">
          {/* HEADER */}
          <div className="flex flex-col gap-4 border-b border-white/10 pb-6 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-[8px] uppercase tracking-[0.3em] text-[#D4AF37]">
                Moderation
              </p>
              <h1 className="mt-2 text-2xl font-medium text-white sm:text-3xl">
                Customer Reviews
              </h1>
              <p className="mt-1.5 text-xs text-white/40">
                Approve reviews to publish them on the landing page &amp; product
                pages, pin standout reviews as Featured, or add a YOCANA reply.
              </p>
            </div>

            <button
              type="button"
              onClick={loadReviews}
              disabled={loading}
              className="inline-flex w-fit items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-[10px] uppercase tracking-[0.18em] text-white/70 transition hover:border-[#D4AF37]/50 hover:text-[#D4AF37] disabled:opacity-50"
            >
              <FiRefreshCw size={13} className={loading ? "animate-spin" : ""} />
              <span>Refresh</span>
            </button>
          </div>

          {/* SUMMARY CARDS */}
          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              { label: "Pending Approval", value: counts.pending, accent: "text-yellow-400" },
              { label: "Published", value: counts.approved, accent: "text-emerald-400" },
              { label: "Featured", value: counts.featured, accent: "text-[#D4AF37]" },
              { label: "Total Submitted", value: counts.all, accent: "text-white" },
            ].map((stat) => (
              <div
                key={stat.label}
                className="rounded-xl border border-white/10 bg-[#080808]/80 p-4"
              >
                <p className="text-[8px] uppercase tracking-[0.22em] text-white/35">
                  {stat.label}
                </p>
                <p className={`mt-2 text-2xl font-semibold ${stat.accent}`}>
                  {stat.value}
                </p>
              </div>
            ))}
          </div>

          {/* FILTER TABS + SEARCH */}
          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap gap-2">
              {[
                { id: "all", label: `All (${counts.all})` },
                { id: "pending", label: `Pending (${counts.pending})` },
                { id: "approved", label: `Approved (${counts.approved})` },
                { id: "featured", label: `Featured (${counts.featured})` },
                { id: "hidden", label: `Hidden (${counts.hidden})` },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilter(tab.id)}
                  className={`rounded-full px-3.5 py-1.5 text-[10px] font-medium uppercase tracking-[0.14em] transition ${
                    filter === tab.id
                      ? "bg-[#D4AF37] text-[#050505]"
                      : "border border-white/10 bg-[#080808] text-white/55 hover:border-[#D4AF37]/40 hover:text-white"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="relative w-full sm:w-64">
              <FiSearch
                size={13}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-white/30"
              />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search reviews..."
                className="h-9 w-full rounded-full border border-white/10 bg-[#080808] pl-9 pr-4 text-xs text-white outline-none placeholder:text-white/25 focus:border-[#D4AF37]/50"
              />
            </div>
          </div>

          {error && (
            <div className="mt-5 rounded-xl border border-red-500/25 bg-red-500/10 p-4 text-xs text-red-400">
              {error}
            </div>
          )}

          {/* REVIEW LIST */}
          <div className="mt-6 space-y-4">
            {loading ? (
              <div className="rounded-2xl border border-white/10 bg-[#080808]/80 p-10 text-center text-xs text-white/40">
                Loading reviews...
              </div>
            ) : filteredReviews.length === 0 ? (
              <div className="rounded-2xl border border-white/10 bg-[#080808]/80 p-10 text-center">
                <p className="text-sm text-white/70">No reviews found.</p>
                <p className="mt-1 text-xs text-white/35">
                  When customers submit reviews from the website, they will appear
                  here for your approval.
                </p>
              </div>
            ) : (
              filteredReviews.map((review) => {
                const isBusy = busyId === review.id
                const isReplying = replyingId === review.id

                return (
                  <article
                    key={review.id}
                    className={`rounded-2xl border p-5 transition ${
                      review.is_featured
                        ? "border-[#D4AF37]/40 bg-[#D4AF37]/[0.04]"
                        : "border-white/10 bg-[#080808]/85"
                    }`}
                  >
                    <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                      {/* LEFT CONTENT */}
                      <div className="flex min-w-0 flex-1 gap-4">
                        {review.photo_data && (
                          <button
                            type="button"
                            onClick={() => setPreviewPhoto(review.photo_data)}
                            className="h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-white/15 bg-black transition hover:border-[#D4AF37]"
                            title="Click to enlarge photo"
                          >
                            <img
                              src={review.photo_data}
                              alt={review.customer_name}
                              className="h-full w-full object-cover"
                            />
                          </button>
                        )}

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className={`rounded-full border px-2.5 py-0.5 text-[8px] font-semibold uppercase tracking-[0.18em] ${statusBadgeClass(
                                review.status
                              )}`}
                            >
                              {review.status}
                            </span>

                            <span className="rounded-full border border-[#D4AF37]/30 bg-[#D4AF37]/[0.07] px-2.5 py-0.5 text-[8px] font-semibold uppercase tracking-[0.16em] text-[#D4AF37]">
                              {review.product_name}
                            </span>

                            {review.is_featured && (
                              <span className="rounded-full bg-[#D4AF37] px-2.5 py-0.5 text-[8px] font-bold uppercase tracking-[0.16em] text-[#050505]">
                                Featured
                              </span>
                            )}
                          </div>

                          <div className="mt-2.5 flex flex-wrap items-center gap-2.5">
                            <div className="flex items-center gap-0.5 text-[#D4AF37]">
                              {[1, 2, 3, 4, 5].map((star) => (
                                <FiStar
                                  key={star}
                                  size={12}
                                  className={
                                    star <= Number(review.rating)
                                      ? "text-[#D4AF37]"
                                      : "text-white/20"
                                  }
                                  fill={
                                    star <= Number(review.rating)
                                      ? "currentColor"
                                      : "none"
                                  }
                                />
                              ))}
                            </div>
                            <p className="text-sm font-medium text-white">
                              {review.customer_name}
                            </p>
                            <span className="text-[11px] text-white/35">
                              · {formatDate(review.created_at)}
                            </span>
                            {review.helpful_count > 0 && (
                              <span className="text-[11px] text-white/40">
                                · {review.helpful_count} helpful
                              </span>
                            )}
                          </div>

                          <p className="mt-3 text-sm leading-6 text-white/80">
                            “{review.review_text}”
                          </p>

                          {review.admin_reply && !isReplying && (
                            <div className="mt-3 rounded-xl border border-white/10 bg-white/[0.03] p-3">
                              <p className="text-[8px] font-semibold uppercase tracking-[0.2em] text-[#D4AF37]">
                                Reply from YOCANA
                              </p>
                              <p className="mt-1 text-xs text-white/65">
                                {review.admin_reply}
                              </p>
                            </div>
                          )}

                          {isReplying && (
                            <div className="mt-3 space-y-2">
                              <textarea
                                rows={2}
                                value={replyDraft}
                                onChange={(e) => setReplyDraft(e.target.value)}
                                placeholder="Write an official thank-you reply from YOCANA..."
                                className="w-full rounded-xl border border-white/15 bg-[#050505] p-3 text-xs text-white outline-none focus:border-[#D4AF37]/50"
                              />
                              <div className="flex flex-wrap gap-2">
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() =>
                                    updateReview(review.id, {
                                      admin_reply: replyDraft.trim() || null,
                                    })
                                  }
                                  className="rounded-full bg-[#D4AF37] px-4 py-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#050505] transition hover:bg-[#E1C35B] disabled:opacity-50"
                                >
                                  Save Reply
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setReplyingId(null)
                                    setReplyDraft("")
                                  }}
                                  className="rounded-full border border-white/10 px-4 py-1.5 text-[10px] uppercase tracking-[0.16em] text-white/50 hover:text-white"
                                >
                                  Cancel
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* RIGHT ACTIONS */}
                      <div className="flex flex-wrap items-center gap-2 md:shrink-0 md:flex-col md:items-end">
                        {review.status !== "approved" ? (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() =>
                              updateReview(review.id, { status: "approved" })
                            }
                            className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-3.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-emerald-300 border border-emerald-500/35 transition hover:bg-emerald-500/30 disabled:opacity-50"
                          >
                            <FiCheck size={12} />
                            <span>Approve &amp; Publish</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() =>
                              updateReview(review.id, { status: "hidden" })
                            }
                            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] px-3.5 py-1.5 text-[10px] font-medium uppercase tracking-[0.14em] text-white/60 transition hover:border-white/30 hover:text-white disabled:opacity-50"
                          >
                            <FiEyeOff size={12} />
                            <span>Hide</span>
                          </button>
                        )}

                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() =>
                            updateReview(review.id, {
                              is_featured: !review.is_featured,
                            })
                          }
                          className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-[10px] font-medium uppercase tracking-[0.14em] transition disabled:opacity-50 ${
                            review.is_featured
                              ? "border-[#D4AF37] bg-[#D4AF37]/20 text-[#D4AF37]"
                              : "border-white/10 bg-white/[0.03] text-white/55 hover:border-[#D4AF37]/40 hover:text-[#D4AF37]"
                          }`}
                        >
                          <FiStar
                            size={12}
                            fill={review.is_featured ? "currentColor" : "none"}
                          />
                          <span>
                            {review.is_featured ? "Unfeature" : "Feature"}
                          </span>
                        </button>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => {
                              setReplyingId(review.id)
                              setReplyDraft(review.admin_reply || "")
                            }}
                            className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 text-[10px] uppercase tracking-[0.14em] text-white/55 transition hover:border-[#D4AF37]/40 hover:text-[#D4AF37] disabled:opacity-50"
                          >
                            <FiMessageSquare size={12} />
                            <span>{review.admin_reply ? "Edit Reply" : "Reply"}</span>
                          </button>

                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => setDeleteTarget(review)}
                            className="inline-flex items-center justify-center rounded-full border border-red-500/20 bg-red-500/[0.06] p-1.5 text-red-400 transition hover:bg-red-500/20 disabled:opacity-50"
                            title="Delete review"
                          >
                            <FiTrash2 size={13} />
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                )
              })
            )}
          </div>
        </div>
      </div>

      {/* DELETE CONFIRMATION MODAL */}
      <AnimatePresence>
        {deleteTarget && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setDeleteTarget(null)}
            className="fixed inset-0 z-[90] flex items-center justify-center bg-black/80 px-4 py-6 backdrop-blur-md"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              transition={{ duration: 0.22 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-md rounded-2xl border border-red-500/25 bg-[#0b0b0b] p-6 shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                aria-label="Close delete modal"
                className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full border border-white/10 text-white/50 transition hover:border-white/30 hover:text-white"
              >
                <FiX size={15} />
              </button>

              <div className="flex h-11 w-11 items-center justify-center rounded-full border border-red-500/30 bg-red-500/10 text-red-400">
                <FiTrash2 size={18} />
              </div>

              <h3 className="mt-4 text-lg font-medium text-white">
                Delete Customer Review?
              </h3>

              <p className="mt-1.5 text-xs leading-5 text-white/45">
                This will permanently remove{" "}
                <span className="font-medium text-white/85">
                  {deleteTarget.customer_name}
                </span>
                &apos;s review for{" "}
                <span className="text-[#D4AF37]">
                  {deleteTarget.product_name}
                </span>
                . This action cannot be undone.
              </p>

              <div className="mt-4 rounded-xl border border-white/10 bg-[#050505] p-3">
                <p className="line-clamp-3 font-serif text-xs italic leading-5 text-white/70">
                  “{deleteTarget.review_text}”
                </p>
              </div>

              <div className="mt-6 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setDeleteTarget(null)}
                  className="rounded-full border border-white/15 bg-white/[0.03] px-5 py-2 text-[10px] font-medium uppercase tracking-[0.18em] text-white/60 transition hover:border-white/30 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={confirmDeleteReview}
                  className="rounded-full border border-red-500/40 bg-red-500/20 px-5 py-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-red-300 transition hover:bg-red-500/30"
                >
                  Delete Review
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* PHOTO LIGHTBOX */}
      {previewPhoto && (
        <div
          onClick={() => setPreviewPhoto("")}
          className="fixed inset-0 z-[90] flex items-center justify-center bg-black/85 p-4 backdrop-blur-md"
        >
          <div className="relative max-h-[85vh] max-w-xl">
            <button
              type="button"
              onClick={() => setPreviewPhoto("")}
              className="absolute -right-3 -top-3 flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-black text-white hover:border-[#D4AF37] hover:text-[#D4AF37]"
            >
              <FiX size={16} />
            </button>
            <img
              src={previewPhoto}
              alt="Customer review"
              className="max-h-[82vh] w-auto rounded-2xl border border-white/15 object-contain"
            />
          </div>
        </div>
      )}
    </AdminLayout>
  )
}

export default AdminReviews
