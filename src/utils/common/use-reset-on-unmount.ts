import { useEffect } from "react";

/**
 * Runs `reset` when the component leaves the screen. List pages keep their query
 * (search, filters, page) in a global store that outlives the page, while the
 * search box starts empty again, so without this a revisit shows filtered rows
 * under an empty search bar.
 */
export const useResetOnUnmount = (reset: () => void): void => {
  useEffect(() => reset, [reset]);
};
