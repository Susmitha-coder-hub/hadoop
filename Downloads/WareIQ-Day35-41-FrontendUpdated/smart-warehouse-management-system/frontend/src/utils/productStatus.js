export const getProductStockStatus = (product) => {
  const quantity = Number(product?.quantity ?? 0);
  const reorderLevel = Number(product?.reorder_level ?? 0);

  if (quantity <= 0) return "Out of Stock";
  if (product?.status === "Low Stock" || product?.needs_reorder || quantity <= reorderLevel || quantity <= 20) {
    return "Low Stock";
  }
  return "Active";
};

export const getStockBadgeClassName = (status) => {
  if (status === "Out of Stock") return "bg-danger/10 text-danger";
  if (status === "Low Stock") return "bg-warning/10 text-warning";
  return "bg-success/10 text-success";
};
