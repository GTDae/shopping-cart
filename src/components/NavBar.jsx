import { NavLink } from "react-router";
import styles from "./NavBar.module.css";

// Shown on every page. NavLink is React Router's link that knows whether it
// points at the current page, and marks itself with aria-current when it does.
export default function NavBar({ cartCount }) {
  return (
    <header className={styles.bar}>
      <p className={styles.brand}>Padstal</p>
      <nav aria-label="Main">
        <ul>
          <li>
            <NavLink to="/" end>
              Home
            </NavLink>
          </li>
          <li>
            <NavLink to="/shop">Shop</NavLink>
          </li>
          <li>
            <NavLink to="/cart">
              Cart
              {cartCount > 0 && (
                <>
                  {" "}
                  <span className={styles.count} data-testid="cart-count">
                    {cartCount}
                    <span className="visually-hidden"> {cartCount === 1 ? "item" : "items"}</span>
                  </span>
                </>
              )}
            </NavLink>
          </li>
        </ul>
      </nav>
    </header>
  );
}
