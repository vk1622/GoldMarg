import { useEffect, useMemo, useState } from "react";
import { products as sampleProducts, shops as sampleShops } from "../shared/catalog.js";

const categories = ["All designs", "Necklaces", "Earrings", "Rings", "Bangles", "Pendants"];

function Icon({ name, size = 18, fill = "none" }) {
  const common = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill,
    stroke: "currentColor",
    strokeWidth: 1.7,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": true,
  };

  const paths = {
    arrow: <><path d="M5 12h14" /><path d="m13 6 6 6-6 6" /></>,
    chevron: <path d="m7 10 5 5 5-5" />,
    heart: <path d="M20.8 8.7c0 4.4-8.8 10-8.8 10S3.2 13.1 3.2 8.7A4.5 4.5 0 0 1 12 6.4a4.5 4.5 0 0 1 8.8 2.3Z" />,
    location: <><path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.4" /></>,
    search: <><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 4.5 4.5" /></>,
    shield: <><path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z" /><path d="m9 12 2 2 4-4" /></>,
    close: <><path d="m18 6-12 12" /><path d="m6 6 12 12" /></>,
    sparkle: <><path d="m12 3 1.6 6.4L20 11l-6.4 1.6L12 19l-1.6-6.4L4 11l6.4-1.6L12 3Z" /><path d="m19 15 .8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15Z" /></>,
  };

  return <svg {...common}>{paths[name]}</svg>;
}

function formatPrice(price) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(price);
}

const storeCategories = [
  "Gold jewellery",
  "Diamond jewellery",
  "Silver jewellery",
  "Bridal jewellery",
  "Custom designs",
  "Repairs & remodelling",
];

function StoreRegistrationModal({ onClose, onCreated }) {
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [coverPreview, setCoverPreview] = useState("");
  const [productPreviews, setProductPreviews] = useState([]);
  const [productFiles, setProductFiles] = useState([]);
  const [productDetails, setProductDetails] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!coverPreview) return undefined;
    return () => URL.revokeObjectURL(coverPreview);
  }, [coverPreview]);

  useEffect(() => {
    return () => productPreviews.forEach((preview) => URL.revokeObjectURL(preview));
  }, [productPreviews]);

  function toggleCategory(category) {
    setSelectedCategories((current) =>
      current.includes(category)
        ? current.filter((item) => item !== category)
        : [...current, category],
    );
  }

  function chooseProductPhotos(event) {
    const files = Array.from(event.target.files ?? []);
    const selectedFiles = files.slice(0, 6);
    setProductFiles(selectedFiles);
    setProductPreviews(selectedFiles.map((file) => URL.createObjectURL(file)));
    setProductDetails(selectedFiles.map(() => ({ name: "", price: "" })));
    setError(files.length > 6 ? "Choose up to 6 product photos." : "");
  }

  function updateProductDetail(index, key, value) {
    setProductDetails((current) =>
      current.map((detail, itemIndex) => itemIndex === index ? { ...detail, [key]: value } : detail),
    );
  }

  async function submitStore(event) {
    event.preventDefault();
    if (selectedCategories.length === 0) {
      setError("Choose at least one jewellery category.");
      return;
    }
    if (productFiles.length === 0 || productDetails.some((product) => product.name.trim().length < 2)) {
      setError("Add at least one product photo and a name for every product.");
      return;
    }

    setSubmitting(true);
    setError("");
    const formData = new FormData(event.currentTarget);
    formData.set("categories", JSON.stringify(selectedCategories));
    formData.set("products", JSON.stringify(productDetails));
    formData.set("publicConsent", formData.has("publicConsent") ? "true" : "false");

    try {
      const response = await fetch("/api/shops", { method: "POST", body: formData });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Your store profile couldn't be created.");
      onCreated(result);
    } catch (submitError) {
      setError(submitError.message);
      setSubmitting(false);
    }
  }

  return (
    <div className="modal-backdrop store-modal-backdrop" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose();
    }}>
      <section className="store-form-modal" role="dialog" aria-modal="true" aria-labelledby="store-form-title">
        <button className="modal-close" onClick={onClose} aria-label="Close store registration"><Icon name="close" /></button>
        <div className="eyebrow"><span /> JOIN THE GOLDMARG DIRECTORY</div>
        <h2 id="store-form-title">Create your <em>store profile.</em></h2>
        <p className="store-form-intro">Tell shoppers what makes your store special. Your profile and photos will be visible to customers.</p>
        <form className="store-registration-form" onSubmit={submitStore}>
          <div className="store-form-grid">
            <label>Store name<input name="storeName" placeholder="e.g. Lakshmi Gold House" minLength="2" maxLength="100" required /></label>
            <label>Owner / contact person<input name="ownerName" placeholder="Your full name" minLength="2" maxLength="100" required /></label>
            <label>Business phone<input name="phone" type="tel" placeholder="+919876543210" pattern="\+?[0-9]{10,13}" title="Enter 10 to 13 digits, with an optional leading +" required /></label>
            <label>Business email <span className="optional">(optional)</span><input name="email" type="email" placeholder="you@yourstore.in" maxLength="160" /></label>
            <label>Area
              <select name="area" defaultValue="" required>
                <option value="" disabled>Select your area</option>
                <option>Chickpet</option>
                <option>Avenue Road</option>
                <option>Jayanagar</option>
                <option>Commercial Street</option>
                <option>Indiranagar</option>
                <option>Other</option>
              </select>
            </label>
            <label>Years in business<input name="yearsOperating" type="number" min="0" max="200" placeholder="e.g. 12" required /></label>
          </div>
          <label>Full store address<input name="address" placeholder="Street address, area, Bengaluru" minLength="5" maxLength="300" required /></label>
          <label>About your store<textarea name="description" rows="3" placeholder="Share your story, specialities, craftsmanship, and what customers can find here…" minLength="20" maxLength="1000" required /></label>

          <fieldset className="store-category-field">
            <legend>What do you specialise in? <span>Select all that apply</span></legend>
            <div className="store-category-options">
              {storeCategories.map((category) => (
                <label key={category} className={selectedCategories.includes(category) ? "category-checked" : ""}>
                  <input type="checkbox" checked={selectedCategories.includes(category)} onChange={() => toggleCategory(category)} />
                  {category}
                </label>
              ))}
            </div>
          </fieldset>

          <div className="store-upload-grid">
            <div className="store-upload-field">
              <label htmlFor="store-cover-photo">Store cover photo <small>JPG, PNG or WebP · up to 8 MB</small></label>
              <input id="store-cover-photo" name="coverImage" type="file" accept="image/jpeg,image/png,image/webp" required onChange={(event) => {
                const file = event.target.files?.[0];
                setCoverPreview(file ? URL.createObjectURL(file) : "");
              }} />
              {coverPreview && <img className="upload-preview cover-preview" src={coverPreview} alt="Store cover preview" />}
            </div>
            <div className="store-upload-field">
              <label htmlFor="store-product-photos">Product photos <small>1–6 images · up to 8 MB each</small></label>
              <input id="store-product-photos" name="productImages" type="file" accept="image/jpeg,image/png,image/webp" multiple required onChange={chooseProductPhotos} />
              {productPreviews.length > 0 && (
                <div className="store-product-entries">
                  {productPreviews.map((preview, index) => (
                    <div className="store-product-entry" key={preview}>
                      <img className="upload-preview" src={preview} alt={`Product ${index + 1} preview`} />
                      <div>
                        <label>Product name<input value={productDetails[index]?.name ?? ""} minLength="2" maxLength="100" placeholder="e.g. Temple gold necklace" required onChange={(event) => updateProductDetail(index, "name", event.target.value)} /></label>
                        <label>Price in ₹ <span className="optional">(optional)</span><input type="number" min="0" max="1000000000" step="1" value={productDetails[index]?.price ?? ""} placeholder="Price on request" onChange={(event) => updateProductDetail(index, "price", event.target.value)} /></label>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <label className="public-consent">
            <input name="publicConsent" type="checkbox" required />
            <span>I confirm these are business details and agree that my store contact details and uploaded photos appear on my public profile.</span>
          </label>
          {error && <p className="form-error" role="alert">{error}</p>}
          <button className="button button-dark submit-button" disabled={submitting}>
            {submitting ? "Creating profile…" : "Create my store profile"} <Icon name="arrow" size={16} />
          </button>
          <small className="store-form-note">Your listing will be added to the GOLDMARG jeweller directory.</small>
        </form>
      </section>
    </div>
  );
}

function StoreProfileModal({ shop, onClose }) {
  const gallery = shop.products?.length
    ? shop.products
    : (shop.productImages?.length ? shop.productImages : [shop.coverImage]).map((image) => ({ image, name: "Featured design" }));
  return (
    <div className="modal-backdrop store-modal-backdrop" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose();
    }}>
      <section className="store-profile-modal" role="dialog" aria-modal="true" aria-labelledby="store-profile-title">
        <button className="modal-close" onClick={onClose} aria-label="Close store profile"><Icon name="close" /></button>
        <img className="store-profile-cover" src={shop.coverImage} alt={`${shop.name} store`} />
        <div className="store-profile-body">
          <div className="store-profile-kicker">{shop.isNew ? "NEW GOLDMARG LISTING" : "LOCAL JEWELLER"} · {shop.years} YEARS IN BUSINESS</div>
          <h2 id="store-profile-title">{shop.name}</h2>
          {shop.ownerName && <p className="store-profile-owner">A local business by {shop.ownerName}</p>}
          <p className="store-profile-location"><Icon name="location" size={15} /> {shop.address || `${shop.area}, Bengaluru`}</p>
          <p className="store-profile-description">{shop.description}</p>
          <div className="store-profile-tags">{(shop.categories ?? []).map((category) => <span key={category}>{category}</span>)}</div>
          <h3>From the store</h3>
          <div className="store-profile-gallery">
            {gallery.map((product, index) => (
              <article className="store-profile-product" key={`${product.image}-${index}`}>
                <img src={product.image} alt={product.name} />
                <div><strong>{product.name}</strong><span>{product.price !== null && product.price !== undefined ? formatPrice(product.price) : "Price on request"}</span></div>
              </article>
            ))}
          </div>
          {(shop.phone || shop.email) && (
            <div className="store-profile-contact">
              {shop.phone && <a className="button button-dark" href={`tel:${shop.phone}`}>Call store</a>}
              {shop.email && <a className="button button-outline" href={`mailto:${shop.email}`}>Email store</a>}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

function App() {
  const [products, setProducts] = useState([]);
  const [shops, setShops] = useState([]);
  const [activeCategory, setActiveCategory] = useState("All designs");
  const [search, setSearch] = useState("");
  const [area, setArea] = useState("All areas");
  const [favorites, setFavorites] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [requestState, setRequestState] = useState("idle");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [catalogNotice, setCatalogNotice] = useState("");
  const [shopsLoading, setShopsLoading] = useState(true);
  const [shopsError, setShopsError] = useState("");
  const [showStoreForm, setShowStoreForm] = useState(false);
  const [selectedShop, setSelectedShop] = useState(null);

  useEffect(() => {
    let active = true;
    fetch("/api/products")
      .then((response) => {
        if (!response.ok) throw new Error("We couldn't load the designs. Please try again.");
        return response.json();
      })
      .then((data) => {
        if (active) {
          setProducts(data);
          setCatalogNotice("");
        }
      })
      .catch((fetchError) => {
        if (active) {
          setProducts(sampleProducts);
          setCatalogNotice(`${fetchError.message} Showing sample designs instead.`);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/shops")
      .then((response) => {
        if (!response.ok) throw new Error("We couldn't load the jeweller directory.");
        return response.json();
      })
      .then((data) => {
        if (active) {
          setShops(data);
          setShopsError("");
        }
      })
      .catch((fetchError) => {
        if (active) {
          setShops(sampleShops);
          setShopsError(`${fetchError.message} Showing sample profiles instead.`);
        }
      })
      .finally(() => {
        if (active) setShopsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const visibleProducts = useMemo(() => {
    const query = search.trim().toLowerCase();
    return products.filter((product) => {
      const matchesCategory = activeCategory === "All designs" || product.category === activeCategory;
      const matchesArea = area === "All areas" || product.area === area;
      const matchesSearch =
        !query ||
        `${product.name} ${product.shop} ${product.category} ${product.area}`.toLowerCase().includes(query);
      return matchesCategory && matchesArea && matchesSearch;
    });
  }, [products, activeCategory, area, search]);

  function toggleFavorite(productId) {
    setFavorites((current) =>
      current.includes(productId)
        ? current.filter((id) => id !== productId)
        : [...current, productId],
    );
  }

  async function submitEnquiry(event) {
    event.preventDefault();
    setRequestState("submitting");
    setError("");
    const formData = new FormData(event.currentTarget);
    try {
      const response = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: selectedProduct.id,
          name: formData.get("name"),
          phone: formData.get("phone"),
          message: formData.get("message"),
        }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Your enquiry couldn't be sent.");
      setRequestState("success");
    } catch (submitError) {
      setError(submitError.message);
      setRequestState("idle");
    }
  }

  function openEnquiry(product) {
    setSelectedProduct(product);
    setRequestState("idle");
    setError("");
  }

  function handleStoreCreated(profile) {
    setShops((current) => [profile, ...current]);
    setShowStoreForm(false);
    setSelectedShop(profile);
  }

  return (
    <>
      <header className="site-header">
        <a className="brand" href="#" aria-label="GOLDMARG home">
          <span className="brand-mark">G</span>
          <span className="brand-name">GOLDMARG<span>.</span></span>
        </a>
        <nav className="main-nav" aria-label="Main navigation">
          <a className="nav-active" href="#discover">Discover</a>
          <a href="#how-it-works">How it works</a>
          <a href="#jewellers">For jewellers</a>
        </nav>
        <div className="header-actions">
          <a className="location-select" href="#discover"><Icon name="location" size={16} /> Bengaluru</a>
          <a className="button button-dark button-small" href="#discover">Explore designs <Icon name="arrow" size={15} /></a>
        </div>
      </header>

      <main>
        <section className="hero">
          <div className="hero-copy">
            <div className="eyebrow eyebrow-gold"><span /> THE CITY, IN GOLD</div>
            <h1>Find the piece<br />that feels <em>like you.</em></h1>
            <p className="hero-description">
              Discover Bengaluru’s independent jewellers, compare every detail, and find your forever piece — all in one place.
            </p>
            <form className="hero-search" onSubmit={(event) => {
              event.preventDefault();
              document.querySelector("#discover")?.scrollIntoView({ behavior: "smooth" });
            }}>
              <Icon name="search" size={20} />
              <input
                aria-label="Search jewellery or shop"
                placeholder="Try “temple necklace” or a shop name"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
              <button type="submit" aria-label="Search designs"><Icon name="arrow" size={19} /></button>
            </form>
            <div className="hero-proof">
              <span className="proof-avatars"><i>L</i><i>R</i><i>S</i></span>
              <span>Independent jewellers, <b>all together.</b></span>
            </div>
          </div>
          <div className="hero-visual">
            <img src="/images/hero-necklace.jpeg" alt="Gold jewellery on deep navy fabric" />
            <div className="image-caption">
              <span>CRAFTED IN BENGALURU</span>
              <b>Tradition, found anew.</b>
            </div>
            <div className="hero-note">
              <span className="note-icon"><Icon name="shield" size={17} /></span>
              <span><b>Shop with confidence</b><small>Verified local jewellers</small></span>
            </div>
            <div className="hero-index">01 <span>/</span> 04</div>
          </div>
          <div className="hero-bottom">
            <span>Every jeweller. Every design. One destination.</span>
            <a href="#discover">SCROLL TO DISCOVER <span>↓</span></a>
          </div>
        </section>

        <section className="trust-strip" aria-label="Marketplace benefits">
          <div><span className="trust-icon"><Icon name="shield" size={20} /></span><span><b>Verified local shops</b><small>Know who you’re buying from</small></span></div>
          <div><span className="trust-icon">₹</span><span><b>Clear price breakdowns</b><small>Gold, making, stones & GST</small></span></div>
          <div><span className="trust-icon"><Icon name="location" size={20} /></span><span><b>Made for Bengaluru</b><small>From Chickpet to your area</small></span></div>
        </section>

        <section className="discover-section section-wrap" id="discover">
          <div className="section-heading">
            <div>
              <div className="eyebrow"><span /> THE COLLECTION</div>
              <h2>Good things are <em>closer.</em></h2>
              <p>One city. A hundred stories in gold. Start with a favourite.</p>
            </div>
            <a className="text-link" href="#jewellers">Meet our jewellers <Icon name="arrow" size={16} /></a>
          </div>

          <div className="category-row" aria-label="Filter by jewellery category">
            {categories.map((category, index) => (
              <button
                className={`category-pill ${activeCategory === category ? "selected" : ""}`}
                key={category}
                onClick={() => setActiveCategory(category)}
              >
                {index !== 0 && <span className={`category-dot category-dot-${index}`} />}
                {category}
              </button>
            ))}
            <label className="area-filter">
              <Icon name="location" size={15} />
              <select aria-label="Filter by area" value={area} onChange={(event) => setArea(event.target.value)}>
                <option>All areas</option>
                <option>Chickpet</option>
                <option>Avenue Road</option>
                <option>Jayanagar</option>
              </select>
              <Icon name="chevron" size={14} />
            </label>
          </div>

          {catalogNotice && <p className="catalog-notice" role="status">{catalogNotice}</p>}
          {error && !selectedProduct && <div className="inline-error" role="alert">{error}</div>}
          {loading ? (
            <div className="empty-state">Finding something beautiful…</div>
          ) : visibleProducts.length ? (
            <div className="product-grid">
              {visibleProducts.map((product, index) => {
                const isFavorite = favorites.includes(product.id);
                return (
                  <article className="product-card" key={product.id}>
                    <button className="product-image" onClick={() => openEnquiry(product)} aria-label={`Enquire about ${product.name}`}>
                      <img className={`product-photo photo-${index % 2}`} src={product.image} alt={product.name} />
                      <span className="product-tag">{product.tag}</span>
                      <span className="view-product">View piece <Icon name="arrow" size={14} /></span>
                    </button>
                    <div className="product-details">
                      <div className="product-topline"><span>{product.category} · {product.purity} gold</span>
                        <button
                          className={`favorite-button ${isFavorite ? "is-favorite" : ""}`}
                          aria-label={isFavorite ? "Remove from favourites" : "Add to favourites"}
                          aria-pressed={isFavorite}
                          onClick={() => toggleFavorite(product.id)}
                        >
                          <Icon name="heart" size={19} fill={isFavorite ? "currentColor" : "none"} />
                        </button>
                      </div>
                      <h3>{product.name}</h3>
                      <div className="product-shop"><span>{product.shop}</span><span><Icon name="location" size={13} /> {product.area}</span></div>
                      <div className="product-price"><b>{formatPrice(product.price)}</b><button onClick={() => openEnquiry(product)}>Enquire <Icon name="arrow" size={14} /></button></div>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="empty-state">No designs match those filters. Try another category or area.</div>
          )}
          <a className="button button-outline view-all" href="#discover" onClick={() => { setActiveCategory("All designs"); setArea("All areas"); setSearch(""); }}>
            Explore all designs <Icon name="arrow" size={16} />
          </a>
        </section>

        <section className="story-section" id="how-it-works">
          <div className="story-image">
            <img src="/images/chickpet-market.jpeg" alt="A golden-hour view over Bengaluru's Chickpet jewellery market" />
            <div className="story-image-label"><span>OUR FIRST NEIGHBOURHOOD</span><b>Chickpet, Bengaluru</b></div>
          </div>
          <div className="story-copy">
            <div className="eyebrow eyebrow-gold"><span /> THE GOLDMARG WAY</div>
            <h2>Less shop-hopping.<br /><em>More falling in love.</em></h2>
            <p>We bring the lanes of Bengaluru’s jewellery district to your fingertips — with the makers, the craftsmanship, and the details all in one place.</p>
            <div className="story-points">
              <div><span>01</span><p><b>Explore with intention</b><small>Filter by design, budget, purity and neighbourhood.</small></p></div>
              <div><span>02</span><p><b>Compare with clarity</b><small>See the gold weight, making charges and more.</small></p></div>
              <div><span>03</span><p><b>Visit with confidence</b><small>Connect directly with a verified local jeweller.</small></p></div>
            </div>
            <a className="button button-gold" href="#discover">Find your design <Icon name="arrow" size={16} /></a>
          </div>
        </section>

        <section className="transparency-section section-wrap">
          <div className="transparency-copy">
            <div className="eyebrow"><span /> EVERY DETAIL, OUT IN THE OPEN</div>
            <h2>Beautiful things.<br /><em>Clear numbers.</em></h2>
            <p>Good jewellery deserves a price you can understand. Compare itemised quotations before you step into the showroom.</p>
            <ul>
              <li><span>✓</span> Gold weight and current rate</li>
              <li><span>✓</span> Making charges and stone value</li>
              <li><span>✓</span> GST shown separately</li>
            </ul>
          </div>
          <div className="transparency-visual">
            <img src="/images/price-transparency.jpeg" alt="Jewellery quotation shown on a mobile phone" />
            <div className="price-card">
              <div className="price-card-head"><span>SAMPLE · 22K GOLD</span><span className="live-dot">ILLUSTRATIVE</span></div>
              <div className="price-line"><span>Gold · 8.2 g</span><b>₹48,790</b></div>
              <div className="price-line"><span>Making charges</span><b>₹5,200</b></div>
              <div className="price-line"><span>GST</span><b>₹1,755</b></div>
              <div className="price-total"><span>Estimated total</span><b>₹55,745</b></div>
              <small>Final price confirmed in store · No obligation</small>
            </div>
          </div>
        </section>

        <section className="jewellers-section" id="jewellers">
          <div className="jewellers-inner">
            <div className="jeweller-copy">
              <div className="eyebrow eyebrow-gold"><span /> FOR THE MAKERS</div>
              <h2>Your craft deserves<br /><em>a bigger audience.</em></h2>
              <p>Bring your designs online, meet customers beyond walk-ins, and grow at your own pace.</p>
              <button className="button button-gold" onClick={() => setShowStoreForm(true)}>List your store <Icon name="arrow" size={16} /></button>
              <div className="plan-note"><span>START FREE</span> · Upgrade only when you grow</div>
            </div>
            <div className="jeweller-visual">
              <img src="/images/retailer-dashboard.jpeg" alt="Jeweller analytics and product dashboard" />
              <div className="dashboard-stat"><span className="stat-trend">↗ 24%</span><small>Design enquiries</small><b>128 <span>this month</span></b><div className="stat-bars"><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /></div></div>
              <span className="dashboard-badge"><Icon name="sparkle" size={15} /> Your craft, discovered</span>
            </div>
          </div>
        </section>

        <section className="store-directory section-wrap" id="directory">
          <div className="section-heading">
            <div>
              <div className="eyebrow"><span /> LOCAL CRAFT, CLOSE TO HOME</div>
              <h2>Meet your <em>neighbourhood jewellers.</em></h2>
              <p>Explore the people, stories, and specialities behind each store.</p>
            </div>
            <button className="button button-outline directory-cta" onClick={() => setShowStoreForm(true)}>
              List your store <Icon name="arrow" size={15} />
            </button>
          </div>
          {shopsError && <p className="catalog-notice" role="status">{shopsError}</p>}
          {shopsLoading ? (
            <div className="empty-state">Loading local jewellers…</div>
          ) : (
            <div className="store-listing-grid">
              {shops.map((shop) => (
                <button className="store-listing-card" key={shop.id} onClick={() => setSelectedShop(shop)}>
                  <img src={shop.coverImage} alt={`${shop.name} profile cover`} />
                  <span className="store-listing-content">
                    <span className="store-listing-meta">{shop.isNew ? "NEW LISTING" : "BENGALURU · LOCAL CRAFT"}</span>
                    <strong>{shop.name}</strong>
                    <span className="store-listing-area"><Icon name="location" size={13} /> {shop.area} · {shop.years} years</span>
                    <span className="store-listing-description">{shop.description}</span>
                    <span className="store-listing-link">View store profile <Icon name="arrow" size={14} /></span>
                  </span>
                </button>
              ))}
            </div>
          )}
        </section>

        <section className="plans-section section-wrap" id="plans">
          <div className="plans-heading">
            <div className="eyebrow"><span /> GROW AT YOUR OWN PACE</div>
            <h2>Small start. <em>Big possibilities.</em></h2>
            <p>Simple plans that grow with your jewellery business.</p>
          </div>
          <div className="plans-grid">
            <article className="plan-card">
              <span className="plan-name">FREE</span>
              <p className="plan-price">₹0 <small>/ month</small></p>
              <p className="plan-limit">5 products listed</p>
              <a href="mailto:hello@goldmarg.in?subject=GOLDMARG%20Free%20plan">Get started <Icon name="arrow" size={14} /></a>
            </article>
            <article className="plan-card">
              <span className="plan-name">SILVER</span>
              <p className="plan-price">₹499 <small>/ month</small></p>
              <p className="plan-limit">50 products listed</p>
              <a href="mailto:hello@goldmarg.in?subject=GOLDMARG%20Silver%20plan">Choose Silver <Icon name="arrow" size={14} /></a>
            </article>
            <article className="plan-card plan-featured">
              <span className="plan-popular">MOST POPULAR</span>
              <span className="plan-name">GOLD</span>
              <p className="plan-price">₹999 <small>/ month</small></p>
              <p className="plan-limit">200 products + priority placement</p>
              <a href="mailto:hello@goldmarg.in?subject=GOLDMARG%20Gold%20plan">Choose Gold <Icon name="arrow" size={14} /></a>
            </article>
            <article className="plan-card">
              <span className="plan-name">PLATINUM</span>
              <p className="plan-price">₹1,999 <small>/ month</small></p>
              <p className="plan-limit">Higher limits + premium placement</p>
              <a href="mailto:hello@goldmarg.in?subject=GOLDMARG%20Platinum%20plan">Choose Platinum <Icon name="arrow" size={14} /></a>
            </article>
          </div>
        </section>

        <section className="final-cta">
          <div className="eyebrow"><span /> YOUR NEXT FAVOURITE IS OUT THERE</div>
          <h2>Let’s find it <em>together.</em></h2>
          <p>Made for the city. Rooted in craft. Ready when you are.</p>
          <a className="button button-dark" href="#discover">Explore Bengaluru <Icon name="arrow" size={16} /></a>
        </section>
      </main>

      <footer className="site-footer">
        <a className="brand footer-brand" href="#"><span className="brand-mark">G</span><span className="brand-name">GOLDMARG<span>.</span></span></a>
        <span>Every jeweller. Every design. One destination.</span>
        <span className="footer-city"><Icon name="location" size={14} /> Bengaluru, India</span>
        <small>© 2025 GOLDMARG</small>
      </footer>

      {selectedProduct && (
        <div className="modal-backdrop" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setSelectedProduct(null);
        }}>
          <section className="enquiry-modal" role="dialog" aria-modal="true" aria-labelledby="enquiry-title">
            <button className="modal-close" onClick={() => setSelectedProduct(null)} aria-label="Close enquiry"><Icon name="close" /></button>
            {requestState === "success" ? (
              <div className="success-panel">
                <span className="success-icon"><Icon name="shield" size={24} /></span>
                <div className="eyebrow"><span /> ENQUIRY SENT</div>
                <h2>Lovely choice.</h2>
                <p>{selectedProduct.shop} will be in touch with you soon about the {selectedProduct.name.toLowerCase()}.</p>
                <button className="button button-dark" onClick={() => setSelectedProduct(null)}>Back to exploring <Icon name="arrow" size={15} /></button>
              </div>
            ) : (
              <>
                <div className="eyebrow"><span /> CONNECT WITH THE JEWELLER</div>
                <h2 id="enquiry-title">Ask about this <em>piece.</em></h2>
                <p className="modal-product-name">{selectedProduct.name} <span>·</span> {selectedProduct.shop}</p>
                <form className="enquiry-form" onSubmit={submitEnquiry}>
                  <label>Your name<input name="name" autoComplete="name" placeholder="How should we address you?" minLength="2" maxLength="100" required /></label>
                  <label>Phone number<input name="phone" type="tel" autoComplete="tel" placeholder="+91 98765 43210" required /></label>
                  <label>Anything you’d like to know? <span className="optional">(optional)</span><textarea name="message" rows="3" maxLength="500" placeholder="Ask about customisation, availability, or a store visit…" /></label>
                  {error && <p className="form-error" role="alert">{error}</p>}
                  <button className="button button-dark submit-button" disabled={requestState === "submitting"}>
                    {requestState === "submitting" ? "Sending…" : "Send enquiry"} <Icon name="arrow" size={16} />
                  </button>
                  <small>Your details are shared only with this jeweller.</small>
                </form>
              </>
            )}
          </section>
        </div>
      )}
      {showStoreForm && (
        <StoreRegistrationModal onClose={() => setShowStoreForm(false)} onCreated={handleStoreCreated} />
      )}
      {selectedShop && (
        <StoreProfileModal shop={selectedShop} onClose={() => setSelectedShop(null)} />
      )}
    </>
  );
}

export default App;
