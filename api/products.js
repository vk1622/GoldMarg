import { products } from "../shared/catalog.js";

export default function handler(request, response) {
  if (request.method !== "GET") {
    response.setHeader("Allow", "GET");
    return response.status(405).json({ error: "Method not allowed." });
  }

  const { category, area, purity } = request.query;
  const filteredProducts = products.filter((product) =>
    (!category || product.category === category) &&
    (!area || product.area === area) &&
    (!purity || product.purity === purity),
  );
  return response.status(200).json(filteredProducts);
}
