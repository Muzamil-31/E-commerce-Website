export function formatProduct(product) {
  return {
    id: String(product.id),
    title: product.title,
    brand: product.brand || "",
    category: product.category || "",
    thumbnail: product.thumbnail || "",
    price: product.price,
    stock: product.stock,
    rating: product.rating ?? 0,
    discountPercentage: product.discountPercentage ?? 0,
  };
}
