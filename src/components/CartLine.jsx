import { formatCents, toCents } from "../lib/cart.js";
import QuantityPicker from "./QuantityPicker.jsx";
import styles from "./CartLine.module.css";

// One row of the cart. It has no state. The quantity is the cart's, and
// every change goes straight back up.
export default function CartLine({ line, onSetQuantity, onRemove }) {
  const { product, quantity, lineTotal } = line;

  return (
    <li className={styles.line}>
      <div className={styles.picture}>
        <img src={product.image} alt="" loading="lazy" width="80" height="80" />
      </div>
      <div className={styles.what}>
        <h2>{product.title}</h2>
        <p>{formatCents(toCents(product.price))} each</p>
      </div>
      <div className={styles.controls}>
        <QuantityPicker
          value={quantity}
          onChange={(next) => onSetQuantity(product.id, next)}
          label={`Quantity of ${product.title}`}
        />
        <button type="button" className={styles.remove} onClick={() => onRemove(product.id)}>
          Remove<span className="visually-hidden">: {product.title}</span>
        </button>
      </div>
      <p className={styles.total}>{formatCents(lineTotal)}</p>
    </li>
  );
}
