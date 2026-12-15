import { useMemo, useState } from "react"
import { motion, AnimatePresence } from "motion/react"
import {
  FiStar,
  FiEdit3,
  FiCheck,
  FiX,
  FiCamera,
  FiThumbsUp,
} from "react-icons/fi"
import GoldDustGalaxy from "./GoldDustGalaxy"
import { INITIAL_REVIEWS, getReviewStats } from "../data/reviews"

const FILTERS = [
  { id: "all", label: "All reviews" },
  { id: "photos", label: "With photos" },
  { id: "homme", label: "Pour Homme" },
  { id: "femme", label: "Pour Femme" },
]

function StarRow({ rating = 5, size = 13 }) {
  return (
    <div className="flex items-center gap-1" aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((star) => {
        const filled = star <= Math.round(rating)
        return (
          <FiStar
            key={star}
            size={size}
            className={filled ? "text-[#D4AF37]" : "text-white/20"}
            fill={filled ? "currentColor" : "none"}
          />
        )
      })}
    </div>
  )
}

function Testimonials() {
  const [activeFilter, setActiveFilter] = useState("all")
  const [showAllTextReviews, setShowAllTextReviews] = useState(false)
  const [helpfulVotes, setHelpfulVotes] = useState({})

  // Write a Review modal state
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [reviewName, setReviewName] = useState("")
  const [reviewProduct, setReviewProduct] = useState("Pour Homme")
  const [reviewRating, setReviewRating] = useState(5)
  const [hoverRating, setHoverRating] = useState(0)
  const [reviewText, setReviewText] = useState("")
  const [reviewPhotoPreview, setReviewPhotoPreview] = useState("")
  const [reviewSubmitted, setReviewSubmitted] = useState(false)

  const stats = useMemo(() => getReviewStats(INITIAL_REVIEWS), [])

  const filteredReviews = useMemo(() => {
    if (activeFilter === "photos") {
      return INITIAL_REVIEWS.filter((r) => Boolean(r.photo))
    }
    if (activeFilter === "homme") {
      return INITIAL_REVIEWS.filter(
        (r) => r.productSlug === "homme" || r.productSlug === "both"
      )
    }
    if (activeFilter === "femme") {
      return INITIAL_REVIEWS.filter(
        (r) => r.productSlug === "femme" || r.productSlug === "both"
      )
    }
    return INITIAL_REVIEWS
  }, [activeFilter])

  const photoReviews = useMemo(
    () => filteredReviews.filter((r) => Boolean(r.photo)),
    [filteredReviews]
  )

  const textReviews = useMemo(
    () => filteredReviews.filter((r) => !r.photo),
    [filteredReviews]
  )

  const visibleTextReviews = showAllTextReviews
    ? textReviews
    : textReviews.slice(0, 3)

  const toggleHelpful = (id) => {
    setHelpfulVotes((prev) => ({
      ...prev,
      [id]: !prev[id],
    }))
  }

  const handlePhotoChange = (event) => {
    const file = event.target.files?.[0]
    if (!file) return
    const url = URL.createObjectURL(file)
    setReviewPhotoPreview(url)
  }

  const handleSubmitReview = (event) => {
    event.preventDefault()
    if (!reviewName.trim() || !reviewText.trim()) return
    setReviewSubmitted(true)
  }

  const resetModal = () => {
    setIsModalOpen(false)
    setTimeout(() => {
      setReviewName("")
      setReviewProduct("Pour Homme")
      setReviewRating(5)
      setHoverRating(0)
      setReviewText("")
      setReviewPhotoPreview("")
      setReviewSubmitted(false)
    }, 250)
  }

  return (
    <section
      id="reviews"
      className="relative overflow-hidden bg-[#050505] px-5 py-16 sm:py-20 md:px-8 md:py-24"
    >
      <GoldDustGalaxy />

      <div className="relative z-10 mx-auto max-w-6xl">
        {/* HEADER ROW */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mb-8 flex flex-col gap-5 sm:mb-10 md:flex-row md:items-end md:justify-between"
        >
          <div>
            <p className="mb-2 text-[9px] font-medium uppercase tracking-[0.38em] text-[#D4AF37] sm:mb-3 sm:text-[10px]">
              What They Say
            </p>

            <h2 className="max-w-2xl text-2xl font-medium leading-[1.12] tracking-[-0.03em] text-[#F5F5F5] sm:text-4xl md:text-5xl">
              Worn with confidence.
              <span className="block text-white/35">
                Remembered by others.
              </span>
            </h2>

            <p className="mt-3 text-xs text-white/45 sm:text-sm">
              Real reviews and photos from verified YOCANA customers.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setIsModalOpen(true)}
            className="inline-flex w-fit items-center gap-2 rounded-full bg-[#D4AF37] px-5 py-2.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#050505] shadow-[0_6px_24px_rgba(212,175,55,0.28)] transition duration-300 hover:scale-[1.02] hover:bg-[#E1C35B] active:scale-95"
          >
            <FiEdit3 size={13} />
            <span>Write a Review</span>
          </button>
        </motion.div>

        {/* RATING SUMMARY CARD */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.55 }}
          className="rounded-2xl border border-white/[0.09] bg-[#0b0b0b]/85 p-5 shadow-[inset_0_1px_1px_rgba(255,255,255,0.06)] backdrop-blur-xl sm:p-7 md:p-8"
        >
          <div className="grid grid-cols-1 items-center gap-6 md:grid-cols-[170px_1fr_240px] md:gap-8">
            {/* Overall Score */}
            <div className="flex flex-col items-start">
              <p className="text-5xl font-semibold tracking-tight text-white sm:text-6xl">
                {stats.average.toFixed(1)}
              </p>
              <div className="mt-2.5">
                <StarRow rating={stats.average} size={15} />
              </div>
              <p className="mt-2 text-[11px] text-white/40">
                Based on {stats.total} verified reviews
              </p>
            </div>

            {/* 5-to-1 Breakdown Bars */}
            <div className="space-y-2">
              {stats.breakdown.map((row) => (
                <div
                  key={row.star}
                  className="grid grid-cols-[28px_1fr_36px] items-center gap-3 text-[11px]"
                >
                  <span className="flex items-center gap-1 font-medium text-white/60">
                    {row.star}
                    <span className="text-[#D4AF37]">★</span>
                  </span>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.08]">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#D4AF37]/80 to-[#F3D977]"
                      style={{ width: `${row.percentage}%` }}
                    />
                  </div>
                  <span className="text-right text-[10px] tabular-nums text-white/45">
                    {row.percentage}%
                  </span>
                </div>
              ))}
            </div>

            {/* Signature Breakdown Pills */}
            <div className="space-y-2.5">
              <button
                type="button"
                onClick={() =>
                  setActiveFilter((prev) => (prev === "homme" ? "all" : "homme"))
                }
                className={`flex w-full items-center justify-between rounded-xl border px-4 py-3 text-left transition ${
                  activeFilter === "homme"
                    ? "border-[#D4AF37]/50 bg-[#D4AF37]/[0.08]"
                    : "border-white/[0.08] bg-white/[0.02] hover:border-[#D4AF37]/30"
                }`}
              >
                <div>
                  <p className="text-[8px] uppercase tracking-[0.22em] text-[#D4AF37]/80">
                    Signature 01
                  </p>
                  <p className="mt-0.5 text-xs font-semibold text-white">
                    Pour Homme
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-white">
                  <span className="text-[#D4AF37]">★</span>
                  {stats.homme.average.toFixed(1)}
                </span>
              </button>

              <button
                type="button"
                onClick={() =>
                  setActiveFilter((prev) => (prev === "femme" ? "all" : "femme"))
                }
                className={`flex w-full items-center justify-between rounded-xl border px-4 py-3 text-left transition ${
                  activeFilter === "femme"
                    ? "border-[#D4AF37]/50 bg-[#D4AF37]/[0.08]"
                    : "border-white/[0.08] bg-white/[0.02] hover:border-[#D4AF37]/30"
                }`}
              >
                <div>
                  <p className="text-[8px] uppercase tracking-[0.22em] text-[#D4AF37]/80">
                    Signature 02
                  </p>
                  <p className="mt-0.5 text-xs font-semibold text-white">
                    Pour Femme
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-white">
                  <span className="text-[#D4AF37]">★</span>
                  {stats.femme.average.toFixed(1)}
                </span>
              </button>
            </div>
          </div>
        </motion.div>

        {/* FILTER PILLS */}
        <div className="mt-7 flex flex-wrap items-center gap-2">
          {FILTERS.map((filter) => {
            const active = activeFilter === filter.id
            return (
              <button
                key={filter.id}
                type="button"
                onClick={() => {
                  setActiveFilter(filter.id)
                  setShowAllTextReviews(false)
                }}
                className={`rounded-full px-4 py-1.5 text-[11px] font-medium transition ${
                  active
                    ? "bg-[#D4AF37] text-[#050505] shadow-[0_4px_16px_rgba(212,175,55,0.25)]"
                    : "border border-white/10 bg-white/[0.02] text-white/60 hover:border-[#D4AF37]/40 hover:text-white"
                }`}
              >
                {filter.label}
              </button>
            )
          })}
        </div>

        {/* PHOTO REVIEW CARDS (TOP 3-COLUMN GRID) */}
        {photoReviews.length > 0 && (
          <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-3">
            {photoReviews.map((review) => {
              const voted = Boolean(helpfulVotes[review.id])
              const count = (review.helpfulCount || 0) + (voted ? 1 : 0)

              return (
                <motion.article
                  key={review.id}
                  layout
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.45 }}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-white/[0.09] bg-[#0c0c0c]/90 backdrop-blur-xl transition hover:border-[#D4AF37]/30"
                >
                  {/* Customer Photo Area */}
                  <div className="relative aspect-[4/4.2] w-full overflow-hidden bg-[#12110e]">
                    <img
                      src={review.photo}
                      alt={`${review.name} wearing YOCANA ${review.product}`}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover object-center opacity-85 transition duration-500 group-hover:scale-105 group-hover:opacity-100"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0c0c0c] via-transparent to-black/35" />

                    {/* Top-Left Product Pill */}
                    <span className="absolute left-3.5 top-3.5 rounded-full border border-[#D4AF37]/40 bg-black/65 px-2.5 py-0.5 text-[8px] font-semibold uppercase tracking-[0.2em] text-[#D4AF37] backdrop-blur-md">
                      {review.product}
                    </span>

                    {/* Optional Extra Photos Pill */}
                    {review.extraPhotos > 0 && (
                      <span className="absolute bottom-3 right-3 rounded-full border border-white/15 bg-black/75 px-2.5 py-1 text-[9px] font-medium text-white/90 backdrop-blur-md">
                        +{review.extraPhotos} photos
                      </span>
                    )}
                  </div>

                  {/* Card Body */}
                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <StarRow rating={review.rating} size={12} />
                      <p className="mt-3.5 font-serif text-sm italic leading-6 text-white/85 sm:text-[15px]">
                        “{review.text}”
                      </p>
                    </div>

                    <div className="mt-5 flex items-end justify-between gap-3 border-t border-white/[0.08] pt-4">
                      <div>
                        <p className="text-xs font-semibold text-white">
                          {review.name}
                        </p>
                        <p className="mt-0.5 text-[10px] text-white/40">
                          ✓ {review.verifiedLabel} · {review.date}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => toggleHelpful(review.id)}
                        className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[10px] transition ${
                          voted
                            ? "border-[#D4AF37]/50 bg-[#D4AF37]/15 text-[#D4AF37]"
                            : "border-white/10 bg-white/[0.02] text-white/50 hover:border-white/25 hover:text-white/80"
                        }`}
                      >
                        <FiThumbsUp size={10} />
                        <span>Helpful{count > 0 ? ` (${count})` : ""}</span>
                      </button>
                    </div>
                  </div>
                </motion.article>
              )
            })}
          </div>
        )}

        {/* MORE FROM OUR CUSTOMERS (TEXT CARDS) */}
        {visibleTextReviews.length > 0 && (
          <div className="mt-10">
            <p className="mb-4 text-[9px] font-semibold uppercase tracking-[0.3em] text-[#D4AF37]/90">
              More From Our Customers
            </p>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
              {visibleTextReviews.map((review) => {
                const isFeatured = Boolean(review.featured)
                return (
                  <motion.article
                    key={review.id}
                    layout
                    initial={{ opacity: 0, y: 14 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.45 }}
                    className={`flex flex-col justify-between rounded-2xl border p-5 backdrop-blur-xl transition ${
                      isFeatured
                        ? "border-[#D4AF37]/40 bg-gradient-to-b from-[#D4AF37]/[0.09] via-[#131008] to-[#0b0b0b] shadow-[0_0_30px_rgba(212,175,55,0.08)]"
                        : "border-white/[0.09] bg-[#0c0c0c]/90 hover:border-[#D4AF37]/25"
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <StarRow rating={review.rating} size={12} />

                        {isFeatured ? (
                          <span className="rounded-full bg-[#D4AF37] px-2.5 py-0.5 text-[8px] font-bold uppercase tracking-[0.18em] text-[#050505]">
                            Featured
                          </span>
                        ) : (
                          <span className="rounded-full border border-[#D4AF37]/35 bg-[#D4AF37]/[0.06] px-2.5 py-0.5 text-[8px] font-semibold uppercase tracking-[0.18em] text-[#D4AF37]">
                            {review.product}
                          </span>
                        )}
                      </div>

                      <p className="mt-4 font-serif text-sm italic leading-6 text-white/85">
                        “{review.text}”
                      </p>

                      {review.reply && (
                        <div className="mt-4 rounded-xl border border-white/[0.08] bg-white/[0.03] p-3">
                          <p className="text-[8px] font-semibold uppercase tracking-[0.2em] text-[#D4AF37]">
                            {review.reply.author}
                          </p>
                          <p className="mt-1 text-[11px] leading-5 text-white/60">
                            {review.reply.text}
                          </p>
                        </div>
                      )}
                    </div>

                    <div className="mt-5 border-t border-white/[0.08] pt-4">
                      <p className="text-xs font-semibold text-white">
                        {review.name}
                      </p>
                      <p className="mt-0.5 text-[10px] text-white/40">
                        ✓ {review.verifiedLabel}
                        {!review.verifiedLabel.includes("·") && ` · ${review.date}`}
                      </p>
                    </div>
                  </motion.article>
                )
              })}
            </div>

            {textReviews.length > 3 && (
              <div className="mt-8 flex justify-center">
                <button
                  type="button"
                  onClick={() => setShowAllTextReviews((prev) => !prev)}
                  className="rounded-full border border-[#D4AF37]/35 bg-white/[0.02] px-6 py-2.5 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#D4AF37] transition hover:border-[#D4AF37] hover:bg-[#D4AF37]/10"
                >
                  {showAllTextReviews ? "Show Less Reviews" : "Load More Reviews"}
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* WRITE A REVIEW MODAL */}
      <AnimatePresence>
        {isModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[80] flex items-center justify-center bg-black/80 px-4 py-6 backdrop-blur-md"
            onClick={resetModal}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={{ duration: 0.25 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-lg rounded-2xl border border-[#D4AF37]/25 bg-[#0b0b0b] p-6 shadow-2xl sm:p-7"
            >
              <button
                type="button"
                onClick={resetModal}
                aria-label="Close review modal"
                className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full border border-white/10 text-white/50 transition hover:border-[#D4AF37]/40 hover:text-[#D4AF37]"
              >
                <FiX size={16} />
              </button>

              {reviewSubmitted ? (
                <div className="py-6 text-center">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-[#D4AF37]/40 bg-[#D4AF37]/10 text-[#D4AF37]">
                    <FiCheck size={22} />
                  </div>
                  <h3 className="mt-4 text-lg font-medium text-white">
                    Thank you for your review!
                  </h3>
                  <p className="mt-2 text-xs leading-5 text-white/50">
                    Your review has been submitted and will appear here once
                    verified and approved by the YOCANA team.
                  </p>
                  <button
                    type="button"
                    onClick={resetModal}
                    className="mt-6 rounded-full bg-[#D4AF37] px-6 py-2.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#050505] transition hover:bg-[#E1C35B]"
                  >
                    Done
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmitReview} className="space-y-4">
                  <div>
                    <p className="text-[9px] uppercase tracking-[0.3em] text-[#D4AF37]">
                      Share Your Experience
                    </p>
                    <h3 className="mt-1 text-xl font-medium text-white">
                      Write a Review
                    </h3>
                  </div>

                  {/* Fragrance Selector */}
                  <div>
                    <label className="mb-1.5 block text-[10px] uppercase tracking-[0.2em] text-white/45">
                      Fragrance
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {["Pour Homme", "Pour Femme", "The Signature Duo"].map(
                        (option) => (
                          <button
                            key={option}
                            type="button"
                            onClick={() => setReviewProduct(option)}
                            className={`rounded-full px-3.5 py-1.5 text-[11px] font-medium transition ${
                              reviewProduct === option
                                ? "bg-[#D4AF37] text-[#050505]"
                                : "border border-white/10 bg-white/[0.03] text-white/60 hover:border-[#D4AF37]/40"
                            }`}
                          >
                            {option}
                          </button>
                        )
                      )}
                    </div>
                  </div>

                  {/* Star Rating Picker */}
                  <div>
                    <label className="mb-1.5 block text-[10px] uppercase tracking-[0.2em] text-white/45">
                      Your Rating
                    </label>
                    <div className="flex items-center gap-1.5">
                      {[1, 2, 3, 4, 5].map((star) => {
                        const active = star <= (hoverRating || reviewRating)
                        return (
                          <button
                            key={star}
                            type="button"
                            onMouseEnter={() => setHoverRating(star)}
                            onMouseLeave={() => setHoverRating(0)}
                            onClick={() => setReviewRating(star)}
                            className="p-0.5 transition hover:scale-110"
                            aria-label={`Rate ${star} stars`}
                          >
                            <FiStar
                              size={22}
                              className={active ? "text-[#D4AF37]" : "text-white/20"}
                              fill={active ? "currentColor" : "none"}
                            />
                          </button>
                        )
                      })}
                    </div>
                  </div>

                  {/* Name */}
                  <div>
                    <label className="mb-1.5 block text-[10px] uppercase tracking-[0.2em] text-white/45">
                      Your Name
                    </label>
                    <input
                      type="text"
                      required
                      value={reviewName}
                      onChange={(e) => setReviewName(e.target.value)}
                      placeholder="e.g. Carl V."
                      className="h-10 w-full rounded-lg border border-white/10 bg-[#050505] px-3.5 text-xs text-white outline-none transition placeholder:text-white/20 focus:border-[#D4AF37]/50"
                    />
                  </div>

                  {/* Review Text */}
                  <div>
                    <label className="mb-1.5 block text-[10px] uppercase tracking-[0.2em] text-white/45">
                      Your Review
                    </label>
                    <textarea
                      required
                      rows={3}
                      value={reviewText}
                      onChange={(e) => setReviewText(e.target.value)}
                      placeholder="How does the scent feel and last on you?"
                      className="w-full rounded-lg border border-white/10 bg-[#050505] p-3.5 text-xs text-white outline-none transition placeholder:text-white/20 focus:border-[#D4AF37]/50"
                    />
                  </div>

                  {/* Optional Photo */}
                  <div>
                    <label className="mb-1.5 block text-[10px] uppercase tracking-[0.2em] text-white/45">
                      Add a Photo (Optional)
                    </label>
                    <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-dashed border-white/15 bg-white/[0.02] px-3.5 py-2.5 text-xs text-white/50 transition hover:border-[#D4AF37]/40 hover:text-white/80">
                      <FiCamera size={15} className="text-[#D4AF37]" />
                      <span>
                        {reviewPhotoPreview
                          ? "Photo selected (click to change)"
                          : "Upload bottle or wearing photo"}
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handlePhotoChange}
                        className="hidden"
                      />
                    </label>
                    {reviewPhotoPreview && (
                      <img
                        src={reviewPhotoPreview}
                        alt="Selected review preview"
                        className="mt-2 h-16 w-16 rounded-lg border border-white/10 object-cover"
                      />
                    )}
                  </div>

                  <button
                    type="submit"
                    className="mt-2 w-full rounded-full bg-[#D4AF37] py-3 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#050505] transition hover:bg-[#E1C35B]"
                  >
                    Submit Review
                  </button>
                </form>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}

export default Testimonials
