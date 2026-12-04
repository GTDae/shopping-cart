import { describe, expect, it, beforeEach, vi } from "vitest";
import {
  addItem,
  cartLines,
  cartTotal,
  clampQuantity,
  countItems,
  formatCents,
  removeItem,
  setItemQuantity,
  toCents,
} from "./cart.js";
import { loadCart, saveCart } from "./storage.js";

const products = [
  { id: 1, title: "Backpack", price: 109.95 },
  { id: 2, title: "T-Shirt", price: 22.3 },
  { id: 3, title: "Jacket", price: 55.99 },
];

describe("cart", () => {
  it("adds a new product", () => {
    expect(addItem({}, 1, 2)).toEqual({ 1: 2 });
  });

  it("adds to the quantity already there", () => {
    expect(addItem({ 1: 2 }, 1, 3)).toEqual({ 1: 5 });
  });

  it("never changes the cart it was given", () => {
    const cart = Object.freeze({ 1: 2 });
    expect(addItem(cart, 2, 1)).toEqual({ 1: 2, 2: 1 });
    expect(setItemQuantity(cart, 1, 7)).toEqual({ 1: 7 });
    expect(removeItem(cart, 1)).toEqual({});
    expect(cart).toEqual({ 1: 2 });
  });

  it("caps a quantity at 99 and treats nonsense as 1", () => {
    expect(addItem({ 1: 98 }, 1, 5)).toEqual({ 1: 99 });
    expect(clampQuantity("abc")).toBe(1);
    expect(clampQuantity(-4)).toBe(1);
    expect(clampQuantity(2.9)).toBe(2);
    expect(clampQuantity(500)).toBe(99);
  });

  it("sets a quantity, and zero removes the product", () => {
    expect(setItemQuantity({ 1: 2, 2: 1 }, 1, 6)).toEqual({ 1: 6, 2: 1 });
    expect(setItemQuantity({ 1: 2, 2: 1 }, 1, 0)).toEqual({ 2: 1 });
  });

  it("setting a quantity for something not in the cart does nothing", () => {
    const cart = { 1: 2 };
    expect(setItemQuantity(cart, 9, 4)).toBe(cart);
  });

  it("counts items, not products", () => {
    expect(countItems({})).toBe(0);
    expect(countItems({ 1: 2, 3: 5 })).toBe(7);
  });

  it("builds lines in the shop's order and skips unknown ids", () => {
    const lines = cartLines({ 3: 1, 1: 2, 77: 4 }, products);
    expect(lines.map((line) => [line.product.title, line.quantity, line.lineTotal])).toEqual([
      ["Backpack", 2, 21990],
      ["Jacket", 1, 5599],
    ]);
  });

  it("totals in cents, so there are no floating point surprises", () => {
    // In plain floats 22.3 * 3 is 66.89999999999999.
    const lines = cartLines({ 2: 3 }, products);
    expect(cartTotal(lines)).toBe(6690);
    expect(formatCents(cartTotal(lines))).toBe("$66.90");
    expect(toCents(109.95)).toBe(10995);
    expect(cartTotal([])).toBe(0);
  });
});

describe("storage", () => {
  beforeEach(() => localStorage.clear());

  it("saves and loads a cart", () => {
    saveCart({ 1: 2, 3: 5 });
    expect(loadCart()).toEqual({ 1: 2, 3: 5 });
  });

  it("starts empty", () => {
    expect(loadCart()).toEqual({});
  });

  it("throws away anything that is not a sensible quantity", () => {
    localStorage.setItem("padstal-cart", JSON.stringify({ 1: 2, 2: -1, 3: "4", 4: 1.5, 5: 1000, 6: null }));
    expect(loadCart()).toEqual({ 1: 2 });
  });

  it("copes with storage that is not a cart at all", () => {
    for (const rubbish of ["not json", "[1,2]", "null", '"text"', "42"]) {
      localStorage.setItem("padstal-cart", rubbish);
      expect(loadCart()).toEqual({});
    }
  });

  it("carries on when storage throws", () => {
    const get = vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    const set = vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("full");
    });
    expect(loadCart()).toEqual({});
    expect(() => saveCart({ 1: 1 })).not.toThrow();
    get.mockRestore();
    set.mockRestore();
  });
});
