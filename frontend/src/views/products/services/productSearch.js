export function filterProducts(products, keyword) {
  const q = keyword.toLowerCase();

  return products.filter(p => {
    return (
      p.name?.toLowerCase().includes(q) ||
      p.category?.toLowerCase().includes(q) ||
      p.status?.toLowerCase().includes(q)
    );
  });
}