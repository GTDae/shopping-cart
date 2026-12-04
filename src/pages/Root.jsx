import { useEffect, useRef, useState } from "react";
import { Outlet, useLocation } from "react-router";
import NavBar from "../components/NavBar.jsx";
import { addItem, countItems, removeItem, setItemQuantity } from "../lib/cart.js";
import { loadCart, saveCart } from "../lib/storage.js";
import { useProducts } from "../lib/useProducts.js";
import styles from "./Root.module.css";

// The layout around every page, and the home of everything the pages share.
// The cart and the product list live here because Shop, Cart and the navbar
// all need them: state goes in the closest component above everyone who
// uses it. The pages receive them through the outlet's context.
export default function Root() {
  const [cart, setCart] = useState(loadCart);
  const shop = useProducts();
  const location = useLocation();
  const main = useRef(null);
  const firstRender = useRef(true);

  // Saving to the browser's storage is keeping an outside system in step
  // with state, which is what an Effect is for.
  useEffect(() => {
    saveCart(cart);
  }, [cart]);

  // A normal page load tells a screen reader that a new page has arrived.
  // Client-side routing does not, so on every change of page the focus is
  // moved to the main content by hand. Not on the first render: that one
  // was a real page load.
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    main.current?.focus();
    window.scrollTo(0, 0);
  }, [location.pathname]);

  const context = {
    ...shop,
    cart,
    addToCart: (id, quantity) => setCart((current) => addItem(current, id, quantity)),
    setQuantity: (id, quantity) => setCart((current) => setItemQuantity(current, id, quantity)),
    removeFromCart: (id) => setCart((current) => removeItem(current, id)),
  };

  return (
    <div className={styles.page}>
      <NavBar cartCount={countItems(cart)} />
      <main ref={main} tabIndex={-1} className={styles.main}>
        <Outlet context={context} />
      </main>
      <footer className={styles.footer}>
        <p>
          A mock shop. Nothing here can be bought. Built by GTDae for{" "}
          <a href="https://www.theodinproject.com/">The Odin Project</a>. Products from the{" "}
          <a href="https://fakestoreapi.com/">Fake Store API</a>.
        </p>
      </footer>
    </div>
  );
}
