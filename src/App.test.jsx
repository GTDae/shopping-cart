// The whole app, driven the way a visitor would, through the real routes.
// React Router itself is not what is being tested here. The questions are
// about this app: does the navbar count follow the cart, does the cart page
// show what was added in the shop, and so on.
import { StrictMode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import routes from "./routes.jsx";

const api = [
  { id: 1, title: "Backpack", price: 109.95, image: "https://example.com/1.png", category: "bags", rating: { rate: 3.9 } },
  { id: 2, title: "T-Shirt", price: 22.3, image: "https://example.com/2.png", category: "clothing", rating: { rate: 4.1 } },
  { id: 3, title: "Jacket", price: 55.99, image: "https://example.com/3.png", category: "clothing", rating: { rate: 4.7 } },
  { id: 4, title: "Ring", price: 168, image: "https://example.com/4.png", category: "jewellery", rating: { rate: 2.1 } },
];
const ok = (body) => ({ ok: true, status: 200, json: async () => body });

function visit(path, { strict = false } = {}) {
  const router = createMemoryRouter(routes, { initialEntries: [path] });
  const app = <RouterProvider router={router} />;
  const view = render(strict ? <StrictMode>{app}</StrictMode> : app);
  return { router, user: userEvent.setup(), ...view };
}

const nav = () => screen.getByRole("navigation", { name: "Main" });
const navLink = (name) => within(nav()).getByRole("link", { name });
const cartCount = () => screen.queryByTestId("cart-count")?.textContent ?? null;
const card = (title) => screen.getByRole("heading", { name: title }).closest("article");
const cartRow = (title) => screen.getByRole("heading", { name: title }).closest("li");
const add = (user, title) => user.click(screen.getByRole("button", { name: `Add To Cart: ${title}` }));

let errors;
beforeEach(() => {
  localStorage.clear();
  window.scrollTo = vi.fn();
  errors = vi.spyOn(console, "error").mockImplementation(() => {});
  vi.stubGlobal("fetch", vi.fn(async () => ok(api)));
});
afterEach(() => {
  expect(errors).not.toHaveBeenCalled();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("navigation", () => {
  it("the navbar with all three links is on every page", async () => {
    for (const path of ["/", "/shop", "/cart"]) {
      const { unmount } = visit(path);
      for (const name of ["Home", "Shop", /^Cart/]) expect(navLink(name)).toBeInTheDocument();
      unmount();
    }
  });

  it("the links lead to the three pages and mark the current one", async () => {
    const { user } = visit("/");
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("A little bit of everything.");
    expect(navLink("Home")).toHaveAttribute("aria-current", "page");

    await user.click(navLink("Shop"));
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Shop");
    expect(navLink("Shop")).toHaveAttribute("aria-current", "page");
    expect(navLink("Home")).not.toHaveAttribute("aria-current");

    await user.click(navLink(/^Cart/));
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Your cart");
  });

  it("each page sets the tab title", async () => {
    const { user } = visit("/shop");
    expect(document.title).toBe("Shop | Padstal");
    await user.click(navLink(/^Cart/));
    expect(document.title).toBe("Cart | Padstal");
  });

  it("moves focus to the main content on a change of page, but not on first load", async () => {
    const { user } = visit("/");
    expect(screen.getByRole("main")).not.toHaveFocus();
    await user.click(navLink("Shop"));
    expect(screen.getByRole("main")).toHaveFocus();
  });

  it("an unknown address shows the not found page with a way home", () => {
    visit("/biltong");
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("There is no such page.");
    expect(screen.getByRole("link", { name: "Back to the home page" })).toHaveAttribute("href", "/");
  });
});

describe("home page", () => {
  it("shows the three best rated products once they load", async () => {
    visit("/");
    const favourites = await screen.findByRole("region", { name: "Customer favourites" });
    expect(within(favourites).getAllByRole("listitem").map((li) => li.querySelector("p").textContent)).toEqual([
      "Jacket",
      "T-Shirt",
      "Backpack",
    ]);
  });

  it("has a link into the shop", async () => {
    const { user } = visit("/");
    await user.click(screen.getByRole("link", { name: "Browse the shop" }));
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Shop");
  });
});

describe("shop page", () => {
  it("shows loading, then a card per product from the API", async () => {
    visit("/shop");
    expect(screen.getByRole("status")).toHaveTextContent("Loading the products...");
    await screen.findByRole("heading", { name: "Backpack" });
    expect(screen.getAllByRole("article")).toHaveLength(4);
    expect(within(card("Ring")).getByText("$168.00")).toBeInTheDocument();
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  it("the navbar shows no count for an empty cart, then counts items as they are added", async () => {
    const { user } = visit("/shop");
    await screen.findByRole("heading", { name: "Backpack" });
    expect(cartCount()).toBeNull();

    await add(user, "Backpack");
    expect(cartCount()).toBe("1 item");

    await user.click(within(card("Jacket")).getByRole("button", { name: /One more/ }));
    await user.click(within(card("Jacket")).getByRole("button", { name: /One more/ }));
    expect(cartCount()).toBe("1 item"); // choosing is not adding
    await add(user, "Jacket");
    expect(cartCount()).toBe("4 items");

    await add(user, "Backpack");
    expect(cartCount()).toBe("5 items");
    expect(within(card("Backpack")).getByRole("status")).toHaveTextContent("2 in your cart");
  });

  it("a typed quantity is what gets added", async () => {
    const { user } = visit("/shop");
    await screen.findByRole("heading", { name: "Ring" });
    const box = within(card("Ring")).getByRole("textbox");
    await user.clear(box);
    await user.type(box, "12");
    await add(user, "Ring");
    expect(cartCount()).toBe("12 items");
  });

  it("says so when the products cannot be loaded, and Try again recovers", async () => {
    fetch.mockImplementationOnce(async () => ({ ok: false, status: 503, json: async () => ({}) }));
    const { user } = visit("/shop");
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "The products could not be loaded. The shop answered with an error (503).",
    );
    await user.click(screen.getByRole("button", { name: "Try again" }));
    await screen.findByRole("heading", { name: "Backpack" });
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("ignores things in the API's answer that are not products", async () => {
    fetch.mockImplementationOnce(async () => ok([...api, null, { id: 9 }, { id: 10, title: "No price" }]));
    visit("/shop");
    await screen.findByRole("heading", { name: "Backpack" });
    expect(screen.getAllByRole("article")).toHaveLength(4);
  });
});

describe("cart page", () => {
  it("says the cart is empty and links to the shop", async () => {
    const { user } = visit("/cart");
    expect(screen.getByText("Your cart is empty.")).toBeInTheDocument();
    await user.click(screen.getByRole("link", { name: "Go to the shop" }));
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Shop");
  });

  // Fill the cart in the shop, then walk to the cart page.
  async function shopThenCart() {
    const view = visit("/shop");
    await screen.findByRole("heading", { name: "Backpack" });
    await add(view.user, "Backpack");
    await view.user.click(within(card("T-Shirt")).getByRole("button", { name: /One more/ }));
    await view.user.click(within(card("T-Shirt")).getByRole("button", { name: /One more/ }));
    await add(view.user, "T-Shirt");
    await view.user.click(navLink(/^Cart/));
    return view;
  }

  it("shows what was added in the shop, with quantities, line totals and a total", async () => {
    await shopThenCart();
    expect(screen.getAllByRole("listitem").filter((li) => li.querySelector("h2"))).toHaveLength(2);
    expect(within(cartRow("Backpack")).getByRole("textbox")).toHaveValue("1");
    expect(within(cartRow("T-Shirt")).getByRole("textbox")).toHaveValue("3");
    expect(within(cartRow("T-Shirt")).getByText("$66.90")).toBeInTheDocument();
    expect(screen.getByTestId("cart-total")).toHaveTextContent("$176.85");
    expect(screen.getByText(/Total for 4 items/)).toBeInTheDocument();
  });

  it("changing a quantity updates the line, the total and the navbar together", async () => {
    const { user } = await shopThenCart();
    await user.click(within(cartRow("Backpack")).getByRole("button", { name: /One more/ }));
    expect(within(cartRow("Backpack")).getByText("$219.90")).toBeInTheDocument();
    expect(screen.getByTestId("cart-total")).toHaveTextContent("$286.80");
    expect(cartCount()).toBe("5 items");

    await user.click(within(cartRow("T-Shirt")).getByRole("button", { name: /One less/ }));
    expect(screen.getByTestId("cart-total")).toHaveTextContent("$264.50");
    expect(cartCount()).toBe("4 items");
  });

  it("Remove takes the product out, and removing the last one empties the cart", async () => {
    const { user } = await shopThenCart();
    await user.click(screen.getByRole("button", { name: "Remove: T-Shirt" }));
    expect(screen.queryByRole("heading", { name: "T-Shirt" })).not.toBeInTheDocument();
    expect(cartCount()).toBe("1 item");
    expect(screen.getByText(/Total for 1 item:/)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Remove: Backpack" }));
    expect(screen.getByText("Your cart is empty.")).toBeInTheDocument();
    expect(cartCount()).toBeNull();
  });

  it("the cart survives a visit to another page and back", async () => {
    const { user } = await shopThenCart();
    await user.click(navLink("Home"));
    expect(cartCount()).toBe("4 items");
    await user.click(navLink(/^Cart/));
    expect(screen.getByTestId("cart-total")).toHaveTextContent("$176.85");
  });

  it("the cart is remembered across visits", async () => {
    const first = await shopThenCart();
    first.unmount();
    visit("/cart");
    expect(cartCount()).toBe("4 items");
    expect(await screen.findByTestId("cart-total")).toHaveTextContent("$176.85");
  });
});

describe("under StrictMode", () => {
  it("adding once adds once", async () => {
    const { user } = visit("/shop", { strict: true });
    await screen.findByRole("heading", { name: "Backpack" });
    await add(user, "Backpack");
    expect(cartCount()).toBe("1 item");
    expect(JSON.parse(localStorage.getItem("padstal-cart"))).toEqual({ 1: 1 });
  });
});
