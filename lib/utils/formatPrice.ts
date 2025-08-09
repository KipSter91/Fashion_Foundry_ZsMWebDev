export function formatPrice(amount: number, currency: string = "EUR") {
  return new Intl.NumberFormat("hu-HU", { style: "currency", currency }).format(
    amount / 100
  );
}
