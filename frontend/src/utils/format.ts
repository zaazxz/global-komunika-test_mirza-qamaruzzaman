export function formatRupiah(amount: number): string {
  return `Rp ${amount.toLocaleString("id-ID")}`;
}

export function getStockBadge(stock: number): {
  label: string;
  variant: "green" | "amber" | "red";
} {
  if (stock <= 0) {
    return { label: "Stok habis", variant: "red" };
  }
  if (stock <= 3) {
    return { label: `Sisa ${stock}`, variant: "amber" };
  }
  return { label: `Stok ${stock}`, variant: "green" };
}

