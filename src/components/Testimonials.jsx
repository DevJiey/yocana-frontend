import { useEffect, useMemo, useState } from "react"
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
import BrandLoader from "./BrandLoader"
import AutoGlideTrack from "./common/AutoGlideTrack"
import { API_URL } from "../config/api"
import {
  INITIAL_REVIEWS,
  compressReviewPhoto,
  fetchApprovedReviews,
  getReviewStats,
} from "../data/reviews"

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
  const [reviews, setReviews] = useState(INITIAL_REVIEWS)
  const [activeFilter, setActiveFilter] = useState("all")
  const [showAllTextReviews, setShowAllTextReviews] = useState(false)
  const [helpfulVotes, setHelpfulVotes] = useState(() => {
    try {
      const saved = localStorage.getItem("yocana_helpful_votes")
      return saved ? JSON.parse(saved) : {}
    } catch {
      return {}
    }
  })
  const [sessionHelpfulBump, setSessionHelpfulBump] = useState({})

  // Write a Review modal state
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [reviewName, setReviewName] = useState("")
  const [reviewProduct, setReviewProduct] = useState("Pour Homme")
  const [reviewRating, setReviewRating] = useState(5)
  const [hoverRating, setHoverRating] = useState(0)
  const [reviewText, setReviewText] = useState("")
  const [reviewPhotoPreview, setReviewPhotoPreview] = useState("")
  const [submittingReview, setSubmittingReview] = useState(false)
  const [submitError, setSubmitError] = useState("")
  const [loaderOpen, setLoaderOpen] = useState(false)
  const [loaderStatus, setLoaderStatus] = useState("loading")
  const [loaderMessage, setLoaderMessage] = useState("")

  useEffect(() => {
    let active = true
    fetchApprovedReviews().then((loaded) => {
      if (active) setReviews(loaded)
    })
    return () => {
      active = false
    }
  }, [])

  const stats = useMemo(() => getReviewStats(reviews), [reviews])

  const filteredReviews = useMemo(() => {
    if (activeFilter === "photos") {
      return reviews.filter((r) => Boolean(r.photo))
    }
    if (activeFilter === "homme") {
      return reviews.filter(
        (r) => r.productSlug === "homme" || r.productSlug === "both"
      )
    }
    if (activeFilter === "femme") {
      return reviews.filter(
        (r) => r.productSlug === "femme" || r.productSlug === "both"
      )
    }
    return reviews
  }, [activeFilter, reviews])

  const photoReviews = useMemo(
    () => filteredReviews.filter((r) => Boolean(r.photo)).slice(0, 6),
    [filteredReviews]
  )

  const textReviews = useMemo(
    () => filteredReviews.filter((r) => !r.photo),
    [filteredReviews]
  )

  const toggleHelpful = async (review) => {
    const alreadyVoted = Boolean(helpfulVotes[review.id])
    if (alreadyVoted) return

    setHelpfulVotes((prev) => {
      const next = { ...prev, [review.id]: true }
      try {
        localStorage.setItem("yocana_helpful_votes", JSON.stringify(next))
      } catch {
        // ignore storage errors
      }
      return next
    })

    setSessionHelpfulBump((prev) => ({
      ...prev,
      [review.id]: (prev[review.id] || 0) + 1,
    }))

    try {
      const endpoint = review.dbId
        ? `${API_URL}/api/reviews/${review.dbId}/helpful`
        : `${API_URL}/api/reviews/key/${encodeURIComponent(review.id)}/helpful`

      await fetch(endpoint, { method: "POST" })
    } catch {
      // Optimistic UI stays intact
    }
  }

  const handlePhotoChange = async (event) => {
    const file = event.target.files?.[0]
    if (!file) return
    try {
      setSubmitError("")
      const compressed = await compressReviewPhoto(file)
      setReviewPhotoPreview(compressed)
    } catch (err) {
      setSubmitError(err.message || "Could not process selected photo.")
    }
  }

  const handleSubmitReview = async (event) => {
    event.preventDefault()
    if (!reviewName.trim() || !reviewText.trim()) return

    try {
      setSubmittingReview(true)
      setSubmitError("")
      setLoaderStatus("loading")
      setLoaderMessage("Submitting your review")
      setLoaderOpen(true)

      const token = localStorage.getItem("yocana_token")
      const headers = {
        "Content-Type": "application/json",
      }
      if (token) {
        headers.Authorization = `Bearer ${token}`
      }

      const response = await fetch(`${API_URL}/api/reviews`, {
        method: "POST",
        headers,
        body: JSON.stringify({
          customer_name: reviewName.trim(),
          product_name: reviewProduct,
          rating: reviewRating,
          review_text: reviewText.trim(),
          photo_data: reviewPhotoPreview || null,
        }),
      })

      const data = await response.json()
      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to submit review right now.")
      }

      setIsModalOpen(false)
      setLoaderStatus("success")
      setLoaderMessage("Review submitted for approval")

      setTimeout(() => {
        setLoaderOpen(false)
        setReviewName("")
        setReviewProduct("Pour Homme")
        setReviewRating(5)
        setHoverRating(0)
        setReviewText("")
        setReviewPhotoPreview("")
        setSubmitError("")
      }, 1700)
    } catch (err) {
      setLoaderOpen(false)
      setSubmitError(err.message || "Unable to submit review right now.")
    } finally {
      setSubmittingReview(false)
    }
  }

  const resetModal = () => {
    if (submittingReview) return
    setIsModalOpen(false)
    setTimeout(() => {
      setReviewName("")
      setReviewProduct("Pour Homme")
      setReviewRating(5)
      setHoverRating(0)
      setReviewText("")
      setReviewPhotoPreview("")
      setSubmitError("")
    }, 250)
  }

  return (
    <section
      id="reviews"
      className="relative overflow-hidden bg-[#050505] px-5 py-16 sm:py-20 md:px-8 md:py-24"
    >
      <BrandLoader
        show={loaderOpen}
        status={loaderStatus}
        message={loaderMessage}
      />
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
          className="rounded-2xl border border-white/[0.09] bg-[#0b0b0b]/85 p-4 shadow-[inset_0_1px_1px_rgba(255,255,255,0.06)] backdrop-blur-xl sm:p-7 md:p-8"
        >
          <div className="grid grid-cols-1 items-center gap-4 sm:gap-6 md:grid-cols-[170px_1fr_240px] md:gap-8">
            {/* Overall Score */}
            <div className="flex items-center justify-between gap-4 md:flex-col md:items-start">
              <div>
                <p className="text-4xl font-semibold tracking-tight text-white sm:text-5xl md:text-6xl">
                  {stats.average.toFixed(1)}
                </p>
                <div className="mt-1.5 sm:mt-2.5">
                  <StarRow rating={stats.average} size={13} />
                </div>
              </div>
              <p className="text-right text-[11px] text-white/40 md:mt-2 md:text-left">
                Based on {stats.total} verified reviews
              </p>
            </div>

            {/* 5-to-1 Breakdown Bars */}
            <div className="space-y-1.5 sm:space-y-2">
              {stats.breakdown.map((row) => (
                <div
                  key={row.star}
                  className="grid grid-cols-[26px_1fr_34px] items-center gap-2.5 text-[10px] sm:gap-3 sm:text-[11px]"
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
            <div className="grid grid-cols-2 gap-2 md:grid-cols-1 md:gap-2.5">
              <button
                type="button"
                onClick={() =>
                  setActiveFilter((prev) => (prev === "homme" ? "all" : "homme"))
                }
                className={`flex w-full items-center justify-between rounded-xl border px-3 py-2.5 text-left transition sm:px-4 sm:py-3 ${
                  activeFilter === "homme"
                    ? "border-[#D4AF37]/50 bg-[#D4AF37]/[0.08]"
                    : "border-white/[0.08] bg-white/[0.02] hover:border-[#D4AF37]/30"
                }`}
              >
                <div className="min-w-0">
                  <p className="text-[7px] uppercase tracking-[0.2em] text-[#D4AF37]/80 sm:text-[8px]">
                    Signature 01
                  </p>
                  <p className="mt-0.5 truncate text-[11px] font-semibold text-white sm:text-xs">
                    Pour Homme
                  </p>
                </div>
                <span className="ml-1.5 inline-flex shrink-0 items-center gap-0.5 text-[11px] font-semibold text-white sm:gap-1 sm:text-xs">
                  <span className="text-[#D4AF37]">★</span>
                  {stats.homme.average.toFixed(1)}
                </span>
              </button>

              <button
                type="button"
                onClick={() =>
                  setActiveFilter((prev) => (prev === "femme" ? "all" : "femme"))
                }
                className={`flex w-full items-center justify-between rounded-xl border px-3 py-2.5 text-left transition sm:px-4 sm:py-3 ${
                  activeFilter === "femme"
                    ? "border-[#D4AF37]/50 bg-[#D4AF37]/[0.08]"
                    : "border-white/[0.08] bg-white/[0.02] hover:border-[#D4AF37]/30"
                }`}
              >
                <div className="min-w-0">
                  <p className="text-[7px] uppercase tracking-[0.2em] text-[#D4AF37]/80 sm:text-[8px]">
                    Signature 02
                  </p>
                  <p className="mt-0.5 truncate text-[11px] font-semibold text-white sm:text-xs">
                    Pour Femme
                  </p>
                </div>
                <span className="ml-1.5 inline-flex shrink-0 items-center gap-0.5 text-[11px] font-semibold text-white sm:gap-1 sm:text-xs">
                  <span className="text-[#D4AF37]">★</span>
                  {stats.femme.average.toFixed(1)}
                </span>
              </button>
            </div>
          </div>
        </motion.div>

        {/* FILTER PILLS */}
        <div className="-mx-5 mt-5 flex items-center gap-2 overflow-x-auto px-5 pb-1 sm:mx-0 sm:mt-7 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0">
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
                className={`shrink-0 rounded-full px-3.5 py-1.5 text-[11px] font-medium transition sm:px-4 ${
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

        {/* PHOTO REVIEW CARDS (SLOW AUTO-GLIDE ON MOBILE, 3-COL GRID ON DESKTOP) */}
        {photoReviews.length > 0 && (
          <div className="mt-5 sm:mt-6">
            {/* Mobile slow auto-scrolling + swipeable track */}
            <div className="-mx-5 pb-1 md:hidden">
              <AutoGlideTrack
                speed={24}
                enabled={photoReviews.length > 1}
                className={photoReviews.length > 1 ? "px-5" : "justify-center px-5"}
              >
                {(photoReviews.length > 1
                  ? [...photoReviews, ...photoReviews]
                  : photoReviews
                ).map((review, idx) => {
                  const voted = Boolean(helpfulVotes[review.id])
                  const count =
                    (review.helpfulCount || 0) +
                    (sessionHelpfulBump[review.id] || 0)

                  return (
                    <article
                      key={`${review.id}-m-${idx}`}
                      className="mr-3.5 flex w-[74vw] max-w-[275px] shrink-0 flex-col overflow-hidden rounded-2xl border border-white/[0.09] bg-[#0c0c0c]/90 backdrop-blur-xl"
                    >
                      <div className="relative aspect-[4/3.1] w-full overflow-hidden bg-[#12110e]">
                        <img
                          src={review.photo}
                          alt={`${review.name} wearing YOCANA ${review.product}`}
                          loading="lazy"
                          decoding="async"
                          className="h-full w-full object-cover object-center opacity-85"
                        />
                        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0c0c0c] via-transparent to-black/35" />
                        <span className="absolute left-3 top-3 rounded-full border border-[#D4AF37]/40 bg-black/65 px-2.5 py-0.5 text-[7.5px] font-semibold uppercase tracking-[0.2em] text-[#D4AF37] backdrop-blur-md">
                          {review.product}
                        </span>
                        {review.extraPhotos > 0 && (
                          <span className="absolute bottom-2.5 right-2.5 rounded-full border border-white/15 bg-black/75 px-2 py-0.5 text-[8.5px] font-medium text-white/90 backdrop-blur-md">
                            +{review.extraPhotos} photos
                          </span>
                        )}
                      </div>

                      <div className="flex flex-1 flex-col justify-between p-4">
                        <div>
                          <StarRow rating={review.rating} size={11} />
                          <p className="mt-2.5 font-serif text-xs italic leading-5 text-white/85">
                            “{review.text}”
                          </p>
                        </div>

                        <div className="mt-4 flex items-end justify-between gap-2 border-t border-white/[0.08] pt-3">
                          <div className="min-w-0">
                            <p className="truncate text-xs font-semibold text-white">
                              {review.name}
                            </p>
                            <p className="mt-0.5 truncate text-[9.5px] text-white/40">
                              ✓ {review.verifiedLabel} · {review.date}
                            </p>
                          </div>

                          <button
                            type="button"
                            onClick={() => toggleHelpful(review)}
                            className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-2 py-1 text-[9.5px] transition ${
                              voted
                                ? "border-[#D4AF37]/50 bg-[#D4AF37]/15 text-[#D4AF37]"
                                : "border-white/10 bg-white/[0.02] text-white/50"
                            }`}
                          >
                            <FiThumbsUp size={10} />
                            <span>Helpful{count > 0 ? ` (${count})` : ""}</span>
                          </button>
                        </div>
                      </div>
                    </article>
                  )
                })}
              </AutoGlideTrack>
            </div>

            {/* Desktop 3-column grid */}
            <div className="hidden md:grid md:grid-cols-3 md:gap-5">
              {photoReviews.map((review) => {
                const voted = Boolean(helpfulVotes[review.id])
                const count =
                  (review.helpfulCount || 0) +
                  (sessionHelpfulBump[review.id] || 0)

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
                    <div className="relative aspect-[4/4.2] w-full overflow-hidden bg-[#12110e]">
                      <img
                        src={review.photo}
                        alt={`${review.name} wearing YOCANA ${review.product}`}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover object-center opacity-85 transition duration-500 group-hover:scale-105 group-hover:opacity-100"
                      />
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0c0c0c] via-transparent to-black/35" />

                      <span className="absolute left-3.5 top-3.5 rounded-full border border-[#D4AF37]/40 bg-black/65 px-2.5 py-0.5 text-[8px] font-semibold uppercase tracking-[0.2em] text-[#D4AF37] backdrop-blur-md">
                        {review.product}
                      </span>

                      {review.extraPhotos > 0 && (
                        <span className="absolute bottom-3 right-3 rounded-full border border-white/15 bg-black/75 px-2.5 py-1 text-[9px] font-medium text-white/90 backdrop-blur-md">
                          +{review.extraPhotos} photos
                        </span>
                      )}
                    </div>

                    <div className="flex flex-1 flex-col justify-between p-5">
                      <div>
                        <StarRow rating={review.rating} size={12} />
                        <p className="mt-3.5 font-serif text-[15px] italic leading-6 text-white/85">
                          “{review.text}”
                        </p>
                      </div>

                      <div className="mt-5 flex items-end justify-between gap-3 border-t border-white/[0.08] pt-4">
                        <div className="min-w-0">
                          <p className="truncate text-xs font-semibold text-white">
                            {review.name}
                          </p>
                          <p className="mt-0.5 truncate text-[10px] text-white/40">
                            ✓ {review.verifiedLabel} · {review.date}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => toggleHelpful(review)}
                          className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-2.5 py-1 text-[10px] transition ${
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
          </div>
        )}

        {/* MORE FROM OUR CUSTOMERS (SLOW AUTO-GLIDE ON MOBILE, 3-COL GRID ON DESKTOP) */}
        {textReviews.length > 0 && (
          <div className="mt-8 md:mt-10">
            <p className="mb-3 text-[8.5px] font-semibold uppercase tracking-[0.28em] text-[#D4AF37]/90 md:mb-4 md:text-[9px] md:tracking-[0.3em]">
              More From Our Customers
            </p>

            {/* Mobile slow auto-scrolling + swipeable track */}
            <div className="-mx-5 pb-1 md:hidden">
              <AutoGlideTrack
                speed={20}
                enabled={textReviews.length > 1}
                className={textReviews.length > 1 ? "px-5" : "justify-center px-5"}
              >
                {(textReviews.length > 1
                  ? [...textReviews, ...textReviews]
                  : textReviews
                ).map((review, idx) => {
                  const isFeatured = Boolean(review.featured)
                  return (
                    <article
                      key={`${review.id}-tm-${idx}`}
                      className={`mr-3.5 flex w-[76vw] max-w-[285px] shrink-0 flex-col justify-between rounded-2xl border p-4 backdrop-blur-xl ${
                        isFeatured
                          ? "border-[#D4AF37]/40 bg-gradient-to-b from-[#D4AF37]/[0.09] via-[#131008] to-[#0b0b0b]"
                          : "border-white/[0.09] bg-[#0c0c0c]/90"
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <StarRow rating={review.rating} size={11} />
                          {isFeatured ? (
                            <span className="rounded-full bg-[#D4AF37] px-2.5 py-0.5 text-[7.5px] font-bold uppercase tracking-[0.18em] text-[#050505]">
                              Featured
                            </span>
                          ) : (
                            <span className="rounded-full border border-[#D4AF37]/35 bg-[#D4AF37]/[0.06] px-2.5 py-0.5 text-[7.5px] font-semibold uppercase tracking-[0.18em] text-[#D4AF37]">
                              {review.product}
                            </span>
                          )}
                        </div>

                        <p className="mt-3 font-serif text-xs italic leading-5 text-white/85">
                          “{review.text}”
                        </p>

                        {review.reply && (
                          <div className="mt-3 rounded-xl border border-white/[0.08] bg-white/[0.03] p-2.5">
                            <p className="text-[7.5px] font-semibold uppercase tracking-[0.2em] text-[#D4AF37]">
                              {review.reply.author}
                            </p>
                            <p className="mt-1 text-[10.5px] leading-4 text-white/60">
                              {review.reply.text}
                            </p>
                          </div>
                        )}
                      </div>

                      <div className="mt-4 border-t border-white/[0.08] pt-3">
                        <p className="text-xs font-semibold text-white">
                          {review.name}
                        </p>
                        <p className="mt-0.5 text-[9.5px] text-white/40">
                          ✓ {review.verifiedLabel}
                          {!review.verifiedLabel.includes("·") && ` · ${review.date}`}
                        </p>
                      </div>
                    </article>
                  )
                })}
              </AutoGlideTrack>
            </div>

            {/* Desktop 3-column grid */}
            <div className="hidden md:grid md:grid-cols-3 md:gap-5">
              {textReviews.map((review, index) => {
                const isFeatured = Boolean(review.featured)
                if (!showAllTextReviews && index >= 3) return null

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
              <div className="mt-8 hidden justify-center md:flex">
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

                  {submitError && (
                    <p className="rounded-lg border border-red-500/25 bg-red-500/10 px-3 py-2 text-xs text-red-400">
                      {submitError}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={submittingReview}
                    className="mt-2 w-full rounded-full bg-[#D4AF37] py-3 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#050505] transition hover:bg-[#E1C35B] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Submit Review
                  </button>
                </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}

export default Testimonials
