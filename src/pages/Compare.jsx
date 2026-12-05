import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowLeftRight,
  X,
  ShoppingBag,
  Star,
  Leaf,
  Trash2,
  Check,
  Sparkles,
  Plus,
  Package,
  FileText,
  Info
} from 'lucide-react';
import { useCompare, MAX_COMPARE_ITEMS } from '../context/CompareContext';
import { useProducts } from '../context/ProductsContext';
import { useCart } from '../context/CartContext';
import { useLanguage, getCategoryDisplayName } from '../context/LanguageContext';
import { resolveMediaUrl } from '../services/api';
import {
  formatProductPackSize,
  formatProductDisplayName,
  formatCurrency
} from '../utils/productFormatters';
import { getProductIngredients, getProductDirections } from '../data/productCatalogData';
import { getVerifiedReviewData } from '../utils/productReviews';
import SeoHead from '../components/SeoHead';
import Footer from '../components/Footer';
import SmartCartImage from '../components/SmartCartImage';
import './Compare.css';

const parsePriceNumber = (value) => {
  if (typeof value === 'number') return Number.isFinite(value) ? value : NaN;
  const cleaned = String(value ?? '').replace(/[^0-9.]/g, '');
  return cleaned ? parseFloat(cleaned) : NaN;
};

const getImage = (product) => {
  const raw = typeof product.image === 'string' ? product.image.split(',')[0].trim() : '';
  if (raw) return resolveMediaUrl(raw);
  return '/dharani_logo_leaf.webp';
};

const shortText = (text, max = 140) => {
  const clean = String(text || '').replace(/\s+/g, ' ').trim();
  if (clean.length <= max) return clean;
  return `${clean.slice(0, max).replace(/\s+\S*$/, '')}…`;
};

export default function Compare() {
  const { compareItems, removeFromCompare, clearCompare } = useCompare();
  const { products } = useProducts();
  const { addToCart } = useCart();
  const { language } = useLanguage();

  const [highlightDiff, setHighlightDiff] = useState(false);
  const [addedIds, setAddedIds] = useState({});
  const [showCompactDock, setShowCompactDock] = useState(false);

  const shelfRef = useRef(null);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  // Show compact floating product bar on mobile only when main product cards scroll out of view
  useEffect(() => {
    const handleScroll = () => {
      if (!shelfRef.current) return;
      const rect = shelfRef.current.getBoundingClientRect();
      setShowCompactDock(rect.bottom < 70);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const items = useMemo(
    () =>
      compareItems.map((saved) => {
        const fresh = Array.isArray(products)
          ? products.find((p) => String(p.id) === String(saved.id))
          : null;
        return fresh || saved;
      }),
    [compareItems, products]
  );

  const rows = useMemo(
    () =>
      items.map((p) => {
        const review = getVerifiedReviewData(p);
        const hasRating = Boolean(review && review.rating > 0 && review.reviews > 0);
        return {
          product: p,
          id: p.id,
          name: formatProductDisplayName(language === 'ta' && p.tamil_name ? p.tamil_name : p.name),
          image: getImage(p),
          priceNumber: parsePriceNumber(p.price),
          price: formatCurrency(p.price),
          pack: formatProductPackSize(p) || p.pack_size || '',
          ingredients: getProductIngredients(p) || [],
          usage: getProductDirections(p) || '',
          category: getCategoryDisplayName(p.category_name, language) || '',
          brand: p.brand_name || (typeof p.brand === 'string' ? p.brand : p.brand?.name || ''),
          rating: hasRating ? review.rating : null,
          reviews: hasRating ? review.reviews : null,
          about: shortText(p.subtitle || p.description)
        };
      }),
    [items, language]
  );

  const lowestPrice = useMemo(() => {
    const nums = rows.map((r) => r.priceNumber).filter((n) => Number.isFinite(n) && n > 0);
    if (nums.length < 2) return null;
    const min = Math.min(...nums);
    return nums.every((n) => n === min) ? null : min;
  }, [rows]);

  const highestRating = useMemo(() => {
    const nums = rows.map((r) => r.rating).filter((n) => Number.isFinite(n) && n > 0);
    if (nums.length < 2) return null;
    const max = Math.max(...nums);
    return nums.every((n) => n === max) ? null : max;
  }, [rows]);

  const diffs = useMemo(() => {
    if (rows.length < 2) return {};
    const isDifferent = (arr) => new Set(arr.map((v) => JSON.stringify(v))).size > 1;
    return {
      price: isDifferent(rows.map((r) => r.price)),
      pack: isDifferent(rows.map((r) => r.pack)),
      ingredients: isDifferent(rows.map((r) => r.ingredients)),
      usage: isDifferent(rows.map((r) => r.usage)),
      characteristics: isDifferent(rows.map((r) => `${r.category}|${r.brand}|${r.rating}`))
    };
  }, [rows]);

  const handleAddToCart = (product) => {
    addToCart(product, 1, product.default_variation_id || product.default_variation?.id);
    setAddedIds((prev) => ({ ...prev, [product.id]: true }));
    setTimeout(() => {
      setAddedIds((prev) => ({ ...prev, [product.id]: false }));
    }, 1500);
  };

  const cols = rows.length;
  const canAddMore = cols >= 2 && cols < MAX_COMPARE_ITEMS;

  return (
    <div className="cmp-page">
      <SeoHead
        title="Product Comparison | Dharani Herbals"
        description="Compare two or three Dharani Herbals products side by side - ingredients, quantity, price, usage and product characteristics."
        canonicalUrl="https://www.dharaniherbbals.in/compare"
      />

      {/* Compact Floating Dock on Mobile when scrolled down */}
      {cols >= 2 && (
        <div className={`cmp-mobile-dock ${showCompactDock ? 'is-visible' : ''}`} aria-hidden={!showCompactDock}>
          <div className={`cmp-mobile-dock-grid cols-${cols}`}>
            {rows.map((r) => (
              <div key={r.id} className="cmp-dock-item">
                <div className="cmp-dock-thumb">
                  <SmartCartImage src={r.image} alt="" />
                </div>
                <div className="cmp-dock-text">
                  <span className="cmp-dock-name">{r.name}</span>
                  <span className="cmp-dock-price">{r.price}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Botanical Header */}
      <header className="cmp-hero">
        <div className="cmp-hero-glow" aria-hidden="true" />
        <div className="cmp-container cmp-hero-inner">
          <Link to="/shop" className="cmp-back-pill">
            <ArrowLeft size={15} />
            <span>Back to Shop</span>
          </Link>
          <span className="cmp-eyebrow">
            <Sparkles size={13} /> Side-by-Side Formulation Guide
          </span>
          <h1>Compare Herbal Formulations</h1>
          <p>
            Evaluate key herbs, pack sizes, usage directions, and pricing side by side to choose what suits you best.
          </p>
        </div>
      </header>

      <main className="cmp-container cmp-main">
        {cols < 2 ? (
          <section className="cmp-empty-card">
            <div className="cmp-empty-badge">
              <ArrowLeftRight size={28} />
            </div>
            <h2>{cols === 0 ? 'Your comparison tray is empty' : 'Select 1 more product to compare'}</h2>
            <p>
              Tap the <ArrowLeftRight size={14} className="cmp-inline-icon" /> compare icon on any product card in our
              store. Compare up to <strong>{MAX_COMPARE_ITEMS} products</strong> side by side.
            </p>

            {cols === 1 && (
              <div className="cmp-selected-chip">
                <div className="cmp-selected-chip-img">
                  <SmartCartImage src={rows[0].image} alt={rows[0].name} />
                </div>
                <div className="cmp-selected-chip-info">
                  <span className="cmp-selected-chip-tag">Selected (1/{MAX_COMPARE_ITEMS})</span>
                  <strong>{rows[0].name}</strong>
                </div>
                <button
                  type="button"
                  onClick={() => removeFromCompare(rows[0].id)}
                  aria-label={`Remove ${rows[0].name}`}
                  className="cmp-chip-remove"
                >
                  <X size={15} />
                </button>
              </div>
            )}

            <Link to="/shop" className="cmp-cta-primary">
              Browse Herbal Products
            </Link>
          </section>
        ) : (
          <>
            {/* Action Control Bar */}
            <div className="cmp-control-bar">
              <div className="cmp-control-left">
                <span className="cmp-count-pill">
                  <strong>{cols}</strong>/{MAX_COMPARE_ITEMS} Selected
                </span>
                <label className="cmp-diff-toggle">
                  <input
                    type="checkbox"
                    checked={highlightDiff}
                    onChange={(e) => setHighlightDiff(e.target.checked)}
                  />
                  <span className="cmp-toggle-track" />
                  <span>Differences only</span>
                </label>
              </div>

              <div className="cmp-control-right">
                {canAddMore && (
                  <Link to="/shop" className="cmp-add-more-link">
                    <Plus size={14} /> Add
                  </Link>
                )}
                <button type="button" className="cmp-clear-btn" onClick={clearCompare}>
                  <Trash2 size={14} /> Clear
                </button>
              </div>
            </div>

            {/* Product Cards Shelf */}
            <div ref={shelfRef} className={`cmp-shelf cols-${cols}`}>
              <div className="cmp-shelf-corner">
                <span>Products</span>
                <small>Tap product image to view full label & details</small>
              </div>

              {rows.map((r) => {
                const isAdded = Boolean(addedIds[r.id]);
                return (
                  <article key={r.id} className="cmp-product-card">
                    <button
                      type="button"
                      className="cmp-card-remove"
                      onClick={() => removeFromCompare(r.id)}
                      aria-label={`Remove ${r.name}`}
                      title="Remove from comparison"
                    >
                      <X size={14} strokeWidth={2.5} />
                    </button>

                    <Link to={`/product/${r.id}`} className="cmp-card-link">
                      <div className="cmp-image-frame">
                        <SmartCartImage
                          src={r.image}
                          alt={r.name}
                          onError={(e) => {
                            e.currentTarget.onerror = null;
                            e.currentTarget.src = '/logo.png';
                          }}
                        />
                      </div>
                      <h2 className="cmp-card-title">{r.name}</h2>
                    </Link>

                    <div className="cmp-card-price-row">
                      <span className="cmp-card-price">{r.price}</span>
                      {lowestPrice !== null && r.priceNumber === lowestPrice && (
                        <span className="cmp-badge-best">Best Value</span>
                      )}
                    </div>

                    <button
                      type="button"
                      className={`cmp-card-atc ${isAdded ? 'is-added' : ''}`}
                      onClick={() => handleAddToCart(r.product)}
                    >
                      {isAdded ? (
                        <>
                          <Check size={15} /> Added
                        </>
                      ) : (
                        <>
                          <ShoppingBag size={15} /> Add to Cart
                        </>
                      )}
                    </button>
                  </article>
                );
              })}
            </div>

            {/* Side-by-Side Comparison Matrix */}
            <div className="cmp-matrix">
              {/* Row 1: Net Quantity */}
              <div className={`cmp-row cols-${cols} ${highlightDiff && diffs.pack ? 'is-diff' : ''}`}>
                <div className="cmp-row-label">
                  <Package size={16} />
                  <span>Net Quantity</span>
                </div>
                <div className="cmp-row-cells">
                  {rows.map((r) => (
                    <div key={r.id} className="cmp-cell">
                      <span className="cmp-mobile-col-tag">{r.name}</span>
                      {r.pack ? (
                        <span className="cmp-pack-pill">{r.pack}</span>
                      ) : (
                        <span className="cmp-muted">Standard Pack</span>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Row 2: Key Ingredients */}
              <div className={`cmp-row cols-${cols} ${highlightDiff && diffs.ingredients ? 'is-diff' : ''}`}>
                <div className="cmp-row-label">
                  <Leaf size={16} />
                  <span>Key Ingredients</span>
                </div>
                <div className="cmp-row-cells">
                  {rows.map((r) => (
                    <div key={r.id} className="cmp-cell">
                      <span className="cmp-mobile-col-tag">{r.name}</span>
                      {r.ingredients.length > 0 ? (
                        <div className="cmp-herb-list">
                          {r.ingredients.map((ing, idx) => (
                            <span key={idx} className="cmp-herb-chip">
                              <Leaf size={11} /> {ing}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <span className="cmp-muted">Refer to product label for full herb composition</span>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Row 3: Directions & Usage */}
              <div className={`cmp-row cols-${cols} ${highlightDiff && diffs.usage ? 'is-diff' : ''}`}>
                <div className="cmp-row-label">
                  <FileText size={16} />
                  <span>Directions & Usage</span>
                </div>
                <div className="cmp-row-cells">
                  {rows.map((r) => (
                    <div key={r.id} className="cmp-cell">
                      <span className="cmp-mobile-col-tag">{r.name}</span>
                      {r.usage ? (
                        <p className="cmp-usage-text">{r.usage}</p>
                      ) : (
                        <span className="cmp-muted">Follow directions printed on packaging</span>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Row 4: Characteristics */}
              <div className={`cmp-row cols-${cols} ${highlightDiff && diffs.characteristics ? 'is-diff' : ''}`}>
                <div className="cmp-row-label">
                  <Info size={16} />
                  <span>Characteristics</span>
                </div>
                <div className="cmp-row-cells">
                  {rows.map((r) => (
                    <div key={r.id} className="cmp-cell">
                      <span className="cmp-mobile-col-tag">{r.name}</span>
                      <div className="cmp-meta-stack">
                        {r.category && (
                          <div className="cmp-meta-item">
                            <span className="cmp-meta-key">Category</span>
                            <span className="cmp-meta-val">{r.category}</span>
                          </div>
                        )}
                        {r.brand && (
                          <div className="cmp-meta-item">
                            <span className="cmp-meta-key">Brand</span>
                            <span className="cmp-meta-val">{r.brand}</span>
                          </div>
                        )}
                        <div className="cmp-meta-item">
                          <span className="cmp-meta-key">Rating</span>
                          <span className="cmp-meta-val">
                            {r.rating ? (
                              <span className="cmp-rating-pill">
                                <Star size={12} fill="#F59E0B" color="#F59E0B" />
                                <strong>{r.rating.toFixed(1)}</strong>
                                <small>({r.reviews})</small>
                                {highestRating !== null && r.rating === highestRating && (
                                  <span className="cmp-top-rated">Top Rated</span>
                                )}
                              </span>
                            ) : (
                              <span className="cmp-muted">New formulation</span>
                            )}
                          </span>
                        </div>
                        {r.about && <p className="cmp-about-copy">{r.about}</p>}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </>
        )}
      </main>

      <Footer />
    </div>
  );
}