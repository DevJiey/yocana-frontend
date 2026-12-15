import hommeReview1 from "../assets/reviews/homme-review-1.jpg"
import hommeReview2 from "../assets/reviews/homme-review-2.jpg"
import femmeCampaign1 from "../assets/femme-campaign-1.webp"

export const INITIAL_REVIEWS = [
  {
    id: "rev-1",
    name: "Carl V.",
    product: "Pour Homme",
    productSlug: "homme",
    rating: 5,
    date: "Dec 2026",
    verified: true,
    verifiedLabel: "Verified buyer",
    text: "The scent feels elegant and noticeable without being overwhelming. It easily became one of my go-to fragrances for work and dinner dates.",
    photo: hommeReview1,
    extraPhotos: 0,
    helpfulCount: 14,
  },
  {
    id: "rev-2",
    name: "Clarisse M.",
    product: "Pour Femme",
    productSlug: "femme",
    rating: 5,
    date: "Dec 2026",
    verified: true,
    verifiedLabel: "Verified buyer",
    text: "Ang bango at sobrang classy ng dry-down! Even after 8 hours sa office, amoy pa rin siya sa damit. Packaging feels like a luxury designer bottle.",
    photo: femmeCampaign1,
    extraPhotos: 2,
    helpfulCount: 19,
  },
  {
    id: "rev-3",
    name: "Mark D.",
    product: "Pour Homme",
    productSlug: "homme",
    rating: 5,
    date: "Nov 2026",
    verified: true,
    verifiedLabel: "Verified buyer",
    text: "Clean, sharp, and confident. Dalawang tao na ang nagtanong kung anong pabango gamit ko sa unang araw pa lang. Definitely worth every peso.",
    photo: hommeReview2,
    extraPhotos: 0,
    helpfulCount: 11,
  },
  {
    id: "rev-4",
    name: "Bianca R.",
    product: "Pour Femme",
    productSlug: "femme",
    rating: 5,
    date: "Nov 2026",
    verified: true,
    verifiedLabel: "Verified buyer",
    text: "The fragrance leaves a clean and memorable impression. The presentation also feels very premium—perfect pang-regalo.",
    helpfulCount: 8,
  },
  {
    id: "rev-5",
    name: "Kenji & Sofia",
    product: "The Signature Duo",
    productSlug: "both",
    rating: 5,
    date: "Dec 2026",
    verified: true,
    verifiedLabel: "Verified buyer · The Signature Duo",
    featured: true,
    text: "We ordered both Pour Homme and Pour Femme as a couple set. Both scents complement each other effortlessly and last all evening.",
    helpfulCount: 23,
  },
  {
    id: "rev-6",
    name: "Paolo G.",
    product: "Pour Homme",
    productSlug: "homme",
    rating: 4,
    date: "Nov 2026",
    verified: true,
    verifiedLabel: "Verified buyer",
    text: "Super refined scent profile and mabilis dumating yung parcel. Subtle lang sa simula tapos gumaganda lalo habang tumatagal.",
    reply: {
      author: "REPLY FROM YOCANA",
      text: "Thank you so much for your feedback, Paolo! We're glad you love the dry-down and fast delivery.",
    },
    helpfulCount: 6,
  },
  {
    id: "rev-7",
    name: "Hannah T.",
    product: "Pour Femme",
    productSlug: "femme",
    rating: 5,
    date: "Nov 2026",
    verified: true,
    verifiedLabel: "Verified buyer",
    text: "Hindi masakit sa ilong kahit mainit sa labas. Soft, feminine, and luxurious—my second bottle already!",
    helpfulCount: 9,
  },
  {
    id: "rev-8",
    name: "Miguel A.",
    product: "Pour Homme",
    productSlug: "homme",
    rating: 5,
    date: "Nov 2026",
    verified: true,
    verifiedLabel: "Verified buyer",
    text: "What I like most is how refined it smells. It feels premium and lasts long enough for everyday use without needing to respray.",
    helpfulCount: 7,
  },
  {
    id: "rev-9",
    name: "Trisha L.",
    product: "Pour Femme",
    productSlug: "femme",
    rating: 5,
    date: "Oct 2026",
    verified: true,
    verifiedLabel: "Verified buyer",
    text: "It has a distinctive character that feels sophisticated and easy to wear throughout the day. The glass bottle looks stunning on my vanity.",
    helpfulCount: 5,
  },
]

export function getReviewStats(reviews = INITIAL_REVIEWS) {
  const total = reviews.length
  const average =
    total > 0
      ? Number(
          (
            reviews.reduce((sum, r) => sum + Number(r.rating || 5), 0) / total
          ).toFixed(1)
        )
      : 5.0

  const breakdown = [5, 4, 3, 2, 1].map((star) => {
    const count = reviews.filter((r) => Math.round(r.rating) === star).length
    const percentage = total > 0 ? Math.round((count / total) * 100) : 0
    return { star, count, percentage }
  })

  const hommeReviews = reviews.filter(
    (r) => r.productSlug === "homme" || r.productSlug === "both"
  )
  const femmeReviews = reviews.filter(
    (r) => r.productSlug === "femme" || r.productSlug === "both"
  )

  const hommeAvg =
    hommeReviews.length > 0
      ? Number(
          (
            hommeReviews.reduce((s, r) => s + r.rating, 0) / hommeReviews.length
          ).toFixed(1)
        )
      : 4.9

  const femmeAvg =
    femmeReviews.length > 0
      ? Number(
          (
            femmeReviews.reduce((s, r) => s + r.rating, 0) / femmeReviews.length
          ).toFixed(1)
        )
      : 4.9

  return {
    total,
    average,
    breakdown,
    homme: { average: hommeAvg, count: hommeReviews.length },
    femme: { average: femmeAvg, count: femmeReviews.length },
  }
}

export function getProductReviewSummary(productName = "") {
  const lower = productName.toLowerCase()
  const stats = getReviewStats(INITIAL_REVIEWS)

  if (lower.includes("femme")) {
    return {
      slug: "femme",
      label: "Pour Femme",
      average: stats.femme.average,
      count: stats.femme.count,
      reviews: INITIAL_REVIEWS.filter(
        (r) => r.productSlug === "femme" || r.productSlug === "both"
      ),
    }
  }

  return {
    slug: "homme",
    label: "Pour Homme",
    average: stats.homme.average,
    count: stats.homme.count,
    reviews: INITIAL_REVIEWS.filter(
      (r) => r.productSlug === "homme" || r.productSlug === "both"
    ),
  }
}
