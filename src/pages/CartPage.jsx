import { Link, useOutletContext } from "react-router";
import CartLine from "../components/CartLine.jsx";
import ShopStatus from "../components/ShopStatus.jsx";
import { cartLines, cartTotal, countItems, formatCents } from "../lib/cart.js";
import styles from "./CartPage.module.css";

export default function CartPage() {
  const { products, status, error, retry, cart, setQuantity, removeFromCart } = useOutletContext();

  // Lines and totals are worked out from the cart and the products on every
  // render. Neither is stored, so they can never disagree with the cart.
  const lines = cartLines(cart, products);
  const count = countItems(cart);

  return (
    <>
      <title>Cart | Padstal</title>
      <h1>Your cart</h1>

      {count === 0 ? (
        <div className={styles.empty}>
          <p>Your cart is empty.</p>
          <Link to="/shop" className="button">
            Go to the shop
          </Link>
        </div>
      ) : (
        <>
          <ShopStatus status={status} error={error} retry={retry} />
          {status === "ready" && (
            <>
              <ul className={styles.lines}>
                {lines.map((line) => (
                  <CartLine
                    key={line.product.id}
                    line={line}
                    onSetQuantity={setQuantity}
                    onRemove={removeFromCart}
                  />
                ))}
              </ul>
              <div className={styles.summary}>
                <p className={styles.total}>
                  Total for {count} {count === 1 ? "item" : "items"}:{" "}
                  <strong data-testid="cart-total">{formatCents(cartTotal(lines))}</strong>
                </p>
                <p className={styles.note}>This is a mock shop, so there is no checkout.</p>
                <Link to="/shop" className="button quiet">
                  Keep shopping
                </Link>
              </div>
            </>
          )}
        </>
      )}
    </>
  );
}
