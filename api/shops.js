import { shops } from "../shared/catalog.js";

export default function handler(request, response) {
  if (request.method === "GET") {
    return response.status(200).json(shops);
  }

  if (request.method === "POST") {
    return response.status(503).json({
      error: "Store registration on Vercel needs connected persistent image and profile storage. Please contact us to list your store.",
    });
  }

  response.setHeader("Allow", "GET, POST");
  return response.status(405).json({ error: "Method not allowed." });
}
