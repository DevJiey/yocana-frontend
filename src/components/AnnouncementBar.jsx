import { useEffect, useState } from "react"

/*  ───────────────────────────────────────────────
 *  3-DAY EXCLUSIVE EVENT — sticky top bar
 *  Starts : Nov 30 2026, 00:00:00  (Asia/Manila)
 *  Ends   : Dec  3 2026, 00:00:00  (Asia/Manila)
 *  ─────────────────────────────────────────────── */

// Hard-coded Philippine Standard Time (UTC+8)
const EVENT_START = new Date("2026-12-01T00:00:00+08:00")
const EVENT_END   = new Date("2026-12-04T00:00:00+08:00")

function pad(n) {
  return String(n).padStart(2, "0")
}

function getTimeLeft() {
  const now = Date.now()

  // Before the event starts — count down to start
  if (now < EVENT_START.getTime()) {
    return { status: "pre", remaining: 0 }
  }

  // After the event ends
  if (now >= EVENT_END.getTime()) {
    return { status: "ended", remaining: 0 }
  }

  // During the event — count down to end
  const diff = EVENT_END.getTime() - now
  const totalSec = Math.max(0, Math.floor(diff / 1000))

  const days  = Math.floor(totalSec / 86400)
  const hours = Math.floor((totalSec % 86400) / 3600)
  const mins  = Math.floor((totalSec % 3600) / 60)
  const secs  = totalSec % 60

  return {
    status: "active",
    remaining: totalSec,
    days,
    hours,
    mins,
    secs,
  }
}

function AnnouncementBar() {
  const [time, setTime] = useState(getTimeLeft)

  useEffect(() => {
    // Don't tick if the event hasn't started or already ended
    if (
      time.status === "ended"
    ) {
      return
    }

    const id = setInterval(() => {
      const t = getTimeLeft()
      setTime(t)

      if (t.status === "ended") {
        clearInterval(id)
      }
    }, 1000)

    return () => clearInterval(id)
  }, [time.status])

  // Hide the bar entirely if the event ended
  if (time.status === "ended") {
    return null
  }

  // Before event starts — show a "coming soon" teaser
  if (time.status === "pre") {
    return (
      <div className="relative z-[60] w-full bg-gradient-to-r from-[#1a1200] via-[#2a1f00] to-[#1a1200] border-b border-[#D4AF37]/20">
        <div className="mx-auto flex items-center justify-center gap-2 px-4 py-2.5 text-center">
          <span className="text-[10px] font-medium uppercase tracking-[0.18em] text-[#D4AF37]/90 sm:text-[11px]">
            ✨ 3-DAY SALE STARTS AT MIDNIGHT — 5% OFF 1 BOTTLE · 12% OFF ANY 2 BOTTLES
          </span>
        </div>
      </div>
    )
  }

  // Active countdown
  return (
    <div className="relative z-[60] w-full bg-gradient-to-r from-[#1a1200] via-[#2a1f00] to-[#1a1200] border-b border-[#D4AF37]/20">
      <div className="mx-auto flex flex-col items-center justify-center gap-1 px-4 py-2 sm:flex-row sm:gap-3 sm:py-2.5">

        {/* Promo Text */}
        <span className="text-[9px] font-semibold uppercase tracking-[0.15em] text-[#D4AF37] sm:text-[10.5px] sm:tracking-[0.18em]">
          3-Day Exclusive Event
          <span className="mx-1.5 hidden text-[#D4AF37]/40 sm:inline">:</span>
        </span>

        <span className="text-[9px] font-medium uppercase tracking-[0.12em] text-white/80 sm:text-[10.5px] sm:tracking-[0.15em]">
          5% Off 1 Bottle
          <span className="mx-1 text-[#D4AF37]/50">·</span>
          12% Off Any 2-Bottle Bundle
        </span>

        {/* Divider */}
        <span className="hidden text-white/20 sm:inline">|</span>

        {/* Countdown */}
        <span className="flex items-center gap-0.5 font-mono text-[11px] font-bold tracking-wider text-white sm:text-xs">
          <span>ENDS IN</span>
          <span className="ml-1.5 inline-flex min-w-[18px] justify-center rounded bg-white/10 px-1 py-0.5 text-[#D4AF37]">
            {pad(time.days)}
          </span>
          <span className="text-white/40">D</span>
          <span className="text-white/30 mx-0.5">:</span>
          <span className="inline-flex min-w-[18px] justify-center rounded bg-white/10 px-1 py-0.5 text-[#D4AF37]">
            {pad(time.hours)}
          </span>
          <span className="text-white/40">H</span>
          <span className="text-white/30 mx-0.5">:</span>
          <span className="inline-flex min-w-[18px] justify-center rounded bg-white/10 px-1 py-0.5 text-[#D4AF37]">
            {pad(time.mins)}
          </span>
          <span className="text-white/40">M</span>
          <span className="text-white/30 mx-0.5">:</span>
          <span className="inline-flex min-w-[18px] justify-center rounded bg-white/10 px-1 py-0.5 text-[#D4AF37]">
            {pad(time.secs)}
          </span>
          <span className="text-white/40">S</span>
        </span>
      </div>
    </div>
  )
}

export default AnnouncementBar
