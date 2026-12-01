import { useCallback, useEffect, useRef } from "react"
import { motion } from "motion/react"

import lotusImg from "../assets/intro-lotus.webp"
import innerYImg from "../assets/intro-y.webp"
import wordmarkImg from "../assets/intro-wordmark.webp"
import fullLogoMask from "../assets/yocana-logo-gold.webp"

const INTRO_DURATION_MS = 3200

function IntroScreen({ onComplete }) {
  const completedRef = useRef(false)
  const previousOverflowRef = useRef("")

  const finishIntro = useCallback(() => {
    if (completedRef.current) return
    completedRef.current = true
    document.body.style.overflow = previousOverflowRef.current
    onComplete?.()
  }, [onComplete])

  useEffect(() => {
    previousOverflowRef.current = document.body.style.overflow
    document.body.style.overflow = "hidden"

    const timer = setTimeout(finishIntro, INTRO_DURATION_MS)

    return () => {
      document.body.style.overflow = previousOverflowRef.current
      clearTimeout(timer)
    }
  }, [finishIntro])

  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 1.15, ease: [0.4, 0, 0.2, 1] }}
      className="pointer-events-none fixed inset-0 z-[9999] flex items-center justify-center overflow-hidden bg-[#0b0907]"
      role="dialog"
      aria-label="YOCANA brand introduction"
    >
      {/* Subtle dark radial stage matching the original intro video */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(36,28,14,0.36)_0%,#0b0907_55%,#030303_100%)]" />

      {/* Beat 2: Warm radial gold flash bloom */}
      <motion.div
        initial={{ opacity: 0, scale: 0.6 }}
        animate={{
          opacity: [0, 0.85, 0.24],
          scale: [0.6, 1.32, 1.02],
        }}
        transition={{
          duration: 1.35,
          delay: 0.45,
          times: [0, 0.42, 1],
          ease: [0.22, 1, 0.36, 1],
        }}
        className="pointer-events-none absolute h-[250px] w-[250px] rounded-full bg-[radial-gradient(circle,rgba(232,188,64,0.38)_0%,rgba(212,175,55,0.14)_45%,transparent_74%)] sm:h-[440px] sm:w-[440px]"
        style={{ willChange: "transform, opacity" }}
      />

      {/* Exact 860:693 aligned logo composition */}
      <div className="relative z-10 aspect-[860/693] w-[160px] select-none sm:w-[270px] md:w-[330px]">
        {/* Beat 1a: Static pre-blurred lotus layer fades out during rack-focus (zero per-frame blur cost) */}
        <motion.img
          src={lotusImg}
          alt=""
          aria-hidden="true"
          decoding="sync"
          initial={{ opacity: 0.85, scale: 1.55 }}
          animate={{ opacity: 0, scale: 1 }}
          transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
          className="pointer-events-none absolute blur-[8px]"
          style={{
            left: "4.1860%",
            top: "0%",
            width: "91.6279%",
            height: "74.1703%",
            willChange: "transform, opacity",
          }}
          draggable="false"
        />

        {/* Beat 1b: Crisp outer lotus petals zoom-focus in */}
        <motion.img
          src={lotusImg}
          alt=""
          aria-hidden="true"
          decoding="sync"
          initial={{ opacity: 0, scale: 1.48 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
          className="pointer-events-none absolute"
          style={{
            left: "4.1860%",
            top: "0%",
            width: "91.6279%",
            height: "74.1703%",
            willChange: "transform, opacity",
          }}
          draggable="false"
        />

        {/* Beat 3: Center Y petal emerges inside the lotus */}
        <motion.img
          src={innerYImg}
          alt=""
          aria-hidden="true"
          decoding="sync"
          initial={{ opacity: 0, scale: 0.72, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{
            duration: 0.65,
            delay: 0.82,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="pointer-events-none absolute"
          style={{
            left: "38.9535%",
            top: "23.6652%",
            width: "22.0930%",
            height: "30.1587%",
            willChange: "transform, opacity",
          }}
          draggable="false"
        />

        {/* Beat 4: YOCANA wordmark reveals smoothly underneath */}
        <motion.img
          src={wordmarkImg}
          alt="YOCANA"
          decoding="sync"
          initial={{ opacity: 0, y: 12, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{
            duration: 0.65,
            delay: 1.22,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="pointer-events-none absolute"
          style={{
            left: "0%",
            top: "81.8182%",
            width: "100%",
            height: "18.1818%",
            willChange: "transform, opacity",
          }}
          draggable="false"
        />

        {/* Beat 5: Single metallic silver-gold diagonal light sweep masked to the logo */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
          style={{
            WebkitMaskImage: `url(${fullLogoMask})`,
            maskImage: `url(${fullLogoMask})`,
            WebkitMaskSize: "100% 100%",
            maskSize: "100% 100%",
            WebkitMaskRepeat: "no-repeat",
            maskRepeat: "no-repeat",
          }}
        >
          <motion.div
            initial={{ x: "-125%" }}
            animate={{ x: "125%" }}
            transition={{
              duration: 0.95,
              delay: 1.8,
              ease: [0.4, 0, 0.2, 1],
            }}
            className="absolute inset-0 h-full w-full"
            style={{
              background:
                "linear-gradient(112deg, transparent 28%, rgba(255,255,255,0.45) 45%, rgba(255,255,255,0.92) 50%, rgba(255,236,170,0.5) 55%, transparent 72%)",
              willChange: "transform",
            }}
          />
        </div>
      </div>
    </motion.div>
  )
}

export default IntroScreen

