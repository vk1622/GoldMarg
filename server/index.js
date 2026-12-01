import express from "express";
import multer from "multer";
import { randomUUID } from "node:crypto";
import { mkdir, readFile, rename, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const app = express();
const port = process.env.PORT || 5000;
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const uploadDirectory = path.resolve(__dirname, "../uploads/stores");
const dataDirectory = path.resolve(__dirname, "data");
const storeProfilesFile = path.join(dataDirectory, "stores.json");
const enquiries = [];

await Promise.all([
  mkdir(uploadDirectory, { recursive: true }),
  mkdir(dataDirectory, { recursive: true }),
]);

app.use(express.json({ limit: "10kb" }));
app.use("/uploads", (_request, response, next) => {
  response.setHeader("X-Content-Type-Options", "nosniff");
  next();
}, express.static(path.resolve(__dirname, "../uploads")));

const imageExtensions = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
};

const storeImageUpload = multer({
  storage: multer.diskStorage({
    destination: uploadDirectory,
    filename: (_request, file, callback) => {
      callback(null, `${randomUUID()}${imageExtensions[file.mimetype]}`);
    },
  }),
  limits: {
    fileSize: 8 * 1024 * 1024,
    files: 7,
  },
  fileFilter: (_request, file, callback) => {
    if (!Object.hasOwn(imageExtensions, file.mimetype)) {
      callback(new Error("Upload JPEG, PNG, or WebP images only."));
      return;
    }
    callback(null, true);
  },
});

const asyncHandler = (handler) => (request, response, next) => {
  Promise.resolve(handler(request, response, next)).catch(next);
};

async function readStoreProfiles() {
  try {
    const contents = await readFile(storeProfilesFile, "utf8");
    const profiles = JSON.parse(contents);
    if (!Array.isArray(profiles)) throw new Error("Store profile data must be a JSON array.");
    return profiles;
  } catch (error) {
    if (error.code === "ENOENT") return [];
    throw error;
  }
}

let storeWriteQueue = Promise.resolve();

function saveStoreProfile(profile) {
  const operation = storeWriteQueue.then(async () => {
    const profiles = await readStoreProfiles();
    profiles.unshift(profile);
    const temporaryFile = `${storeProfilesFile}.${randomUUID()}.tmp`;
    try {
      await writeFile(temporaryFile, JSON.stringify(profiles, null, 2), "utf8");
      await rename(temporaryFile, storeProfilesFile);
    } catch (error) {
      try {
        await unlink(temporaryFile);
      } catch (cleanupError) {
        if (cleanupError.code !== "ENOENT") {
          console.error("Could not clean up temporary store data:", cleanupError);
        }
      }
      throw error;
    }
    return profile;
  });
  storeWriteQueue = operation.catch((error) => {
    console.error("Could not save store profile:", error);
  });
  return operation;
}

async function removeUploadedFiles(files) {
  await Promise.all(files.map(async (file) => {
    try {
      await unlink(file.path);
    } catch (error) {
      if (error.code !== "ENOENT") throw error;
    }
  }));
}

function parseStoreImages(request, response, next) {
  storeImageUpload.fields([
    { name: "coverImage", maxCount: 1 },
    { name: "productImages", maxCount: 6 },
  ])(request, response, async (uploadError) => {
    if (!uploadError) {
      next();
      return;
    }

    try {
      await removeUploadedFiles(Object.values(request.files ?? {}).flat());
      next(uploadError);
    } catch (cleanupError) {
      next(cleanupError);
    }
  });
}

const products = [
  {
    id: "gm-101",
    name: "Temple heirloom necklace",
    category: "Necklaces",
    shop: "Lakshmi Gold House",
    area: "Chickpet",
    purity: "22K",
    price: 58400,
    weight: "8.2 g",
    image: "/images/hero-necklace.jpeg",
    tag: "Bestseller",
  },
  {
    id: "gm-102",
    name: "Antique coin pendant",
    category: "Pendants",
    shop: "Raja Jewellers",
    area: "Avenue Road",
    purity: "22K",
    price: 32900,
    weight: "4.6 g",
    image: "/images/gold-detail.jpeg",
    tag: "New arrival",
  },
  {
    id: "gm-103",
    name: "Everyday gold bangles",
    category: "Bangles",
    shop: "Srinivasa Jewels",
    area: "Jayanagar",
    purity: "22K",
    price: 42750,
    weight: "6.1 g",
    image: "/images/hero-necklace.jpeg",
    tag: "Made to order",
  },
  {
    id: "gm-104",
    name: "Diamond halo ring",
    category: "Rings",
    shop: "Meera Gold & Diamonds",
    area: "Chickpet",
    purity: "18K",
    price: 48900,
    weight: "3.4 g",
    image: "/images/gold-detail.jpeg",
    tag: "Verified shop",
  },
  {
    id: "gm-105",
    name: "Floral gold jhumkas",
    category: "Earrings",
    shop: "Lakshmi Gold House",
    area: "Chickpet",
    purity: "22K",
    price: 27600,
    weight: "3.9 g",
    image: "/images/hero-necklace.jpeg",
    tag: "Handcrafted",
  },
  {
    id: "gm-106",
    name: "Classic chain bracelet",
    category: "Bangles",
    shop: "Raja Jewellers",
    area: "Avenue Road",
    purity: "18K",
    price: 19400,
    weight: "2.8 g",
    image: "/images/gold-detail.jpeg",
    tag: "Under ₹20k",
  },
];

const shops = [
  {
    id: "lakshmi-gold-house",
    name: "Lakshmi Gold House",
    area: "Chickpet",
    years: 28,
    description: "Traditional gold craftsmanship and temple-inspired designs, made for generations.",
    categories: ["Necklaces", "Earrings", "Bangles"],
    address: "Chickpet, Bengaluru",
    coverImage: "/images/chickpet-market.jpeg",
    productImages: ["/images/hero-necklace.jpeg"],
    isNew: false,
  },
  {
    id: "raja-jewellers",
    name: "Raja Jewellers",
    area: "Avenue Road",
    years: 34,
    description: "A family jeweller with a thoughtful collection of everyday and occasion pieces.",
    categories: ["Pendants", "Rings", "Bangles"],
    address: "Avenue Road, Bengaluru",
    coverImage: "/images/gold-detail.jpeg",
    productImages: ["/images/hero-necklace.jpeg"],
    isNew: false,
  },
  {
    id: "srinivasa-jewels",
    name: "Srinivasa Jewels",
    area: "Jayanagar",
    years: 19,
    description: "Hand-finished gold designs with custom options for your special moments.",
    categories: ["Necklaces", "Bangles"],
    address: "Jayanagar, Bengaluru",
    coverImage: "/images/chickpet-market.jpeg",
    productImages: ["/images/gold-detail.jpeg"],
    isNew: false,
  },
];

app.get("/api/health", (_request, response) => {
  response.json({ status: "ok" });
});

app.get("/api/products", (request, response) => {
  const { category, area, purity } = request.query;
  const filteredProducts = products.filter((product) => {
    return (
      (!category || product.category === category) &&
      (!area || product.area === area) &&
      (!purity || product.purity === purity)
    );
  });
  response.json(filteredProducts);
});

app.get("/api/shops", asyncHandler(async (_request, response) => {
  const profiles = await readStoreProfiles();
  response.json([...profiles, ...shops]);
}));

app.get("/api/shops/:id", asyncHandler(async (request, response) => {
  const profiles = await readStoreProfiles();
  const shop = [...profiles, ...shops].find((item) => item.id === request.params.id);
  if (!shop) return response.status(404).json({ error: "Store profile not found." });
  return response.json(shop);
}));

app.post(
  "/api/shops",
  parseStoreImages,
  asyncHandler(async (request, response) => {
    const files = Object.values(request.files ?? {}).flat();
    const coverFile = request.files?.coverImage?.[0];
    const productFiles = request.files?.productImages ?? [];
    const { storeName, ownerName, phone, email, address, area, description, yearsOperating } = request.body;
    const normalizedPhone = typeof phone === "string" ? phone.replace(/[\s()-]/g, "") : "";
    let categories;
    let productDetails;
    let validationError = "";

    try {
      categories = JSON.parse(request.body.categories ?? "[]");
      productDetails = JSON.parse(request.body.products ?? "[]");
    } catch {
      validationError = "Check your selected categories and product details.";
    }

    if (
      !validationError &&
      (typeof storeName !== "string" ||
        storeName.trim().length < 2 ||
        storeName.trim().length > 100 ||
        typeof ownerName !== "string" ||
        ownerName.trim().length < 2 ||
        ownerName.trim().length > 100 ||
        !/^\+?\d{10,13}$/.test(normalizedPhone) ||
        typeof email !== "string" ||
        email.length > 160 ||
        (email.trim() !== "" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) ||
        typeof address !== "string" ||
        address.trim().length < 5 ||
        address.trim().length > 300 ||
        typeof area !== "string" ||
        !["Chickpet", "Avenue Road", "Jayanagar", "Commercial Street", "Indiranagar", "Other"].includes(area) ||
        typeof description !== "string" ||
        description.trim().length < 20 ||
        description.trim().length > 1000 ||
        !Number.isInteger(Number(yearsOperating)) ||
        Number(yearsOperating) < 0 ||
        Number(yearsOperating) > 200 ||
        !Array.isArray(categories) ||
        categories.length < 1 ||
        categories.length > 10 ||
        categories.some((category) => typeof category !== "string" || category.length > 50) ||
        !Array.isArray(productDetails) ||
        productDetails.length !== productFiles.length ||
        productDetails.some((product) =>
          typeof product !== "object" ||
          product === null ||
          typeof product.name !== "string" ||
          product.name.trim().length < 2 ||
          product.name.trim().length > 100 ||
          typeof product.price !== "string" ||
          (product.price !== "" && (!/^\d+$/.test(product.price) || Number(product.price) > 1000000000))) ||
        request.body.publicConsent !== "true" ||
        !coverFile ||
        productFiles.length < 1)
    ) {
      validationError = "Complete the required store details and add a cover photo and at least one product photo.";
    }

    if (validationError) {
      await removeUploadedFiles(files);
      return response.status(400).json({ error: validationError });
    }

    const profile = {
      id: randomUUID(),
      name: storeName.trim(),
      ownerName: ownerName.trim(),
      phone: normalizedPhone,
      email: email.trim(),
      address: address.trim(),
      area,
      description: description.trim(),
      years: Number(yearsOperating),
      categories,
      coverImage: `/uploads/stores/${coverFile.filename}`,
      productImages: productFiles.map((file) => `/uploads/stores/${file.filename}`),
      products: productDetails.map((product, index) => ({
        name: product.name.trim(),
        price: product.price === "" ? null : Number(product.price),
        image: `/uploads/stores/${productFiles[index].filename}`,
      })),
      createdAt: new Date().toISOString(),
      isNew: true,
    };

    try {
      await saveStoreProfile(profile);
    } catch (error) {
      try {
        await removeUploadedFiles(files);
      } catch (cleanupError) {
        console.error("Could not clean up store images after a failed save:", cleanupError);
      }
      throw error;
    }

    return response.status(201).json(profile);
  }),
);

app.use((error, request, response, next) => {
  if (error instanceof multer.MulterError) {
    const tooLarge = error.code === "LIMIT_FILE_SIZE";
    return response.status(tooLarge ? 413 : 400).json({
      error: tooLarge ? "Each image must be 8 MB or smaller." : "Too many images were selected.",
    });
  }

  if (error.message === "Upload JPEG, PNG, or WebP images only.") {
    return response.status(400).json({ error: error.message });
  }

  if (request.path.startsWith("/api/")) {
    console.error("Store API request failed:", error);
    return response.status(500).json({ error: "We couldn't complete that store request. Please try again." });
  }
  return next(error);
});

app.post("/api/enquiries", (request, response) => {
  const { productId, name, phone, message = "" } = request.body ?? {};
  const normalizedPhone = typeof phone === "string" ? phone.replace(/[\s()-]/g, "") : "";

  if (
    typeof productId !== "string" ||
    !products.some((product) => product.id === productId) ||
    typeof name !== "string" ||
    name.trim().length < 2 ||
    name.trim().length > 100 ||
    !/^\+?\d{10,13}$/.test(normalizedPhone) ||
    typeof message !== "string" ||
    message.length > 500
  ) {
    return response.status(400).json({ error: "Please provide a name and a valid phone number." });
  }

  const enquiry = {
    id: `enq-${Date.now()}`,
    productId,
    name: name.trim(),
    phone: normalizedPhone,
    message: message.trim(),
    createdAt: new Date().toISOString(),
  };
  enquiries.push(enquiry);
  return response.status(201).json({ id: enquiry.id, message: "Your enquiry has been received." });
});

if (process.env.NODE_ENV === "production") {
  const clientDist = path.resolve(__dirname, "../dist");
  app.use(express.static(clientDist));
  app.get("*", (_request, response) => {
    response.sendFile(path.join(clientDist, "index.html"));
  });
}

app.listen(port, () => {
  console.log(`GOLDMARG API listening on http://localhost:${port}`);
});
