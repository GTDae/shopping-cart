// What a page shows while the products are loading or after a failure.
// Returns null once they are ready, and the page draws itself.
export default function ShopStatus({ status, error, retry }) {
  if (status === "loading") {
    return <p role="status">Loading the products...</p>;
  }

  if (status === "error") {
    return (
      <div role="alert">
        <p>The products could not be loaded. {error}</p>
        <button type="button" className="button" onClick={retry}>
          Try again
        </button>
      </div>
    );
  }

  return null;
}
