import { useEffect, useMemo, useState, type MouseEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Check,
  ChevronDown,
  Flame,
  Menu,
  Minus,
  Moon,
  Plus,
  ShoppingBag,
  X,
} from "lucide-react";
import { products, type Product } from "./data/products";
import { media } from "./media";

type CartLine = { productId: string; size: string; quantity: number };
const sizeOptions = ["XS", "S", "M", "L", "XL", "XXL"];
const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

type PageRoute = "home" | "collection" | "house" | "details";
const pageTitles: Record<PageRoute, string> = {
  home: "Raven & Roses — House of the Uncommon",
  collection: "The Collection | Raven & Roses",
  house: "Our House | Raven & Roses",
  details: "The Details | Raven & Roses",
};
const pageIntros: Record<Exclude<PageRoute, "home">, { eyebrow: string; description: string }> = {
  collection: { eyebrow: "THE HOUSE EDIT · 008", description: "Four signature tees and four new layers, united by a mark made to be kept." },
  house: { eyebrow: "THE HOUSE OF THE UNCOMMON", description: "A little shadow. A little petal. A house for those who make their own way." },
  details: { eyebrow: "THE EMBLEM · THREAD BY THREAD", description: "A mark with meaning — in silhouette, stitch, and the cloth it lives upon." },
};

function routeHref(path: string): string {
  const cleanPath = path.replace(/^\/+/, "");
  return `${import.meta.env.BASE_URL}${cleanPath}`;
}

function pageForPath(pathname: string): PageRoute {
  const basePath = new URL(import.meta.env.BASE_URL, window.location.origin).pathname.replace(/\/+$/, "");
  const fullPath = pathname.replace(/\/+$/, "") || "/";
  const path = (basePath && fullPath.startsWith(basePath) ? fullPath.slice(basePath.length) : fullPath) || "/";
  if (path === "/collection") return "collection";
  if (path === "/house") return "house";
  if (path === "/details") return "details";
  return "home";
}

function readSavedCart(): CartLine[] {
  try {
    const saved = window.localStorage.getItem("raven-roses-cart");
    return saved ? (JSON.parse(saved) as CartLine[]) : [];
  } catch {
    return [];
  }
}

function readSavedTheme(): boolean {
  try {
    return window.localStorage.getItem("raven-roses-theme") === "oxblood";
  } catch {
    return false;
  }
}

function App() {
  const [pathname, setPathname] = useState(window.location.pathname);
  const page = pageForPath(pathname);
  const [cart, setCart] = useState<CartLine[]>(readSavedCart);
  const [roseTheme, setRoseTheme] = useState(readSavedTheme);
  const [cartOpen, setCartOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [category, setCategory] = useState("All pieces");
  const [color, setColor] = useState("All shades");
  const [size, setSize] = useState("All sizes");
  const [availableOnly, setAvailableOnly] = useState(false);
  const [sort, setSort] = useState("featured");
  const [toast, setToast] = useState("");
  const catalogProducts = useMemo(
    () => page === "home" ? products.filter((product) => product.category === "T-Shirts") : products,
    [page],
  );
  const categoryOptions = useMemo(
    () => [...new Set(catalogProducts.map((product) => product.category))],
    [catalogProducts],
  );
  const colorOptions = useMemo(
    () => catalogProducts
      .filter((product, index, catalog) => catalog.findIndex((option) => option.color === product.color) === index)
      .map((product) => ({ name: product.color, swatch: product.swatch })),
    [catalogProducts],
  );

  useEffect(() => {
    document.title = pageTitles[page];
  }, [page]);

  useEffect(() => {
    window.localStorage.setItem("raven-roses-cart", JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    try {
      window.localStorage.setItem("raven-roses-theme", roseTheme ? "oxblood" : "ivory");
    } catch {
      // Keep the palette toggle usable when storage is unavailable.
    }
  }, [roseTheme]);

  useEffect(() => {
    if (!cartOpen && !mobileOpen) return;
    const onEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setCartOpen(false);
        setMobileOpen(false);
      }
    };
    window.addEventListener("keydown", onEscape);
    return () => window.removeEventListener("keydown", onEscape);
  }, [cartOpen, mobileOpen]);

  useEffect(() => {
    if (!toast) return;
    const timeout = window.setTimeout(() => setToast(""), 2800);
    return () => window.clearTimeout(timeout);
  }, [toast]);

  const filteredProducts = useMemo(() => {
    const visible = catalogProducts.filter((product) => {
      const matchesCategory = category === "All pieces" || product.category === category;
      const matchesColor = color === "All shades" || product.color === color;
      const matchesSize = size === "All sizes" || product.sizes.includes(size);
      return matchesCategory && matchesColor && matchesSize && (!availableOnly || product.inStock);
    });
    if (sort === "price-low") return [...visible].sort((a, b) => a.price - b.price);
    if (sort === "price-high") return [...visible].sort((a, b) => b.price - a.price);
    return visible;
  }, [availableOnly, catalogProducts, category, color, size, sort]);

  const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = cart.reduce((sum, item) => {
    const product = products.find((entry) => entry.id === item.productId);
    return sum + (product?.price ?? 0) * item.quantity;
  }, 0);

  const addToBag = (product: Product, chosenSize: string) => {
    setCart((current) => {
      const existing = current.find((item) => item.productId === product.id && item.size === chosenSize);
      if (existing) {
        return current.map((item) =>
          item === existing ? { ...item, quantity: item.quantity + 1 } : item,
        );
      }
      return [...current, { productId: product.id, size: chosenSize, quantity: 1 }];
    });
    setToast(`${product.color} added to your bag`);
  };

  const changeQuantity = (productId: string, chosenSize: string, delta: number) => {
    setCart((current) =>
      current
        .map((item) =>
          item.productId === productId && item.size === chosenSize
            ? { ...item, quantity: item.quantity + delta }
            : item,
        )
        .filter((item) => item.quantity > 0),
    );
  };

  const removeFromBag = (productId: string, chosenSize: string) => {
    setCart((current) =>
      current.filter((item) => !(item.productId === productId && item.size === chosenSize)),
    );
  };

  const closeMobileNav = () => setMobileOpen(false);
  const navigateTo = (event: MouseEvent<HTMLAnchorElement>, path: string) => {
    event.preventDefault();
    window.history.pushState({}, "", routeHref(path));
    setPathname(window.location.pathname);
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  useEffect(() => {
    const onPopState = () => setPathname(window.location.pathname);
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  return (
    <div className={`site-shell${roseTheme ? " rose-mode" : ""}`}>
      <div className="announcement-bar">
        <span>Complimentary delivery on orders over $150</span>
        <span className="announcement-dot" aria-hidden="true">✳</span>
        <span>Considered in every detail · Made to be kept</span>
      </div>

      <section className={`hero${page === "home" ? "" : " hero-interior"}`} id="top" aria-label={page === "home" ? "Raven & Roses campaign" : `${pageTitles[page]} page`}>
        {page === "home" && (
          <>
            <img className="hero-image" src={media.hero} alt="Raven & Roses campaign: the embroidered emblem on midnight cotton" />
            <div className="hero-shade" />
          </>
        )}
        <header className="site-header">
          <a className="brand-lockup" href={routeHref("")} aria-label="Raven & Roses home" onClick={closeMobileNav}>
            <span className="brand-mark"><img src={media.crest} alt="" /></span>
            <span className="brand-type"><span>RAVEN <i>&</i> ROSES</span><small>HOUSE OF THE UNCOMMON</small></span>
          </a>
          <nav className="desktop-nav" aria-label="Main navigation">
            <a href={routeHref("")} aria-current={page === "home" ? "page" : undefined} onClick={(event) => navigateTo(event, "")}>Home</a>
            <a href={routeHref("collection")} aria-current={page === "collection" ? "page" : undefined} onClick={(event) => navigateTo(event, "collection")}>The collection</a>
            <a href={routeHref("house")} aria-current={page === "house" ? "page" : undefined} onClick={(event) => navigateTo(event, "house")}>Our house</a>
            <a href={routeHref("details")} aria-current={page === "details" ? "page" : undefined} onClick={(event) => navigateTo(event, "details")}>The details</a>
          </nav>
          <div className="header-actions">
            <button
              className="theme-toggle"
              type="button"
              aria-pressed={roseTheme}
              aria-label={roseTheme ? "Switch to the ivory theme" : "Switch to the oxblood theme"}
              title={roseTheme ? "Switch back to ivory" : "Turn on the oxblood palette"}
              onClick={() => setRoseTheme((active) => !active)}
            >
              {roseTheme ? <Flame size={14} strokeWidth={1.6} /> : <Moon size={14} strokeWidth={1.6} />}
              <span className="theme-toggle-label">{roseTheme ? "DARK RED" : "OXBLOOD"}</span>
            </button>
            <button className="bag-button" onClick={() => setCartOpen(true)} aria-label={`Open bag, ${itemCount} items`}>
              <span className="bag-label">Your bag</span>
              <ShoppingBag size={17} strokeWidth={1.45} />
              <span className="bag-count">{itemCount.toString().padStart(2, "0")}</span>
            </button>
            <button className="mobile-menu-button" aria-label={mobileOpen ? "Close navigation" : "Open navigation"} aria-expanded={mobileOpen} onClick={() => setMobileOpen((open) => !open)}>
              {mobileOpen ? <X size={21} /> : <Menu size={21} />}
            </button>
          </div>
        </header>

        <AnimatePresence>
          {mobileOpen && (
            <motion.nav className="mobile-nav" aria-label="Mobile navigation" initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}>
              <a href={routeHref("")} aria-current={page === "home" ? "page" : undefined} onClick={(event) => navigateTo(event, "")}>Home <ArrowRight size={15} /></a>
              <a href={routeHref("collection")} aria-current={page === "collection" ? "page" : undefined} onClick={(event) => navigateTo(event, "collection")}>The collection <ArrowRight size={15} /></a>
              <a href={routeHref("house")} aria-current={page === "house" ? "page" : undefined} onClick={(event) => navigateTo(event, "house")}>Our house <ArrowRight size={15} /></a>
              <a href={routeHref("details")} aria-current={page === "details" ? "page" : undefined} onClick={(event) => navigateTo(event, "details")}>The details <ArrowRight size={15} /></a>
            </motion.nav>
          )}
        </AnimatePresence>

        {page === "home" ? (
          <>
            <div className="hero-copy">
              <motion.p className="eyebrow hero-eyebrow" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.75, delay: 0.15 }}>
                <span className="eyebrow-rule" /> A study in contrast · Nº 01
              </motion.p>
              <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.85, delay: 0.27 }}>
                Darkness,<br /><em>made beautiful.</em>
              </motion.h1>
              <motion.p className="hero-description" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8, delay: 0.55 }}>
                A mark for those who were never made to blend in.
              </motion.p>
              <motion.a className="button button-gold" href="#collection" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.7 }}>
                Discover the collection <ArrowRight size={15} strokeWidth={1.5} />
              </motion.a>
            </div>
            <div className="hero-footnote"><span>01 / 04</span><span>THE SIGNATURE EMBLEM TEE</span></div>
            <a className="scroll-cue" href="#collection" aria-label="Scroll to the collection"><span>SCROLL TO DISCOVER</span><ChevronDown size={14} strokeWidth={1.4} /></a>
            <span className="hero-side-note" aria-hidden="true">R · R &nbsp; / &nbsp; 001</span>
          </>
        ) : (
          <div className="page-hero-copy">
            <motion.p className="eyebrow hero-eyebrow" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.65, delay: 0.12 }}>
              <span className="eyebrow-rule" /> {pageIntros[page].eyebrow}
            </motion.p>
            <motion.h1 initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.75, delay: 0.23 }}>
              {page === "collection" ? <>The <em>collection.</em></> : page === "house" ? <>Our <em>house.</em></> : <>The <em>details.</em></>}
            </motion.h1>
            <motion.p className="hero-description" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.65, delay: 0.4 }}>
              {pageIntros[page].description}
            </motion.p>
          </div>
        )}
      </section>

      <main className={`page-content page-${page}`}>
        {(page === "home" || page === "house") && (
          <>
        <section className={`intro-band${page === "house" ? " house-intro" : ""}`} id="house">
          <p className="eyebrow eyebrow-dark"><span className="eyebrow-rule" /> THE HOUSE OF THE UNCOMMON</p>
          <p className="intro-line">{page === "house" ? <>A house of contrasts — where <em>shadow</em> meets <em>petal</em>, and the ordinary becomes its own kind of rare.</> : <>We find beauty in the in-between — where <em>shadow</em> meets <em>petal</em>, and the ordinary becomes its own kind of rare.</>}</p>
          <a href={page === "home" ? "#details" : routeHref("details")} className="text-link">A little about us <ArrowRight size={14} /></a>
        </section>
        {page === "house" && (
        <>
        <section className="house-values">
          <div className="house-values-heading">
            <p className="eyebrow eyebrow-dark"><span className="eyebrow-rule" /> OUR POINT OF VIEW</p>
            <h2>Quiet in<br /><em>confidence.</em></h2>
            <p>Made for those who find their own way — and keep what feels like it matters.</p>
          </div>
          <div className="house-values-list">
            <article className="house-value"><span>01 / THE EMBLEM</span><h3>The raven keeps watch.</h3><p>A symbol of instinct, independence, and a little beautiful mystery.</p></article>
            <article className="house-value"><span>02 / THE ROSE</span><h3>The rose remembers.</h3><p>A single note of crimson — soft in form, certain in spirit.</p></article>
            <article className="house-value"><span>03 / THE FEELING</span><h3>Never made to blend in.</h3><p>Quiet in confidence. Unmistakable in presence. Always your own.</p></article>
          </div>
          <a href={routeHref("details")} className="button button-dark house-values-link">The emblem, thread by thread <ArrowRight size={15} /></a>
        </section>
        <section className="house-story">
          <div className="house-story-image-wrap">
            <img src={media.houseAtelier} alt="Artisan hands embroidering a raven-and-rose emblem on dark cloth in the atelier" loading="lazy" />
            <span className="image-caption">A HOUSE OF INTENTION</span>
            <span className="image-index">FIG. 02</span>
          </div>
          <div className="house-story-copy">
            <p className="eyebrow"><span className="eyebrow-rule" /> OUR POINT OF VIEW</p>
            <h2>For the<br /><em>uncommon.</em></h2>
            <p>A house is more than a mark on a garment. It is a point of view: a little shadow, a little petal, and a quiet invitation to keep your own counsel.</p>
            <p>Our emblem brings two natures into conversation. The raven holds its ground; the rose keeps its softness. Together, they speak to those who do not need to raise their voice to be seen.</p>
            <a href={routeHref("collection")} className="button button-gold">Explore the house edit <ArrowRight size={15} /></a>
            <div className="house-story-signature">R <span>&</span> R <small>HOUSE OF THE UNCOMMON</small></div>
          </div>
        </section>
        </>
        )}
          </>
        )}

        {page === "collection" && <div className="collection-transition-band" aria-hidden="true" />}

        {(page === "home" || page === "collection") && (
        <section className={`collection-section${page === "collection" ? " collection-full" : ""}`} id="collection">
          <div className="section-heading">
            <div>
              <p className="eyebrow eyebrow-dark"><span className="eyebrow-rule" /> {page === "collection" ? "THE HOUSE EDIT · 008" : "THE FIRST EDITION · 001"}</p>
              <h2>{page === "collection" ? <>A signature in<br /><em>every form.</em></> : <>A signature in<br /><em>four shades.</em></>}</h2>
            </div>
            <p className="section-heading-note">{page === "collection" ? <>Four tees. Four layers.<br />One unmistakable signature.</> : <>One emblem. Four moods.<br />Made to move with you.</>}</p>
          </div>

          <div className="collection-toolbar" aria-label="Collection filters">
            <div className="filter-group">
              <label className="select-wrap">
                <span className="sr-only">Category</span>
                <select value={category} onChange={(event) => setCategory(event.target.value)}>
                  <option>All pieces</option>
                  {categoryOptions.map((option) => <option key={option}>{option}</option>)}
                </select>
                <ChevronDown size={13} />
              </label>
              <label className="select-wrap">
                <span className="sr-only">Color</span>
                <select value={color} onChange={(event) => setColor(event.target.value)}>
                  <option>All shades</option>
                  {colorOptions.map((option) => <option key={option.name}>{option.name}</option>)}
                </select>
                <ChevronDown size={13} />
              </label>
              <label className="select-wrap size-filter">
                <span className="sr-only">Size</span>
                <select value={size} onChange={(event) => setSize(event.target.value)}>
                  <option>All sizes</option>
                  {sizeOptions.map((option) => <option key={option}>{option}</option>)}
                </select>
                <ChevronDown size={13} />
              </label>
              <label className="availability-filter">
                <input type="checkbox" checked={availableOnly} onChange={(event) => setAvailableOnly(event.target.checked)} />
                <span className="custom-check"><Check size={11} /></span>
                <span>Available now</span>
              </label>
            </div>
            <label className="sort-select select-wrap">
              <span className="sr-only">Sort collection</span>
              <select value={sort} onChange={(event) => setSort(event.target.value)}>
                <option value="featured">Sort: featured</option>
                <option value="price-low">Price: low to high</option>
                <option value="price-high">Price: high to low</option>
              </select>
              <ChevronDown size={13} />
            </label>
          </div>

          <div className="result-line"><span>{filteredProducts.length.toString().padStart(2, "0")} pieces</span><span>{page === "collection" ? "THE FULL HOUSE EDIT" : "THE RAVEN EMBLEM SERIES"}</span></div>
          {filteredProducts.length ? (
            <div className="product-grid">
              {filteredProducts.map((product, index) => <ProductCard key={product.id} product={product} index={index} onAdd={addToBag} />)}
            </div>
          ) : (
            <div className="empty-filter"><p>No pieces in this edit just yet.</p><button className="text-link" onClick={() => { setCategory("All pieces"); setColor("All shades"); setSize("All sizes"); setAvailableOnly(false); }}>Clear filters <ArrowRight size={14} /></button></div>
          )}
          <div className="collection-endnote"><span>Crafted with intention.</span><span>Worn without apology.</span></div>
        </section>
        )}

        {(page === "home" || page === "details") && (
          <>
        <section className="story-section" id="details">
          <div className="story-image-wrap">
            <img src={page === "details" ? media.detailEmbroidery : media.editorial} alt={page === "details" ? "Macro detail of Raven & Roses raven-and-rose embroidery on charcoal cotton" : "Close detail of Raven & Roses embroidery on dark cotton beside a single red rose"} loading="lazy" />
            <span className="image-caption">THE EMBLEM · THREAD BY THREAD</span>
            <span className="image-index">FIG. 01</span>
          </div>
          <div className="story-copy">
            <p className="eyebrow eyebrow-dark"><span className="eyebrow-rule" /> MORE THAN A MARK</p>
            <h2>A rose is<br />never <em>just a rose.</em></h2>
            <p className="story-body">The raven keeps watch. The rose remembers. Together, they speak to the ones who find their own way — quiet in their confidence, unmistakable in their presence.</p>
            <p className="story-body story-body-small">Each emblem is embroidered by hand in fine antique-gold thread and deep crimson. A considered weight of cotton. A softer kind of statement.</p>
            <a href={page === "home" ? "#collection" : routeHref("collection")} className="button button-dark">{page === "details" ? "Explore the full collection" : "Meet the signature tee"} <ArrowRight size={15} strokeWidth={1.5} /></a>
            <div className="story-signature">R <span>&</span> R <small>EST. MMXXIV</small></div>
          </div>
        </section>

        {page === "details" && (
          <section className="detail-craft" aria-labelledby="detail-craft-title">
            <div className="detail-craft-heading">
              <p className="eyebrow"><span className="eyebrow-rule" /> THE FINER THREAD</p>
              <h2 id="detail-craft-title">Details worth<br /><em>keeping.</em></h2>
              <p>Look closer: every part of the Raven & Roses signature is considered, from the emblem to the way it lives on each garment.</p>
              <a href={routeHref("collection")} className="detail-craft-link">Find your piece <ArrowRight size={14} /></a>
            </div>
            <div className="detail-craft-points">
              <article className="detail-craft-point"><span>01 / THE EMBLEM</span><h3>A study in contrast.</h3><p>A watchful raven, a single crimson rose, and one fine glint of antique gold — a mark that reveals more up close.</p></article>
              <article className="detail-craft-point"><span>02 / THE STITCH</span><h3>Texture, not noise.</h3><p>Embroidered thread gives the emblem quiet dimension against the cloth: a detail to notice slowly, and feel as much as see.</p></article>
              <article className="detail-craft-point"><span>03 / THE GARMENT</span><h3>Each piece, its own rhythm.</h3><p>Every silhouette has its own character. Find each style's color, size options, and individual notes in the collection.</p></article>
              <article className="detail-craft-point"><span>04 / CARE</span><h3>Keep the mark close.</h3><p>Follow the care instructions on each garment. To protect the embroidery, avoid placing direct heat on the stitched design.</p></article>
            </div>
          </section>
        )}

        <section className="atelier-band">
          <div className="atelier-ornament" aria-hidden="true">✳</div>
          <p className="eyebrow"><span className="eyebrow-rule" /> A NOTE FROM THE ATELIER</p>
          <p className="atelier-quote">“Wear what feels <em>like you.</em><br />Keep what feels <em>like it matters.</em>”</p>
          <a href={page === "home" ? "#collection" : routeHref("collection")} className="atelier-link">The first edition <ArrowRight size={14} /></a>
        </section>
          </>
        )}
      </main>

      <footer className="site-footer">
        <div className="footer-top">
          <a className="brand-lockup footer-brand" href={routeHref("")}>
            <span className="brand-mark"><img src={media.crest} alt="" /></span>
            <span className="brand-type"><span>RAVEN <i>&</i> ROSES</span><small>HOUSE OF THE UNCOMMON</small></span>
          </a>
          <p className="footer-line">For the beautifully<br /><em>uncommon.</em></p>
          <nav className="footer-nav" aria-label="Footer navigation">
            <a href={page === "home" ? "#collection" : routeHref("collection")}>Shop the edit</a>
            <a href={page === "home" ? "#house" : routeHref("house")}>The house</a>
            <a href={page === "home" ? "#details" : routeHref("details")}>The details</a>
            <button onClick={() => setCartOpen(true)}>Your bag ({itemCount})</button>
          </nav>
        </div>
        <div className="footer-bottom"><span>© 2025 RAVEN & ROSES</span><span>MADE WITH INTENTION · WORN YOUR WAY</span><a href="#top">BACK TO THE TOP ↑</a></div>
      </footer>

      <AnimatePresence>
        {cartOpen && (
          <CartDrawer
            cart={cart}
            subtotal={subtotal}
            onClose={() => setCartOpen(false)}
            onChange={changeQuantity}
            onRemove={removeFromBag}
            onCheckout={() => setToast("Connect your store to complete checkout.")}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {toast && <motion.div className="toast-message" role="status" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }}><Check size={15} /> {toast}</motion.div>}
      </AnimatePresence>
    </div>
  );
}

type ProductCardProps = { product: Product; index: number; onAdd: (product: Product, size: string) => void };
function ProductCard({ product, index, onAdd }: ProductCardProps) {
  const [selectedSize, setSelectedSize] = useState("M");
  return (
    <motion.article className="product-card" initial={{ opacity: 0, y: 22 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.14 }} transition={{ duration: 0.55, delay: index * 0.08 }}>
      <div className="product-image-wrap">
        <img src={product.image} alt={`${product.color} ${product.name} with raven and rose embroidery`} loading="lazy" />
        <span className="product-index">0{index + 1}</span>
        <span className="product-badge">THE SIGNATURE</span>
        <button className="image-quick-add" onClick={() => onAdd(product, selectedSize)} aria-label={`Quick add ${product.name}, ${product.color}, size ${selectedSize}`}><Plus size={17} /> <span>QUICK ADD · {selectedSize}</span></button>
      </div>
      <div className="product-info">
        <div className="product-title-line"><h3>{product.name}</h3><span>{money.format(product.price)}</span></div>
        <p className="product-note">{product.note}</p>
        <div className="product-meta-row">
          <div className="product-color-group" aria-label={`Color ${product.color}`}>
            <span className="color-dot" style={{ background: product.swatch }} />
            <span>{product.color}</span>
          </div>
          <label className="product-size-select"><span>SIZE</span><select value={selectedSize} onChange={(event) => setSelectedSize(event.target.value)} aria-label={`Choose size for ${product.name} in ${product.color}`}>{product.sizes.map((option) => <option key={option}>{option}</option>)}</select><ChevronDown size={11} /></label>
        </div>
        <button className="add-button" onClick={() => onAdd(product, selectedSize)}>Add to bag <ArrowRight size={14} /></button>
      </div>
    </motion.article>
  );
}

type CartDrawerProps = {
  cart: CartLine[];
  subtotal: number;
  onClose: () => void;
  onChange: (productId: string, size: string, delta: number) => void;
  onRemove: (productId: string, size: string) => void;
  onCheckout: () => void;
};
function CartDrawer({ cart, subtotal, onClose, onChange, onRemove, onCheckout }: CartDrawerProps) {
  return (
    <>
      <motion.button className="drawer-scrim" aria-label="Close your bag" onClick={onClose} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
      <motion.aside className="cart-drawer" role="dialog" aria-modal="true" aria-labelledby="cart-title" initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ type: "tween", duration: 0.32, ease: [0.22, 1, 0.36, 1] }}>
        <div className="cart-header"><div><p className="eyebrow eyebrow-dark"><span className="eyebrow-rule" /> YOUR SELECTION</p><h2 id="cart-title">The bag <em>({cart.reduce((sum, item) => sum + item.quantity, 0).toString().padStart(2, "0")})</em></h2></div><button className="icon-button" aria-label="Close your bag" onClick={onClose}><X size={19} /></button></div>
        {cart.length === 0 ? (
          <div className="cart-empty"><div className="empty-rose">✳</div><h3>Room for something<br /><em>uncommon.</em></h3><p>Your bag is waiting for its first find.</p><button className="button button-dark" onClick={onClose}>Explore the collection <ArrowRight size={15} /></button></div>
        ) : (
          <>
            <div className="cart-items">
              {cart.map((item) => {
                const product = products.find((entry) => entry.id === item.productId);
                if (!product) return null;
                return (
                  <div className="cart-line" key={`${item.productId}-${item.size}`}>
                    <img src={product.image} alt={`${product.color} ${product.name}`} />
                    <div className="cart-line-info"><div className="cart-line-title"><h3>{product.name}</h3><span>{money.format(product.price * item.quantity)}</span></div><p>{product.color} · Size {item.size}</p><div className="cart-line-actions"><div className="quantity-stepper"><button aria-label={`Remove one ${product.color} tee`} onClick={() => onChange(product.id, item.size, -1)}><Minus size={12} /></button><span>{item.quantity}</span><button aria-label={`Add one ${product.color} tee`} onClick={() => onChange(product.id, item.size, 1)}><Plus size={12} /></button></div><button className="remove-link" onClick={() => onRemove(product.id, item.size)}>Remove</button></div></div>
                  </div>
                );
              })}
            </div>
            <div className="cart-footer"><p className="shipping-note">Complimentary delivery on orders over $150</p><div className="cart-subtotal"><span>Subtotal</span><strong>{money.format(subtotal)}</strong></div><p className="tax-note">Taxes and delivery calculated at checkout.</p><button className="checkout-button" onClick={onCheckout}>Continue to checkout <ArrowRight size={15} /></button><button className="continue-shopping" onClick={onClose}>Continue exploring</button></div>
          </>
        )}
      </motion.aside>
    </>
  );
}

export default App;
