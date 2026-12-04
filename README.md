# Padstal

A mock shop with a working cart. Nothing can be bought. Built for [The Odin Project](https://www.theodinproject.com/lessons/node-path-react-new-shopping-cart)'s React course.

![The Padstal shop home page with three featured products](docs/screenshot.jpg)

**Live:** https://gtdae.github.io/shopping-cart/

## What it does

- Three pages, home, shop and cart, with a navbar on all of them. The pages change without the browser reloading.
- The shop fetches its products from the [Fake Store API](https://fakestoreapi.com/). Each card has a quantity you can type, minus and plus buttons, and Add To Cart.
- The Cart link in the navbar shows how many items are in the cart and changes the moment the cart does.
- The cart page lists each product with its quantity, lets you change or remove it, and shows line totals and a total. There is no checkout.
- The cart is kept in the browser, so it survives a refresh.
- Loading and failure are both shown, with a Try again button.

## How it is built

- `src/routes.jsx` lists the routes. `src/pages/Root.jsx` is the layout around every page. It holds the cart and the product list, because the shop, the cart and the navbar all need them, and passes them to the pages through React Router's outlet context.
- `src/lib/cart.js` is the cart logic with no React in it. Every function returns a new cart. Totals are added up in whole cents.
- `src/lib/useProducts.js` is a custom hook for the fetch.
- `src/components/QuantityPicker.jsx` is used in both the shop and the cart.
- Each component has its own CSS Module.
- Focus moves to the main content on a change of page and each page sets the tab title, because client-side routing does not tell a screen reader that the page changed.

## Deploying to GitHub Pages

GitHub Pages only knows about files. Ask it for `/shopping-cart/shop` and there is no such file. The build copies `index.html` to `404.html`, which Pages serves for any address it cannot find, so the app loads and React Router shows the right page. The router is given `/shopping-cart` as its base.

## Run it

```
npm install
npm run dev
npm test
```

46 tests with Vitest and React Testing Library. The tests never call the real API.
