import type { MouseEvent } from "react";

const PICKER_INPUT_TYPES = ["date", "datetime-local"];

/** Opens the native calendar on a click anywhere in the field, not only on its icon. */
export const openDatePickerOnClick = (event: MouseEvent<HTMLInputElement>): void => {
  const input = event.currentTarget;
  if (!PICKER_INPUT_TYPES.includes(input.type) || input.disabled || input.readOnly) {
    return;
  }

  try {
    input.showPicker();
  } catch {
    // Browsers without showPicker() support keep the default icon-only behaviour.
  }
};
