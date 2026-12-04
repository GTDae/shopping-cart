import { Link, useOutletContext } from "react-router";
import { formatCents, toCents } from "../lib/cart.js";
import styles from "./HomePage.module.css";

export default function HomePage() {
  const { products, status } = useOutletContext();

  // The three best rated products. Worked out during the render, not stored.
  const favourites = [...products].sort((a, b) => b.rating - a.rating).slice(0, 3);

  return (
    <>
      <title>Padstal</title>
      <section className={styles.hero}>
        <h1>A little bit of everything.</h1>
        <p>
          A padstal is a South African farm stall: the roadside shop where you stop for biltong and
          leave with a jacket, a hard drive and a ring. This one is a mock shop built to practise
          React, so fill your cart freely. Nothing can be bought.
        </p>
        <Link to="/shop" className="button">
          Browse the shop
        </Link>
      </section>

      {status === "ready" && favourites.length > 0 && (
        <section aria-labelledby="favourites">
          <h2 id="favourites" className={styles.heading}>
            Customer favourites
          </h2>
          <ul className={styles.favourites}>
            {favourites.map((product) => (
              <li key={product.id}>
                <div className={styles.picture}>
                  <img src={product.image} alt="" loading="lazy" width="120" height="120" />
                </div>
                <p className={styles.name}>{product.title}</p>
                <p className={styles.price}>{formatCents(toCents(product.price))}</p>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
