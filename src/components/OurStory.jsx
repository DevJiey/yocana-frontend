import { useEffect, useRef, useState } from "react"
import { motion } from "motion/react"
import GoldDustGalaxy from "./GoldDustGalaxy"
import hommeCampaignImage from "../assets/our-story-homme.webp"
import femmeCampaignImage from "../assets/our-story-femme.webp"

const campaignImages = [
  { src: hommeCampaignImage, label: "YOCANA Pour Homme" },
  { src: femmeCampaignImage, label: "YOCANA Pour Femme" },
]

function OurStory() {
  const campaignRef = useRef(null)
  const [activeCampaign, setActiveCampaign] = useState(0)
  const [campaignInView, setCampaignInView] = useState(false)

  useEffect(() => {
    const campaign = campaignRef.current
    if (!campaign || !("IntersectionObserver" in window)) {
      setCampaignInView(true)
      return
    }

    const observer = new IntersectionObserver(([entry]) => {
      setCampaignInView(entry.isIntersecting)
    }, { threshold: 0.2 })

    observer.observe(campaign)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (
      !campaignInView ||
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    ) {
      return
    }

    const intervalId = window.setInterval(() => {
      setActiveCampaign((current) => (current + 1) % campaignImages.length)
    }, 5000)

    return () => window.clearInterval(intervalId)
  }, [campaignInView])

  return (
    <section
      id="story"
      className="relative overflow-hidden bg-[#050505] px-5 py-16 sm:py-20 md:px-8 md:py-24"
    >
      <GoldDustGalaxy />
      <div className="relative z-10 mx-auto grid max-w-7xl grid-cols-1 gap-10 md:grid-cols-2 md:items-center md:gap-14 lg:gap-20">

        {/* Story Content */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.65 }}
          className="md:pr-4"
        >
          <p className="mb-2 text-[8px] uppercase tracking-[0.4em] text-[#D4AF37] sm:mb-3 sm:text-[10px]">
            Our Story
          </p>

          <h2 className="max-w-xl text-2xl font-medium leading-tight tracking-[-0.03em] text-[#F5F5F5] sm:text-4xl md:text-5xl">
            More than a fragrance.

            <span className="block text-white/35">
              A part of your presence.
            </span>
          </h2>

          <div className="mt-4 max-w-lg space-y-3 text-xs leading-6 text-white/40 sm:mt-6 sm:space-y-4 sm:text-[15px] sm:leading-7">
            <p>
              YOCANA is created for people who understand that presence is
              remembered long after a moment has passed.
            </p>

            <p>
              Each fragrance is designed to become part of your identity —
              something personal, distinctive, and unforgettable.
            </p>
          </div>

          {/* Small detail */}
          <div className="mt-8 flex items-center gap-4">
            <span className="h-px w-10 bg-[#D4AF37]/60" />

            <span className="text-[8px] uppercase tracking-[0.35em] text-white/25">
              Your Presence. Your Signature.
            </span>
          </div>
        </motion.div>

        {/* Future Campaign Image */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.7 }}
          ref={campaignRef}
          className="relative mx-auto w-full max-w-[440px]"
        >
          <div className="relative aspect-[4/5] overflow-hidden rounded-2xl border border-white/[0.12] bg-[#0c0c0c]/60 shadow-[inset_0_1px_1px_rgba(255,255,255,0.1)] backdrop-blur-xl">

            {/* Gold ambient lighting */}
            <div className="absolute left-1/2 top-1/2 h-[230px] w-[230px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#D4AF37]/6 blur-[90px]" />

            {/* Inner frame */}
            <div className="pointer-events-none absolute inset-4 z-10 border border-[#D4AF37]/25 sm:inset-5" />

            {/* Decorative corners */}
            <div className="pointer-events-none absolute left-4 top-4 z-20 h-8 w-px bg-[#D4AF37]/60 sm:left-5 sm:top-5" />

            <div className="pointer-events-none absolute left-4 top-4 z-20 h-px w-8 bg-[#D4AF37]/60 sm:left-5 sm:top-5" />

            <div className="pointer-events-none absolute bottom-4 right-4 z-20 h-8 w-px bg-[#D4AF37]/60 sm:bottom-5 sm:right-5" />

            <div className="pointer-events-none absolute bottom-4 right-4 z-20 h-px w-8 bg-[#D4AF37]/60 sm:bottom-5 sm:right-5" />

            {/* Low-bandwidth campaign photo crossfade */}
            <div
              role="group"
              aria-roledescription="carousel"
              aria-label="YOCANA campaign photos"
              className="absolute inset-0"
            >
              {campaignImages.map((image, index) => (
                <img
                  key={image.src}
                  src={image.src}
                  alt=""
                  aria-hidden="true"
                  loading="lazy"
                  decoding="async"
                  className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-[1200ms] ease-in-out ${
                    activeCampaign === index ? "opacity-100" : "opacity-0"
                  }`}
                />
              ))}

              <div className="pointer-events-none absolute inset-0 z-[2] bg-gradient-to-t from-black/40 via-black/5 to-black/10" />

              <div className="absolute bottom-5 right-7 z-20 flex items-center gap-2" aria-label="Choose campaign photo">
                {campaignImages.map((image, index) => (
                  <button
                    key={image.src}
                    type="button"
                    aria-label={`Show ${image.label} photo`}
                    aria-pressed={activeCampaign === index}
                    onClick={() => setActiveCampaign(index)}
                    className={`h-1.5 rounded-full transition-all duration-500 ${
                      activeCampaign === index
                        ? "w-5 bg-[#D4AF37]"
                        : "w-1.5 bg-white/60 hover:bg-white"
                    }`}
                  />
                ))}
              </div>
            </div>

            {/* Number */}
            <span className="pointer-events-none absolute bottom-5 left-6 z-20 text-[8px] tracking-[0.3em] text-white/70">
              01 — YCN
            </span>
          </div>
        </motion.div>
      </div>
    </section>
  )
}

export default OurStory
