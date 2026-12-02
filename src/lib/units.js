// Owner: Claude, see PLAN.md section 5
// Helpers that turn Figma pixels into scaled sizes. 1 Figma pixel = var(--u).

// u(352) -> "calc(352 * var(--u))"
export const u = (n) => `calc(${n} * var(--u))`

// Font size that never goes below 12px, so small labels stay readable on small laptops
export const fs = (n) => `max(calc(${n} * var(--u)), 12px)`
