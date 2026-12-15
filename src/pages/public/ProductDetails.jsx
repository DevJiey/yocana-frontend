import { API_URL } from "../../config/api";
import { useEffect, useRef, useState } from "react"
import {
  Link,
  useLocation,
  useNavigate,
  useParams,
} from "react-router-dom"
import { motion } from "motion/react"
import {
  FiArrowLeft,
  FiMinus,
  FiPlus,
  FiShoppingBag,
  FiStar,
  FiZap,
} from "react-icons/fi"

import PublicLayout from "../../layouts/PublicLayout"
import BrandLoader from "../../components/BrandLoader"
import GoldDustGalaxy from "../../components/GoldDustGalaxy"
import AutoGlideTrack from "../../components/common/AutoGlideTrack"
import { addToGuestCart } from "../../utils/guestCart"
import { trackAddToCart, trackViewItem } from "../../utils/analytics"
import {
  INITIAL_REVIEWS,
  fetchApprovedReviews,
  getProductReviewSummary,
} from "../../data/reviews"
import hommeImage from "../../assets/collection-homme.webp"
import femmeImage from "../../assets/collection-femme.webp"
import hommeCampaignOne from "../../assets/homme-campaign-1.webp"
import hommeCampaignTwo from "../../assets/homme-campaign-2.webp"
import hommeCampaignThree from "../../assets/homme-campaign-3.webp"
import hommeCampaignFour from "../../assets/homme-campaign-4.webp"
import femmeCampaignOne from "../../assets/femme-campaign-1.webp"
import femmeCampaignTwo from "../../assets/femme-campaign-2.webp"
import femmeCampaignThree from "../../assets/femme-campaign-3.webp"
import femmeCampaignFour from "../../assets/femme-campaign-4.webp"

const hommeGalleryImages = [
  { src: hommeCampaignOne, alt: "Pour Homme fragrance campaign portrait" },
  { src: hommeCampaignTwo, alt: "Model holding YOCANA Pour Homme" },
  { src: hommeCampaignThree, alt: "YOCANA Pour Homme campaign portrait" },
  { src: hommeCampaignFour, alt: "Model with YOCANA Pour Homme fragrance" },
]

const femmeGalleryImages = [
  { src: femmeCampaignOne, alt: "YOCANA Pour Femme fragrance campaign portrait" },
  { src: femmeCampaignTwo, alt: "Model with YOCANA Pour Femme fragrance" },
  { src: femmeCampaignThree, alt: "YOCANA Pour Femme campaign portrait" },
  { src: femmeCampaignFour, alt: "Model holding YOCANA Pour Femme" },
]

function ProductDetails() {
  const { id } = useParams()
  const navigate = useNavigate()
  const location = useLocation()

  const [product, setProduct] = useState(null)
  const [reviews, setReviews] = useState(INITIAL_REVIEWS)
  const [quantity, setQuantity] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [selectedGalleryImage, setSelectedGalleryImage] = useState(0)

  const [cartOverlay, setCartOverlay] = useState(false)
  const [cartStatus, setCartStatus] = useState("loading")
  const [cartError, setCartError] = useState("")
  const productImageRef = useRef(null)

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true)
        setError("")
        setSelectedGalleryImage(0)

        const response = await fetch(
          `${API_URL}/api/products/${id}`
        )

        const data = await response.json()

        if (!response.ok || !data.success) {
          throw new Error(
            data.message || "Unable to load product"
          )
        }

        setProduct(data.product)
        setQuantity(1)
        trackViewItem(data.product)
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    fetchProduct()
  }, [id])

  useEffect(() => {
    let active = true
    fetchApprovedReviews().then((loaded) => {
      if (active) setReviews(loaded)
    })
    return () => {
      active = false
    }
  }, [])

  const stock = Number(product?.current_stock || 0)

  const isInStock =
    product?.in_stock === true && stock > 0

  const increaseQuantity = () => {
    if (!isInStock) return

    setQuantity((current) =>
      current < stock ? current + 1 : current
    )
  }

  const decreaseQuantity = () => {
    setQuantity((current) =>
      current > 1 ? current - 1 : 1
    )
  }

  const animateProductToCart = () => {
    const productElement = productImageRef.current

    const cartElement = document.getElementById(
      "yocana-cart-target"
    )

    if (!productElement || !cartElement) return

    const productRect =
      productElement.getBoundingClientRect()

    const cartRect =
      cartElement.getBoundingClientRect()

    const flyingImage =
      productElement.cloneNode(true)

    const startWidth = Math.min(
      productRect.width,
      120
    )

    flyingImage.removeAttribute("style")

    Object.assign(flyingImage.style, {
      position: "fixed",
      zIndex: "9999",

      left: `${productRect.left +
        productRect.width / 2 -
        startWidth / 2
        }px`,

      top: `${productRect.top +
        productRect.height / 2 -
        startWidth / 2
        }px`,

      width: `${startWidth}px`,
      height: `${startWidth}px`,

      objectFit: "contain",
      pointerEvents: "none",

      filter:
        "drop-shadow(0 18px 25px rgba(0,0,0,0.7))",

      transition:
        "left 850ms cubic-bezier(0.4,0,0.2,1), top 850ms cubic-bezier(0.4,0,0.2,1), width 850ms ease, height 850ms ease, opacity 850ms ease, transform 850ms ease",

      opacity: "1",
      transform: "rotate(0deg) scale(1)",
    })

    document.body.appendChild(flyingImage)

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        flyingImage.style.left = `${cartRect.left +
          cartRect.width / 2 -
          12
          }px`

        flyingImage.style.top = `${cartRect.top +
          cartRect.height / 2 -
          12
          }px`

        flyingImage.style.width = "24px"
        flyingImage.style.height = "24px"
        flyingImage.style.opacity = "0.25"

        flyingImage.style.transform =
          "rotate(12deg) scale(0.35)"
      })
    })

    setTimeout(() => {
      flyingImage.remove()
    }, 900)
  }

  const addProductToCart = async () => {
    const token = localStorage.getItem("yocana_token")

    if (!token) {
      navigate("/login", {
        state: {
          from: location.pathname,
        },
      })

      return false
    }

    const response = await fetch(
      `${API_URL}/api/cart/items`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          product_id: Number(product.id),
          quantity,
        }),
      }
    )

    const data = await response.json()

    if (
      response.status === 401 ||
      response.status === 403
    ) {
      localStorage.removeItem("yocana_token")
      localStorage.removeItem("yocana_user")

      navigate("/login", {
        state: {
          from: location.pathname,
        },
      })

      return false
    }

    if (!response.ok || !data.success) {
      throw new Error(
        data.message || "Unable to add product to cart"
      )
    }

    return true
  }

  const handleAddToCart = async () => {
    const token = localStorage.getItem("yocana_token")

    if (!token) {
      setCartError("")
      setCartStatus("loading")
      setCartOverlay(true)

      await new Promise((resolve) =>
        setTimeout(resolve, 450)
      )

      addToGuestCart(product, quantity)
      trackAddToCart(product, quantity)
      setCartStatus("success")

      setTimeout(() => {
        setCartOverlay(false)
        animateProductToCart()
      }, 550)
      return
    }

    try {
      setCartError("")
      setCartStatus("loading")
      setCartOverlay(true)

      const response = await fetch(
        `${API_URL}/api/cart/items`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            product_id: Number(product.id),
            quantity,
          }),
        }
      )

      const data = await response.json()

      if (
        response.status === 401 ||
        response.status === 403
      ) {
        setCartOverlay(false)

        localStorage.removeItem("yocana_token")
        localStorage.removeItem("yocana_user")

        navigate("/login", {
          state: {
            from: location.pathname,
          },
        })

        return
      }

      if (!response.ok || !data.success) {
        throw new Error(
          data.message ||
          "Unable to add product to cart"
        )
      }

      // Keep the loading state visible briefly
      // so the transition feels intentional.
      trackAddToCart(product, quantity)
      await new Promise((resolve) =>
        setTimeout(resolve, 700)
      )

      setCartStatus("success")

      setTimeout(() => {
        setCartOverlay(false)

        animateProductToCart()

        setTimeout(() => {
          window.dispatchEvent(
            new Event("yocana-cart-updated")
          )
        }, 650)
      }, 700)
    } catch (err) {
      setCartOverlay(false)
      setCartError(err.message)
    }
  }

  const handleBuyNow = async () => {
    const token = localStorage.getItem("yocana_token")

    if (!token) {
      addToGuestCart(product, quantity)
      trackAddToCart(product, quantity)
      navigate("/login", {
        state: {
          from: "/checkout",
        },
      })
      return
    }

    try {
      setCartError("")
      setCartStatus("loading")
      setCartOverlay(true)

      const added = await addProductToCart()

      if (!added) {
        setCartOverlay(false)
        return
      }

      await new Promise((resolve) =>
        setTimeout(resolve, 600)
      )

      setCartStatus("success")

      window.dispatchEvent(
        new Event("yocana-cart-updated")
      )

      setTimeout(() => {
        setCartOverlay(false)
        navigate("/checkout")
      }, 900)
    } catch (err) {
      setCartOverlay(false)
      setCartError(err.message)
    }
  }

  const getProductImage = () => {
    if (!product) return hommeImage

    const category =
      product.category?.toLowerCase()

    const name =
      product.name?.toLowerCase()

    if (
      category === "women" ||
      name?.includes("femme")
    ) {
      return femmeImage
    }

    return hommeImage
  }

  const isHommeProduct = () => {
    const category = product?.category?.toLowerCase()
    const name = product?.name?.toLowerCase()

    return category !== "women" && !name?.includes("femme")
  }

  const isFemmeProduct = () => {
    const category = product?.category?.toLowerCase()
    const name = product?.name?.toLowerCase()

    return category === "women" || name?.includes("femme")
  }

  const getGlow = () => {
    if (!product) {
      return "rgba(0, 119, 255, 0.22)"
    }

    const category =
      product.category?.toLowerCase()

    const name =
      product.name?.toLowerCase()

    if (
      category === "women" ||
      name?.includes("femme")
    ) {
      return "rgba(220, 20, 35, 0.24)"
    }

    return "rgba(0, 119, 255, 0.24)"
  }

  if (loading) {
    return (
      <PublicLayout>
        <div className="flex min-h-screen items-center justify-center bg-[#050505] px-5 pt-[72px]">
          <div className="text-center">
            <div className="mx-auto h-9 w-9 animate-spin rounded-full border-2 border-white/10 border-t-[#D4AF37]" />

            <p className="mt-5 text-[9px] uppercase tracking-[0.3em] text-white/30">
              Loading fragrance
            </p>
          </div>
        </div>
      </PublicLayout>
    )
  }

  if (error || !product) {
    return (
      <PublicLayout>
        <div className="flex min-h-screen items-center justify-center bg-[#050505] px-5 pt-[72px]">
          <div className="text-center">
            <p className="text-[10px] uppercase tracking-[0.35em] text-[#D4AF37]">
              Product unavailable
            </p>

            <h1 className="mt-4 text-3xl text-[#F5F5F5]">
              We couldn't find this fragrance.
            </h1>

            <p className="mt-3 text-sm text-white/35">
              {error}
            </p>

            <Link
              to="/shop"
              className="mt-7 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/[0.05] px-6 py-3 text-[10px] uppercase tracking-[0.2em] text-white/70 shadow-[inset_0_1px_1px_rgba(255,255,255,0.15)] backdrop-blur-xl transition-all duration-300 hover:scale-105 hover:border-[#D4AF37]/50 hover:bg-[#D4AF37]/15 hover:text-[#D4AF37]"
            >
              <FiArrowLeft size={14} />
              Back to Collection
            </Link>
          </div>
        </div>
      </PublicLayout>
    )
  }

  const productImage = getProductImage()
  const galleryImages = isHommeProduct()
    ? [
        { src: productImage, alt: "YOCANA Pour Homme bottle" },
        ...hommeGalleryImages,
      ]
    : isFemmeProduct()
      ? [
          { src: productImage, alt: "YOCANA Pour Femme bottle" },
          ...femmeGalleryImages,
        ]
      : [{ src: productImage, alt: product.name }]
  const activeGalleryImage =
    galleryImages[selectedGalleryImage] || galleryImages[0]
  const glow = getGlow()

  return (
    <PublicLayout>

      {/* CART LOADING / SUCCESS */}
      <BrandLoader
        show={cartOverlay}
        status={cartStatus}
        message={
          cartStatus === "loading"
            ? "Adding to your cart"
            : "Added to your cart"
        }
      />

      <main className="relative min-h-screen overflow-hidden bg-[#050505] px-4 pb-14 pt-28 sm:px-6 sm:pb-20 sm:pt-32 md:px-8 md:pb-24 md:pt-36">
        <GoldDustGalaxy />
        <div className="relative mx-auto max-w-7xl">

          <Link
            to="/shop"
            className="mb-4 sm:mb-7 inline-flex items-center gap-1.5 text-[8px] sm:text-[9px] uppercase tracking-[0.25em] text-white/40 transition hover:text-[#D4AF37]"
          >
            <FiArrowLeft size={14} />
            Back to Collection
          </Link>

          <div className="grid grid-cols-1 gap-5 sm:gap-8 md:grid-cols-2 md:items-center md:gap-12 lg:gap-16">

            {/* PRODUCT IMAGE (Static Studio Editorial Showcase) */}
            <motion.div
              initial={{
                opacity: 0,
                y: 18,
              }}
              animate={{
                opacity: 1,
                y: 0,
              }}
              transition={{
                duration: 0.65,
              }}
              className="relative w-full"
            >
              <div className="relative aspect-[4/5] overflow-hidden rounded-xl border border-white/[0.12] bg-[#050505] shadow-[inset_0_1px_1px_rgba(255,255,255,0.1)] backdrop-blur-xl sm:rounded-2xl">
                <img
                  ref={productImageRef}
                  src={activeGalleryImage.src}
                  alt={activeGalleryImage.alt}
                  className="h-full w-full select-none object-cover object-center"
                  draggable="false"
                  fetchPriority="high"
                  decoding="async"
                />

                {/* Seamless Edge Vignette */}
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#080808]/10 via-transparent to-black/5" />
              </div>

              {galleryImages.length > 1 && (
                <div className="absolute inset-x-0 bottom-3 z-10 flex justify-center px-3 sm:bottom-4">
                  <div className="flex items-center gap-1 rounded-xl border border-white/15 bg-black/30 p-1 shadow-lg backdrop-blur-md sm:gap-2 sm:p-2">
                  {galleryImages.map((image, index) => (
                    <button
                      key={image.src}
                      type="button"
                      onClick={() => setSelectedGalleryImage(index)}
                      aria-label={index === 0 ? "Show bottle photo" : `Show campaign photo ${index} of 4`}
                      aria-pressed={selectedGalleryImage === index}
                      className={`group h-[clamp(52px,16.4vw,64px)] w-[clamp(52px,16.4vw,64px)] overflow-hidden rounded-lg border bg-[#0a0a0a] transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_0_18px_rgba(212,175,55,0.55)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] sm:h-[clamp(56px,7.2vw,80px)] sm:w-[clamp(56px,7.2vw,80px)] ${
                        selectedGalleryImage === index
                          ? "border-[#D4AF37] shadow-[0_0_14px_rgba(212,175,55,0.35)]"
                          : "border-white/20 hover:border-[#D4AF37]"
                      }`}
                    >
                      <img
                        src={image.src}
                        alt=""
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full scale-[1.03] object-cover opacity-75 blur-[0.6px] transition duration-300 group-hover:scale-110 group-hover:opacity-100 group-hover:blur-0"
                      />
                    </button>
                  ))}
                  </div>
                </div>
              )}
            </motion.div>

            {/* PRODUCT INFO */}
            <motion.div
              initial={{
                opacity: 0,
                y: 18,
              }}
              animate={{
                opacity: 1,
                y: 0,
              }}
              transition={{
                duration: 0.65,
                delay: 0.08,
              }}
              className="md:py-8"
            >
              <p className="text-[7.5px] sm:text-[9px] uppercase tracking-[0.3em] sm:tracking-[0.35em] text-[#D4AF37]">
                {product.category} · Eau De Parfum
              </p>

              <h1 className="mt-1.5 sm:mt-4 text-2xl font-medium tracking-tight text-[#F5F5F5] sm:text-4xl md:text-5xl lg:text-6xl">
                {product.name}
              </h1>

              {/* PRODUCT STAR RATING */}
              {(() => {
                const reviewSummary = getProductReviewSummary(product.name, reviews)
                return (
                  <button
                    type="button"
                    onClick={() => {
                      document
                        .getElementById("product-reviews")
                        ?.scrollIntoView({ behavior: "smooth" })
                    }}
                    className="group mt-2.5 sm:mt-3.5 inline-flex items-center gap-2 text-left transition"
                  >
                    <div
                      className="flex items-center gap-0.5 text-[#D4AF37]"
                      aria-label={`${reviewSummary.average} out of 5 stars`}
                    >
                      {[1, 2, 3, 4, 5].map((star) => (
                        <FiStar
                          key={star}
                          size={13}
                          className={
                            star <= Math.round(reviewSummary.average)
                              ? "text-[#D4AF37]"
                              : "text-white/20"
                          }
                          fill={
                            star <= Math.round(reviewSummary.average)
                              ? "currentColor"
                              : "none"
                          }
                        />
                      ))}
                    </div>
                    <span className="text-xs font-semibold text-white sm:text-sm">
                      {reviewSummary.average.toFixed(1)}
                    </span>
                    <span className="text-[11px] text-white/45 underline-offset-4 transition group-hover:text-[#D4AF37] group-hover:underline sm:text-xs">
                      ({reviewSummary.count} verified reviews)
                    </span>
                  </button>
                )
              })()}

              {(() => {
                const curr = Number(product.price || 1699)
                const orig = Number(product.original_price || 2299)
                const saveDiff = Math.max(0, orig - curr)
                const savePct = orig > 0 ? Math.round((saveDiff / orig) * 100) : 0

                return (
                  <div className="mt-2.5 sm:mt-5 flex flex-wrap items-baseline gap-2 sm:gap-3">
                    {saveDiff > 0 && (
                      <span className="text-xs sm:text-lg md:text-xl font-medium text-white/40 line-through">
                        ₱
                        {orig.toLocaleString("en-PH", {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}
                      </span>
                    )}

                    <span className="text-lg sm:text-2xl md:text-3xl font-semibold text-[#D4AF37]">
                      ₱
                      {curr.toLocaleString("en-PH", {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}
                    </span>

                    {saveDiff > 0 && (
                      <span className="rounded-full border border-[#D4AF37]/35 bg-[#D4AF37]/15 px-2 py-0.5 sm:px-2.5 sm:py-1 text-[8px] sm:text-[10px] font-semibold tracking-wider text-[#D4AF37]">
                        SAVE ₱{saveDiff.toLocaleString("en-PH")} ({savePct}% OFF)
                      </span>
                    )}
                  </div>
                )
              })()}

              {/* PRODUCT DETAILS */}
              <div className="mt-3.5 sm:mt-7 flex items-center gap-3 sm:gap-5 border-y border-white/10 py-2.5 sm:py-4">

                <div>
                  <p className="text-[8px] uppercase tracking-[0.28em] text-white/25">
                    Size
                  </p>

                  <p className="mt-1 text-sm text-white/70">
                    {product.size_ml || 50} ML
                  </p>
                </div>

                <div className="h-8 w-px bg-white/10" />

                <div>
                  <p className="text-[8px] uppercase tracking-[0.28em] text-white/25">
                    Availability
                  </p>

                  <p
                    className={`mt-0.5 text-xs sm:text-sm font-medium ${isInStock
                      ? "text-emerald-400"
                      : "text-red-400"
                      }`}
                  >
                    {isInStock
                      ? "In Stock"
                      : "Out of Stock"}
                  </p>
                </div>

                <div className="h-8 w-px bg-white/10" />

                <div>
                  <p className="text-[8px] uppercase tracking-[0.28em] text-white/25">
                    Stock
                  </p>

                  <p className="mt-1 text-sm text-white/70">
                    {stock}
                  </p>
                </div>
              </div>

              {/* DESCRIPTION */}
              <p className="mt-3 sm:mt-6 max-w-xl text-xs sm:text-sm leading-5 sm:leading-6 text-white/50">
                {product.description ||
                  "A distinctive YOCANA fragrance crafted to become part of your presence and signature."}
              </p>

              {/* PURCHASE CONTROLS */}
              <div className="mt-4 sm:mt-7">
                <p className="mb-1.5 sm:mb-2 text-[7.5px] sm:text-[8px] uppercase tracking-[0.25em] text-white/30">
                  Quantity
                </p>

                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
                  <div className="flex items-center gap-2 sm:gap-3">
                    {/* QUANTITY */}
                    <div
                      className={`flex h-9 sm:h-10 w-24 sm:w-[105px] items-center rounded-full border backdrop-blur-xl transition ${isInStock
                        ? "border-white/[0.18] bg-white/[0.04] shadow-[inset_0_1px_1px_rgba(255,255,255,0.15)]"
                        : "border-white/[0.05] opacity-40"
                        }`}
                    >
                      <button
                        type="button"
                        onClick={decreaseQuantity}
                        disabled={
                          !isInStock ||
                          quantity <= 1
                        }
                        className="flex h-full w-8 items-center justify-center rounded-l-full text-white/50 transition hover:bg-white/[0.08] hover:text-[#D4AF37] disabled:cursor-not-allowed disabled:opacity-30"
                      >
                        <FiMinus size={11} />
                      </button>

                      <div className="flex flex-1 items-center justify-center text-xs sm:text-sm font-medium text-white">
                        {isInStock
                          ? quantity
                          : 0}
                      </div>

                      <button
                        type="button"
                        onClick={increaseQuantity}
                        disabled={
                          !isInStock ||
                          quantity >= stock
                        }
                        className="flex h-full w-8 items-center justify-center rounded-r-full text-white/50 transition hover:bg-white/[0.08] hover:text-[#D4AF37] disabled:cursor-not-allowed disabled:opacity-30"
                      >
                        <FiPlus size={11} />
                      </button>
                    </div>

                    {/* ADD TO CART */}
                    <button
                      type="button"
                      onClick={handleAddToCart}
                      disabled={
                        !isInStock ||
                        cartOverlay
                      }
                      className={`inline-flex h-9 sm:h-10 flex-1 sm:flex-initial items-center justify-center gap-1.5 sm:gap-2 rounded-full px-4 sm:px-6 text-[8.5px] sm:text-[9px] font-semibold uppercase tracking-[0.2em] transition-all duration-300 ${isInStock &&
                        !cartOverlay
                        ? "border border-[#FFE28A]/40 bg-[#D4AF37]/90 text-[#050505] shadow-[inset_0_1px_1px_rgba(255,255,255,0.4),0_8px_25px_rgba(212,175,55,0.3)] backdrop-blur-xl hover:scale-105 hover:bg-[#E1C35B] hover:shadow-[0_0_30px_rgba(212,175,55,0.5)] active:scale-95"
                        : "cursor-not-allowed bg-white/10 text-white/25"
                        }`}
                    >
                      <FiShoppingBag size={12} />

                      {isInStock
                        ? "Add to Cart"
                        : "Out of Stock"}
                    </button>
                  </div>

                  {/* BUY NOW */}
                  <button
                    type="button"
                    onClick={handleBuyNow}
                    disabled={!isInStock}
                    className={`inline-flex h-9 sm:h-10 w-full sm:w-auto items-center justify-center gap-1.5 sm:gap-2 rounded-full border px-4 sm:px-6 text-[8.5px] sm:text-[9px] font-semibold uppercase tracking-[0.2em] transition-all duration-300 ${isInStock
                      ? "border-white/20 bg-white/[0.06] text-white shadow-[inset_0_1px_1px_rgba(255,255,255,0.2),0_8px_20px_rgba(0,0,0,0.4)] backdrop-blur-xl hover:scale-105 hover:border-[#D4AF37]/50 hover:bg-[#D4AF37]/15 hover:text-[#D4AF37] hover:shadow-[0_0_25px_rgba(212,175,55,0.25)] active:scale-95"
                      : "cursor-not-allowed border-white/[0.05] text-white/20"
                      }`}
                  >
                    <FiZap size={12} />
                    Buy Now
                  </button>
                </div>

                {/* ERROR ONLY */}
                {cartError && (
                  <p className="mt-4 text-xs text-red-400">
                    {cartError}
                  </p>
                )}

                {/* LUXURY SHIPPING & PROMO PERKS */}
                <div className="mt-5 sm:mt-8 border-t border-white/10 pt-4 sm:pt-6">
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 sm:gap-3">
                    <div className="flex items-center gap-2.5 rounded-xl border border-white/[0.07] bg-white/[0.02] p-2.5 sm:p-3">
                      <span className="text-base">✨</span>
                      <div>
                        <p className="text-[8.5px] sm:text-[10px] font-medium tracking-wide text-white/80">
                          FREE Shipping on 2+ Bottles
                        </p>
                        <p className="text-[7.5px] sm:text-[9px] text-white/35">
                          Flat ₱50 nationwide for single bottle
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 rounded border border-white/[0.07] bg-white/[0.02] p-3">
                      <span className="text-base">🚚</span>
                      <div>
                        <p className="text-[10px] font-medium tracking-wide text-white/80">
                          SPX & J&T Express Courier
                        </p>
                        <p className="text-[9px] text-white/35">
                          Door-to-door delivery with live tracking
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>

          {/* PRODUCT REVIEWS SECTION */}
          {(() => {
            const reviewSummary = getProductReviewSummary(product.name, reviews)
            return (
              <section
                id="product-reviews"
                className="mt-16 border-t border-white/10 pt-12 sm:mt-24 sm:pt-16"
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                  <div>
                    <p className="text-[9px] font-medium uppercase tracking-[0.35em] text-[#D4AF37]">
                      Customer Reviews
                    </p>
                    <h2 className="mt-2 text-2xl font-medium tracking-tight text-white sm:text-3xl">
                      {reviewSummary.label} Impressions
                    </h2>
                  </div>

                  <div className="inline-flex items-center gap-2.5 rounded-full border border-white/10 bg-white/[0.03] px-4 py-2">
                    <div className="flex items-center gap-0.5 text-[#D4AF37]">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <FiStar
                          key={star}
                          size={12}
                          fill="currentColor"
                        />
                      ))}
                    </div>
                    <span className="text-xs font-semibold text-white">
                      {reviewSummary.average.toFixed(1)}
                    </span>
                    <span className="text-[11px] text-white/45">
                      · {reviewSummary.count} verified reviews
                    </span>
                  </div>
                </div>

                {/* Mobile slow auto-scrolling + swipeable track */}
                <div className="-mx-4 mt-6 pb-1 md:hidden">
                  <AutoGlideTrack
                    speed={20}
                    enabled={reviewSummary.reviews.length > 1}
                    className={reviewSummary.reviews.length > 1 ? "px-4" : "justify-center px-4"}
                  >
                    {(reviewSummary.reviews.length > 1
                      ? [...reviewSummary.reviews.slice(0, 4), ...reviewSummary.reviews.slice(0, 4)]
                      : reviewSummary.reviews
                    ).map((review, idx) => (
                      <article
                        key={`${review.id}-pm-${idx}`}
                        className="mr-3.5 flex w-[76vw] max-w-[285px] shrink-0 flex-col justify-between rounded-2xl border border-white/[0.09] bg-[#0c0c0c]/90 p-4 backdrop-blur-xl"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-0.5 text-[#D4AF37]">
                              {[1, 2, 3, 4, 5].map((star) => (
                                <FiStar
                                  key={star}
                                  size={11}
                                  className={
                                    star <= review.rating
                                      ? "text-[#D4AF37]"
                                      : "text-white/20"
                                  }
                                  fill={star <= review.rating ? "currentColor" : "none"}
                                />
                              ))}
                            </div>
                            <span className="rounded-full border border-[#D4AF37]/30 bg-[#D4AF37]/[0.06] px-2.5 py-0.5 text-[7.5px] font-semibold uppercase tracking-[0.18em] text-[#D4AF37]">
                              {review.product}
                            </span>
                          </div>

                          <p className="mt-3 font-serif text-xs italic leading-5 text-white/85">
                            “{review.text}”
                          </p>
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
                    ))}
                  </AutoGlideTrack>
                </div>

                {/* Desktop 3-column grid */}
                <div className="mt-7 hidden md:grid md:grid-cols-3 md:gap-4">
                  {reviewSummary.reviews.slice(0, 3).map((review) => (
                    <article
                      key={review.id}
                      className="flex flex-col justify-between rounded-2xl border border-white/[0.09] bg-[#0c0c0c]/90 p-5 backdrop-blur-xl transition hover:border-[#D4AF37]/30"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-0.5 text-[#D4AF37]">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <FiStar
                                key={star}
                                size={12}
                                className={
                                  star <= review.rating
                                    ? "text-[#D4AF37]"
                                    : "text-white/20"
                                }
                                fill={star <= review.rating ? "currentColor" : "none"}
                              />
                            ))}
                          </div>
                          <span className="rounded-full border border-[#D4AF37]/30 bg-[#D4AF37]/[0.06] px-2.5 py-0.5 text-[8px] font-semibold uppercase tracking-[0.18em] text-[#D4AF37]">
                            {review.product}
                          </span>
                        </div>

                        <p className="mt-4 font-serif text-sm italic leading-6 text-white/85">
                          “{review.text}”
                        </p>
                      </div>

                      <div className="mt-5 border-t border-white/[0.08] pt-3.5">
                        <p className="text-xs font-semibold text-white">
                          {review.name}
                        </p>
                        <p className="mt-0.5 text-[10px] text-white/40">
                          ✓ {review.verifiedLabel}
                          {!review.verifiedLabel.includes("·") && ` · ${review.date}`}
                        </p>
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            )
          })()}
        </div>
      </main>
    </PublicLayout>
  )
}

export default ProductDetails
