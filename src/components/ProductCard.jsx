import { useState } from "react";
import { formatCents, toCents } from "../lib/cart.js";
import QuantityPicker from "./QuantityPicker.jsx";
import styles from "./ProductCard.module.css";

// One product in the shop. The quantity being chosen is this card's own
// state: nobody else needs it until Add To Cart is pressed, and then it
// goes up to the cart through onAdd.
export default function ProductCard({ product, inCart, onAdd }) {
  const [quantity, setQuantity] = useState(1);

  const handleAdd = () => {
    onAdd(product.id, quantity);
    setQuantity(1);
  };

  return (
    <article className={styles.card}>
      <div className={styles.picture}>
        {/* The title is right below, so the picture adds nothing for a
            screen reader and its alt text is left empty. */}
        <img src={product.image} alt="" loading="lazy" width="200" height="200" />
      </div>
      <h2 className={styles.title}>{product.title}</h2>
      <p className={styles.price}>{formatCents(toCents(product.price))}</p>
      <div className={styles.buy}>
        <QuantityPicker value={quantity} onChange={setQuantity} label={`Quantity of ${product.title}`} />
        <button type="button" className="button" onClick={handleAdd}>
          Add To Cart<span className="visually-hidden">: {product.title}</span>
        </button>
      </div>
      {/* Announced by screen readers when it changes. */}
      <p className={styles.inCart} role="status">
        {inCart > 0 ? `${inCart} in your cart` : ""}
      </p>
    </article>
  );
}
