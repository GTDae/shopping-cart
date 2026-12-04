import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import CartLine from "./CartLine.jsx";
import ProductCard from "./ProductCard.jsx";
import QuantityPicker from "./QuantityPicker.jsx";

const product = { id: 2, title: "T-Shirt", price: 22.3, image: "https://example.com/shirt.png" };

// QuantityPicker is controlled, so it needs a parent holding the value.
function PickerHarness({ start = 1, onChange = () => {}, ...rest }) {
  const [value, setValue] = useState(start);
  return (
    <QuantityPicker
      label="Quantity of T-Shirt"
      value={value}
      onChange={(next) => {
        onChange(next);
        setValue(next);
      }}
      {...rest}
    />
  );
}

const box = () => screen.getByRole("textbox", { name: "Quantity of T-Shirt" });
const less = () => screen.getByRole("button", { name: "One less: Quantity of T-Shirt" });
const more = () => screen.getByRole("button", { name: "One more: Quantity of T-Shirt" });

describe("QuantityPicker", () => {
  it("the plus and minus buttons step the value", async () => {
    const user = userEvent.setup();
    render(<PickerHarness start={2} />);
    await user.click(more());
    await user.click(more());
    expect(box()).toHaveValue("4");
    await user.click(less());
    expect(box()).toHaveValue("3");
  });

  it("minus is disabled at the minimum and plus at the maximum", async () => {
    const user = userEvent.setup();
    render(<PickerHarness start={1} max={2} />);
    expect(less()).toBeDisabled();
    await user.click(more());
    expect(more()).toBeDisabled();
    expect(less()).toBeEnabled();
  });

  it("a typed number is passed up", async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    render(<PickerHarness onChange={onChange} />);
    await user.clear(box());
    await user.type(box(), "12");
    expect(onChange).toHaveBeenLastCalledWith(12);
    expect(box()).toHaveValue("12");
  });

  it("letters and signs are not let into the box", async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    render(<PickerHarness start={3} onChange={onChange} />);
    await user.type(box(), "a-.e");
    expect(box()).toHaveValue("3");
    expect(onChange).not.toHaveBeenCalled();
  });

  it("an empty box is allowed while typing, and the value comes back on leaving", async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    render(<PickerHarness start={5} onChange={onChange} />);
    await user.clear(box());
    expect(box()).toHaveValue("");
    expect(onChange).not.toHaveBeenCalled();
    await user.tab();
    expect(box()).toHaveValue("5");
  });

  it("a number out of range is not passed up, and is put right on leaving", async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    render(<PickerHarness start={5} onChange={onChange} />);
    await user.clear(box());
    await user.type(box(), "0");
    expect(onChange).not.toHaveBeenCalled();
    await user.clear(box());
    await user.type(box(), "100");
    // "1" and "10" are fine on the way there. "100" is over the limit.
    expect(onChange).toHaveBeenLastCalledWith(10);
    await user.tab();
    expect(box()).toHaveValue("10");
  });
});

describe("ProductCard", () => {
  it("shows the title, price and an Add To Cart button", () => {
    render(<ProductCard product={product} inCart={0} onAdd={() => {}} />);
    expect(screen.getByRole("heading", { name: "T-Shirt" })).toBeInTheDocument();
    expect(screen.getByText("$22.30")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Add To Cart: T-Shirt" })).toBeInTheDocument();
  });

  it("adds one by default", async () => {
    const onAdd = vi.fn();
    const user = userEvent.setup();
    render(<ProductCard product={product} inCart={0} onAdd={onAdd} />);
    await user.click(screen.getByRole("button", { name: /Add To Cart/ }));
    expect(onAdd).toHaveBeenCalledWith(2, 1);
  });

  it("adds the chosen quantity, then goes back to 1", async () => {
    const onAdd = vi.fn();
    const user = userEvent.setup();
    render(<ProductCard product={product} inCart={0} onAdd={onAdd} />);
    await user.click(more());
    await user.click(more());
    await user.click(screen.getByRole("button", { name: /Add To Cart/ }));
    expect(onAdd).toHaveBeenCalledWith(2, 3);
    expect(box()).toHaveValue("1");
  });

  it("choosing a quantity adds nothing until the button is pressed", async () => {
    const onAdd = vi.fn();
    const user = userEvent.setup();
    render(<ProductCard product={product} inCart={0} onAdd={onAdd} />);
    await user.click(more());
    expect(onAdd).not.toHaveBeenCalled();
  });

  it("says how many are already in the cart", () => {
    const { rerender } = render(<ProductCard product={product} inCart={0} onAdd={() => {}} />);
    expect(screen.getByRole("status")).toBeEmptyDOMElement();
    rerender(<ProductCard product={product} inCart={4} onAdd={() => {}} />);
    expect(screen.getByRole("status")).toHaveTextContent("4 in your cart");
  });
});

describe("CartLine", () => {
  const line = { product, quantity: 3, lineTotal: 6690 };

  it("shows the product, its quantity and the line total", () => {
    render(<CartLine line={line} onSetQuantity={() => {}} onRemove={() => {}} />);
    expect(screen.getByRole("heading", { name: "T-Shirt" })).toBeInTheDocument();
    expect(screen.getByText("$22.30 each")).toBeInTheDocument();
    expect(box()).toHaveValue("3");
    expect(screen.getByText("$66.90")).toBeInTheDocument();
  });

  it("passes quantity changes and removal up with the product's id", async () => {
    const onSetQuantity = vi.fn();
    const onRemove = vi.fn();
    const user = userEvent.setup();
    render(<CartLine line={line} onSetQuantity={onSetQuantity} onRemove={onRemove} />);
    await user.click(more());
    expect(onSetQuantity).toHaveBeenLastCalledWith(2, 4);
    await user.click(less());
    expect(onSetQuantity).toHaveBeenLastCalledWith(2, 2);
    expect(onRemove).not.toHaveBeenCalled();
    await user.click(screen.getByRole("button", { name: "Remove: T-Shirt" }));
    expect(onRemove).toHaveBeenCalledWith(2);
  });
});
