export const state = {
  args: [] as readonly unknown[],
  // Lookups miss for removed or unknown item ids.
  items: Object.create(null) as Record<number, readonly unknown[] | undefined>,
}
