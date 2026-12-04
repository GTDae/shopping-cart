// The cart is kept in the browser so it survives a refresh. Storage can be
// blocked or hold rubbish, so nothing read from it is trusted.
import { MAX_QUANTITY } from "./cart.js";

const KEY = "padstal-cart";

export function loadCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    if (!saved || typeof saved !== "object" || Array.isArray(saved)) return {};

    const cart = {};
    for (const [id, quantity] of Object.entries(saved)) {
      if (Number.isInteger(quantity) && quantity > 0 && quantity <= MAX_QUANTITY) cart[id] = quantity;
    }
    return cart;
  } catch {
    return {};
  }
}

export function saveCart(cart) {
  try {
    localStorage.setItem(KEY, JSON.stringify(cart));
  } catch {
    // The shop works without it.
  }
}
