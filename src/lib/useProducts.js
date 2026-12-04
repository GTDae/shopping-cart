import { useEffect, useState } from "react";

export const PRODUCTS_URL = "https://fakestoreapi.com/products";

// Keeps only what the shop uses, and refuses anything that is not a product.
function tidy(items) {
  if (!Array.isArray(items)) throw new Error("The shop sent something unexpected.");
  return items
    .filter((item) => item && item.id != null && typeof item.title === "string" && Number.isFinite(item.price))
    .map((item) => ({
      id: item.id,
      title: item.title,
      price: item.price,
      image: item.image,
      category: item.category ?? "",
      rating: item.rating?.rate ?? 0,
    }));
}

// A custom hook for the product list: the data, whether it is loading, an
// error, and a function to try again. It is called once, in the layout that
// every page shares, so the request is made once and not per page.
export function useProducts() {
  const [products, setProducts] = useState([]);
  const [status, setStatus] = useState("loading"); // "loading", "ready" or "error"
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(1);

  useEffect(() => {
    const controller = new AbortController();

    fetch(PRODUCTS_URL, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error(`The shop answered with an error (${response.status}).`);
        return response.json();
      })
      .then((items) => {
        if (controller.signal.aborted) return;
        setProducts(tidy(items));
        setStatus("ready");
      })
      .catch((problem) => {
        if (problem.name === "AbortError") return;
        setError(problem.message);
        setStatus("error");
      });

    return () => controller.abort();
  }, [attempt]);

  const retry = () => {
    setStatus("loading");
    setAttempt(attempt + 1);
  };

  return { products, status, error, retry };
}
