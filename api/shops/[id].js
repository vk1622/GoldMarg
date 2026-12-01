import { shops } from "../../shared/catalog.js";

export default function handler(request, response) {
  if (request.method !== "GET") {
    response.setHeader("Allow", "GET");
    return response.status(405).json({ error: "Method not allowed." });
  }

  const shop = shops.find((item) => item.id === request.query.id);
  if (!shop) return response.status(404).json({ error: "Store profile not found." });
  return response.status(200).json(shop);
}
