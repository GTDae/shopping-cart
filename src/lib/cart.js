// The cart is a plain object: product id to quantity, like { 3: 2, 11: 1 }.
// Every function here returns a new cart and leaves the one it was given
// alone, because the cart is React state.

export const MAX_QUANTITY = 99;

// Turns anything into a whole number between min and max.
export function clampQuantity(value, min = 1, max = MAX_QUANTITY) {
  const number = Math.trunc(Number(value));
  if (!Number.isFinite(number)) return min;
  return Math.min(max, Math.max(min, number));
}

// Adds quantity to whatever is already in the cart for that product.
export function addItem(cart, id, quantity = 1) {
  const current = cart[id] ?? 0;
  return { ...cart, [id]: clampQuantity(current + clampQuantity(quantity)) };
}

// Sets the quantity outright. Zero or less removes the product.
export function setItemQuantity(cart, id, quantity) {
  if (!(id in cart)) return cart;
  if (Number(quantity) <= 0) return removeItem(cart, id);
  return { ...cart, [id]: clampQuantity(quantity) };
}

export function removeItem(cart, id) {
  const next = { ...cart };
  delete next[id];
  return next;
}

// How many items in total, counting quantities. This is the navbar number.
export function countItems(cart) {
  return Object.values(cart).reduce((sum, quantity) => sum + quantity, 0);
}

// Joins the cart with the product list: one line per product in the cart,
// in the shop's order, each with its quantity and line total. Ids the shop
// no longer sells are left out.
export function cartLines(cart, products) {
  return products
    .filter((product) => cart[product.id] > 0)
    .map((product) => ({
      product,
      quantity: cart[product.id],
      lineTotal: toCents(product.price) * cart[product.id],
    }));
}

// Money is added up in whole cents. 0.1 + 0.2 is not 0.3 in JavaScript.
export const toCents = (price) => Math.round(price * 100);

export function cartTotal(lines) {
  return lines.reduce((sum, line) => sum + line.lineTotal, 0);
}

const dollars = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

export const formatCents = (cents) => dollars.format(cents / 100);
