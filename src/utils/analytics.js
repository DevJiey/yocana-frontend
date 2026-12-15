export const GA_MEASUREMENT_ID = "G-KQ5Y4TPYR5"

const isGtagReady = () =>
  typeof window !== "undefined" && typeof window.gtag === "function"

const isAdminPath = (path) =>
  typeof path === "string" && path.startsWith("/admin")

export const trackPageView = (path) => {
  if (!isGtagReady() || isAdminPath(path)) return

  window.gtag("event", "page_view", {
    page_path: path,
    page_location: window.location.href,
    page_title: document.title,
  })
}

export const trackViewItem = (product) => {
  if (!isGtagReady() || !product) return

  const price = Number(product.price || 0)

  window.gtag("event", "view_item", {
    currency: "PHP",
    value: price,
    items: [
      {
        item_id: String(product.id || product.slug || ""),
        item_name: product.name || "YOCANA Eau De Parfum",
        item_brand: "YOCANA",
        item_category: product.category || "Fragrance",
        price,
      },
    ],
  })
}

export const trackAddToCart = (product, quantity = 1) => {
  if (!isGtagReady() || !product) return

  const price = Number(product.price || 0)
  const qty = Number(quantity || 1)

  window.gtag("event", "add_to_cart", {
    currency: "PHP",
    value: price * qty,
    items: [
      {
        item_id: String(product.id || product.slug || ""),
        item_name: product.name || "YOCANA Eau De Parfum",
        item_brand: "YOCANA",
        item_category: product.category || "Fragrance",
        price,
        quantity: qty,
      },
    ],
  })
}

export const trackBeginCheckout = (cart) => {
  if (!isGtagReady() || !cart?.items?.length) return

  const items = cart.items.map((item) => ({
    item_id: String(item.product_id || item.id || ""),
    item_name: item.product_name || item.name || "YOCANA Eau De Parfum",
    item_brand: "YOCANA",
    price: Number(item.price || 0),
    quantity: Number(item.quantity || 1),
  }))

  window.gtag("event", "begin_checkout", {
    currency: "PHP",
    value: Number(cart.subtotal || 0),
    items,
  })
}

export const trackPurchase = (order, fallbackItems = []) => {
  if (!isGtagReady() || !order) return

  const sourceItems =
    Array.isArray(order.items) && order.items.length > 0
      ? order.items
      : fallbackItems

  const items = sourceItems.map((item) => ({
    item_id: String(item.product_id || item.id || ""),
    item_name: item.product_name || item.name || "YOCANA Eau De Parfum",
    item_brand: "YOCANA",
    price: Number(item.price || 0),
    quantity: Number(item.quantity || 1),
  }))

  window.gtag("event", "purchase", {
    transaction_id: String(order.order_number || order.id || ""),
    currency: "PHP",
    value: Number(order.total_amount || order.subtotal || 0),
    shipping: Number(order.shipping_fee || 0),
    items,
  })
}
