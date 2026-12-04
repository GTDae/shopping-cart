import { useId, useState } from "react";
import { MAX_QUANTITY } from "../lib/cart.js";
import styles from "./QuantityPicker.module.css";

// A number you can type, with minus and plus buttons beside it.
// The number itself belongs to the parent (value and onChange). What this
// component keeps is the text in the box, because while someone is typing
// the box can hold things that are not yet a valid quantity, like nothing
// at all between deleting "1" and typing "12".
export default function QuantityPicker({ value, onChange, label, min = 1, max = MAX_QUANTITY }) {
  const id = useId();
  const [text, setText] = useState(String(value));
  const [lastValue, setLastValue] = useState(value);

  // When the parent's value changes (a button press, or a reset after
  // adding to the cart), the box follows. Setting state during a render
  // like this is React's own recommended way to follow a prop, in place of
  // an Effect.
  if (value !== lastValue) {
    setLastValue(value);
    setText(String(value));
  }

  const handleType = (event) => {
    const typed = event.target.value;
    // Digits only. Anything else is not let into the box.
    if (!/^\d*$/.test(typed)) return;
    setText(typed);

    const number = Number(typed);
    if (typed !== "" && number >= min && number <= max) onChange(number);
  };

  // Leaving the box with something invalid in it puts the real value back.
  const handleBlur = () => setText(String(value));

  return (
    <div className={styles.picker}>
      <label htmlFor={id} className="visually-hidden">
        {label}
      </label>
      <button
        type="button"
        onClick={() => onChange(value - 1)}
        disabled={value <= min}
        aria-label={`One less: ${label}`}
      >
        −
      </button>
      <input
        id={id}
        type="text"
        inputMode="numeric"
        autoComplete="off"
        value={text}
        onChange={handleType}
        onBlur={handleBlur}
      />
      <button
        type="button"
        onClick={() => onChange(value + 1)}
        disabled={value >= max}
        aria-label={`One more: ${label}`}
      >
        +
      </button>
    </div>
  );
}
