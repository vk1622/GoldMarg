# GOLDMARG

A React storefront and Node/Express API for discovering Bengaluru jewellery shops. The visual identity uses the deep navy, warm ivory, and gold tones and embedded photography from the GOLDMARG presentation.

## Run locally

```bash
npm install
npm run dev
```

Vite serves the site at `http://localhost:5173` and proxies `/api` requests to the Express API at `http://localhost:5000`.

For a production preview, run `npm run build`, then set `NODE_ENV=production` and start the API with `npm start`.

## API

- `GET /api/health` — service status
- `GET /api/products` — listed designs; optional `category`, `area`, and `purity` filters
- `GET /api/shops` — public jeweller profiles
- `GET /api/shops/:id` — one public jeweller profile
- `POST /api/shops` — create a store profile with multipart form data and photos
- `POST /api/enquiries` — submit a product enquiry with `productId`, `name`, and `phone`

New store profiles and uploaded images are saved locally under `server/data/` and `uploads/`. The public store form asks owners to confirm that their submitted business contact details and photos may be displayed. This prototype does not yet include seller authentication, profile editing, moderation, or cloud storage. Enquiries are held in memory and cleared when the server restarts.
