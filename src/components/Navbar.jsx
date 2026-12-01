import { API_URL } from "../config/api"
import { useEffect, useState } from "react"
import {
  Link,
  useLocation,
  useNavigate,
} from "react-router-dom"

import {
  FiMenu,
  FiX,
  FiShoppingBag,
  FiUser,
} from "react-icons/fi"

import {
  motion,
  AnimatePresence,
} from "motion/react"

import yocanaLogo from "../assets/yocana-logo-gold.webp"
import CartDrawer from "./cart/CartDrawer"
import AnnouncementBar from "./AnnouncementBar"
import { getGuestCart } from "../utils/guestCart"

function Navbar() {
  const [isOpen, setIsOpen] = useState(false)
  const [isCartOpen, setIsCartOpen] = useState(false)
  const [isScrolled, setIsScrolled] = useState(false)

  const [activeSection, setActiveSection] =
    useState("home")

  const [cartCount, setCartCount] = useState(0)
  const [cartPulse, setCartPulse] = useState(false)

  const location = useLocation()
  const navigate = useNavigate()

  const isCollectionPage =
    location.pathname === "/shop" ||
    location.pathname.startsWith("/product/")

  /* ========================= */
  /* NAVBAR SCROLL + SCROLL SPY */
  /* ========================= */

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20)

      if (location.pathname !== "/") {
        return
      }

      const story =
        document.getElementById("story")

      const contact =
        document.getElementById("contact")

      if (!story || !contact) {
        setActiveSection("home")
        return
      }

      const scrollPosition =
        window.scrollY + 160

      const storyTop =
        story.offsetTop

      const contactTop =
        contact.offsetTop

      if (scrollPosition >= contactTop) {
        setActiveSection("contact")
      } else if (
        scrollPosition >= storyTop
      ) {
        setActiveSection("story")
      } else {
        setActiveSection("home")
      }
    }

    handleScroll()

    window.addEventListener(
      "scroll",
      handleScroll,
      {
        passive: true,
      }
    )

    return () => {
      window.removeEventListener(
        "scroll",
        handleScroll
      )
    }
  }, [location.pathname])

  /* ========================= */
  /* CLOSE MENUS ON ROUTE CHANGE */
  /* ========================= */

  useEffect(() => {
    setIsOpen(false)
    setIsCartOpen(false)

    if (location.pathname === "/") {
      setActiveSection("home")
    }
  }, [location.pathname])

  /* ========================= */
  /* CART COUNT */
  /* ========================= */

  const fetchCartCount = async (
    animate = false
  ) => {
    const token =
      localStorage.getItem("yocana_token")

    if (!token) {
      const guestCart = getGuestCart()
      setCartCount(Number(guestCart.total_items || 0))

      if (animate) {
        setCartPulse(true)
        setTimeout(() => {
          setCartPulse(false)
        }, 650)
      }
      return
    }

    try {
      const response = await fetch(
        `${API_URL}/api/cart`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      )

      const data = await response.json()

      if (!response.ok || !data.success) {
        return
      }

      setCartCount(
        Number(
          data.cart?.total_items || 0
        )
      )

      if (animate) {
        setCartPulse(true)

        setTimeout(() => {
          setCartPulse(false)
        }, 650)
      }
    } catch (error) {
      console.error(
        "Unable to load cart count:",
        error
      )
    }
  }

  useEffect(() => {
    fetchCartCount(false)

    const handleCartUpdated = () => {
      fetchCartCount(true)
    }

    window.addEventListener(
      "yocana-cart-updated",
      handleCartUpdated
    )

    return () => {
      window.removeEventListener(
        "yocana-cart-updated",
        handleCartUpdated
      )
    }
  }, [])

  /* ========================= */
  /* SCROLL TO SECTION */
  /* ========================= */

  const scrollToSection = (id) => {
    setIsOpen(false)
    setIsCartOpen(false)

    if (location.pathname !== "/") {
      navigate("/")

      setTimeout(() => {
        document
          .getElementById(id)
          ?.scrollIntoView({
            behavior: "smooth",
            block: "start",
          })
      }, 150)

      return
    }

    document
      .getElementById(id)
      ?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      })
  }

  const desktopItemClass = (
    section
  ) => {
    const active =
      location.pathname === "/" &&
      activeSection === section

    return `relative text-[10px] uppercase tracking-[0.22em] transition duration-300 ${
      active
        ? "text-[#D4AF37]"
        : "text-white/70 hover:text-white"
    }`
  }

  const mobileItemClass = (
    section
  ) => {
    const active =
      location.pathname === "/" &&
      activeSection === section

    return `border-b border-white/[0.06] py-4 text-left text-[11px] uppercase tracking-[0.22em] transition ${
      active
        ? "text-[#D4AF37]"
        : "text-white/65 hover:text-[#D4AF37]"
    }`
  }

  /* ========================= */
  /* OPEN CART */
  /* ========================= */

  // Guests can open the drawer too (it reads the guest cart);
  // login is only required at checkout.
  const handleOpenCart = () => {
    setIsOpen(false)
    setIsCartOpen(true)
  }

  /* ========================= */
  /* CART BUTTON */
  /* ========================= */

  const CartButton = () => (
    <motion.div
      animate={
        cartPulse
          ? {
              scale: [
                1,
                1.18,
                0.94,
                1,
              ],
            }
          : {
              scale: 1,
            }
      }
      transition={{
        duration: 0.55,
      }}
      className="relative"
    >
      <button
        id="yocana-cart-target"
        type="button"
        onClick={handleOpenCart}
        className="relative flex h-9 w-9 items-center justify-center text-white/60 transition duration-300 hover:text-[#D4AF37]"
        aria-label={`Cart with ${cartCount} items`}
        aria-haspopup="dialog"
        aria-expanded={isCartOpen}
      >
        <motion.div
          animate={
            cartPulse
              ? {
                  rotate: [
                    0,
                    -10,
                    10,
                    -6,
                    0,
                  ],
                }
              : {
                  rotate: 0,
                }
          }
          transition={{
            duration: 0.5,
          }}
        >
          <FiShoppingBag size={19} />
        </motion.div>

        <AnimatePresence mode="popLayout">
          {cartCount > 0 && (
            <motion.span
              key={cartCount}
              initial={{
                scale: 0,
                opacity: 0,
              }}
              animate={{
                scale: 1,
                opacity: 1,
              }}
              exit={{
                scale: 0,
                opacity: 0,
              }}
              transition={{
                type: "spring",
                stiffness: 500,
                damping: 24,
              }}
              className="absolute right-0 top-0 flex h-[16px] min-w-[16px] items-center justify-center rounded-full bg-[#D4AF37] px-1 text-[8px] font-semibold leading-none text-[#030303]"
            >
              {cartCount > 99
                ? "99+"
                : cartCount}
            </motion.span>
          )}
        </AnimatePresence>
      </button>
    </motion.div>
  )

  return (
    <>
      <div className="fixed left-0 top-0 z-50 w-full">
        <AnnouncementBar />

        <header
          className={`relative w-full border-b transition-all duration-300 ${
            isScrolled
              ? "border-white/[0.14] bg-[#080706]/55 shadow-[inset_0_1px_0_rgba(255,255,255,0.09),0_12px_36px_rgba(0,0,0,0.45)] backdrop-blur-2xl backdrop-saturate-150"
              : "border-white/[0.1] bg-white/[0.04] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] backdrop-blur-xl backdrop-saturate-150"
          }`}
        >
        {/* Subtle smoked-crystal specular sheen */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-white/[0.04] via-transparent to-[#D4AF37]/[0.05]"
        />

        {/* ================================= */}
        {/* MOBILE HEADER */}
        {/* ================================= */}

        <div className="relative z-10 mx-auto flex h-[68px] w-full items-center justify-between px-4 md:hidden">

          {/* LEFT - HAMBURGER */}
          <button
            type="button"
            onClick={() => {
              setIsCartOpen(false)

              setIsOpen(
                (current) => !current
              )
            }}
            className="flex h-10 w-10 items-center justify-center text-white/70 transition duration-300 hover:text-[#D4AF37]"
            aria-label={
              isOpen
                ? "Close menu"
                : "Open menu"
            }
            aria-expanded={isOpen}
          >
            {isOpen ? (
              <FiX size={21} />
            ) : (
              <FiMenu size={21} />
            )}
          </button>

          {/* CENTER - LOGO */}
          <button
            type="button"
            onClick={() =>
              scrollToSection("home")
            }
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
            aria-label="Go to home"
          >
            <img
              src={yocanaLogo}
              alt="YOCANA"
              width={320}
              height={258}
              decoding="async"
              className="h-auto w-[64px] select-none object-contain"
              draggable="false"
            />
          </button>

          {/* RIGHT - ACCOUNT + CART */}
          <div className="flex items-center gap-1">
            <Link
              to="/account"
              className="flex h-9 w-9 items-center justify-center text-white/60 transition duration-300 hover:text-[#D4AF37]"
              aria-label="Account"
            >
              <FiUser size={18} />
            </Link>

            <CartButton />
          </div>
        </div>

        {/* ================================= */}
        {/* DESKTOP HEADER */}
        {/* ================================= */}

        <div className="relative z-10 mx-auto hidden h-[72px] max-w-7xl items-center justify-between px-8 md:flex">

          {/* LOGO */}
          <button
            type="button"
            onClick={() =>
              scrollToSection("home")
            }
            className="flex items-center"
            aria-label="Go to home"
          >
            <img
              src={yocanaLogo}
              alt="YOCANA"
              width={320}
              height={258}
              decoding="async"
              className="h-auto w-[76px] select-none object-contain"
              draggable="false"
            />
          </button>

          {/* DESKTOP NAV */}
          <nav className="flex items-center gap-8">
            <button
              type="button"
              onClick={() =>
                scrollToSection("home")
              }
              className={desktopItemClass(
                "home"
              )}
            >
              Home
            </button>

            <Link
              to="/shop"
              className={`relative text-[10px] uppercase tracking-[0.22em] transition duration-300 ${
                isCollectionPage
                  ? "text-[#D4AF37]"
                  : "text-white/70 hover:text-white"
              }`}
            >
              Collection
            </Link>

            <button
              type="button"
              onClick={() =>
                scrollToSection("story")
              }
              className={desktopItemClass(
                "story"
              )}
            >
              Our Story
            </button>

            <button
              type="button"
              onClick={() =>
                scrollToSection("contact")
              }
              className={desktopItemClass(
                "contact"
              )}
            >
              Contact
            </button>
          </nav>

          {/* DESKTOP ACTIONS */}
          <div className="flex items-center gap-3">
            <Link
              to="/account"
              className="flex h-9 w-9 items-center justify-center text-white/60 transition duration-300 hover:text-[#D4AF37]"
              aria-label="Account"
            >
              <FiUser size={18} />
            </Link>

            <CartButton />
          </div>
        </div>

        {/* ================================= */}
        {/* MOBILE MENU DRAWER */}
        {/* ================================= */}

        <div
          className={`relative z-10 overflow-hidden border-t border-white/[0.08] bg-[#080706]/70 backdrop-blur-2xl backdrop-saturate-150 transition-all duration-500 md:hidden ${
            isOpen
              ? "max-h-[400px] opacity-100"
              : "max-h-0 border-transparent opacity-0"
          }`}
        >
          <div className="px-5 py-5">
            <nav className="flex flex-col">

              <button
                type="button"
                onClick={() =>
                  scrollToSection("home")
                }
                className={mobileItemClass(
                  "home"
                )}
              >
                Home
              </button>

              <Link
                to="/shop"
                onClick={() =>
                  setIsOpen(false)
                }
                className={`border-b border-white/[0.06] py-4 text-[11px] uppercase tracking-[0.22em] transition ${
                  isCollectionPage
                    ? "text-[#D4AF37]"
                    : "text-white/65 hover:text-[#D4AF37]"
                }`}
              >
                Collection
              </Link>

              <button
                type="button"
                onClick={() =>
                  scrollToSection("story")
                }
                className={mobileItemClass(
                  "story"
                )}
              >
                Our Story
              </button>

              <button
                type="button"
                onClick={() =>
                  scrollToSection("contact")
                }
                className={mobileItemClass(
                  "contact"
                )}
              >
                Contact
              </button>
            </nav>
          </div>
        </div>
      </header>
      </div>

      {/* ================================= */}
      {/* CART DRAWER */}
      {/* ================================= */}

      <CartDrawer
        open={isCartOpen}
        onClose={() =>
          setIsCartOpen(false)
        }
      />
    </>
  )
}

export default Navbar