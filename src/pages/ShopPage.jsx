import { useOutletContext } from "react-router";
import ProductCard from "../components/ProductCard.jsx";
import ShopStatus from "../components/ShopStatus.jsx";
import styles from "./ShopPage.module.css";

export default function ShopPage() {
  const { products, status, error, retry, cart, addToCart } = useOutletContext();

  return (
    <>
      <title>Shop | Padstal</title>
      <h1>Shop</h1>
      <ShopStatus status={status} error={error} retry={retry} />
      {status === "ready" && (
        <ul className={styles.grid}>
          {products.map((product) => (
            <li key={product.id}>
              <ProductCard product={product} inCart={cart[product.id] ?? 0} onAdd={addToCart} />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
