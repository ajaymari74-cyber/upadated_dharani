import { createContext, useContext, useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { API_BASE_URL, NGROK_DOMAIN, resolveMediaUrl } from '../services/api';
import { formatProductPackSize, formatVariationLabel, formatProductDisplayName, formatCurrency, consolidateProducts, getProductFallbackImage } from '../utils/productFormatters';
import { getProductVariations, getDefaultVariation } from '../data/productVariationsData';
import { getProductDescription } from '../data/productCatalogData';

const EXCLUDED_PRODUCT_IDS = new Set([1032, 1039, 1228, 1192, 1128]);

const isRemovedProduct = (p) => {
  if (!p) return false;
  if (p.id && EXCLUDED_PRODUCT_IDS.has(Number(p.id))) return true;
  const name = String(p.name || p.raw_name || '').toLowerCase();
  return (
    name.includes('ponni (brown rice)') ||
    name.includes('ponni brown rice') ||
    name.includes('nattu samba brown rice') ||
    name.includes('nattu samba rice') ||
    name.includes('coconut milk soap') ||
    name.includes('vettiver soap') ||
    name.includes('jathikkai pickle')
  );
};

const ProductsContext = createContext();

export function ProductsProvider({ children }) {
  const transformProduct = (p) => {
    const r = (p.rating !== null && p.rating !== undefined && p.rating !== '') ? Number(p.rating) : null;
    const rev = (p.reviews !== null && p.reviews !== undefined && p.reviews !== '') ? Number(p.reviews) : null;
    const isValid = r !== null && !isNaN(r) && r > 0 && rev !== null && !isNaN(rev) && rev > 0;
    const enhancedDescription = getProductDescription(p);
    const variations = (Array.isArray(p.variations) && p.variations.length > 0)
      ? p.variations
      : getProductVariations(p.id);
    const defaultVar = getDefaultVariation(p, variations);
    const normalizedPackSize = defaultVar
      ? formatVariationLabel(defaultVar, p)
      : (formatProductPackSize(p) || p.pack_size);
    const displayName = formatProductDisplayName(p.raw_name || p.name);
    const displayTamilName = formatProductDisplayName(p.raw_tamil_name || p.tamil_name || displayName);

    let resolvedImage = p.image ? resolveMediaUrl(p.image) : '';
    if (!resolvedImage || (typeof resolvedImage === 'string' && (resolvedImage.includes('Vaishnavi.jpeg') || resolvedImage.endsWith('/logo.png')))) {
      const fallbackImg = getProductFallbackImage(p.raw_name || p.name, p.id) || getProductFallbackImage(displayName, p.id);
      resolvedImage = fallbackImg || resolvedImage;
    }

    return {
      ...p,
      name: displayName,
      raw_name: p.raw_name || p.name,
      tamil_name: displayTamilName,
      raw_tamil_name: p.raw_tamil_name || p.tamil_name || displayName,
      image: resolvedImage,
      price: formatCurrency(p.price),
      originalPrice: (p.mrp && parseFloat(p.mrp) > parseFloat(String(p.price || 0).replace(/[^0-9.]/g, ''))) ? formatCurrency(p.mrp) : (p.originalPrice ? formatCurrency(p.originalPrice) : ''),
      discount: (p.mrp && parseFloat(p.mrp) > parseFloat(String(p.price || 0).replace(/[^0-9.]/g, ''))) ? (Math.round(((parseFloat(p.mrp) - parseFloat(String(p.price).replace(/[^0-9.]/g, ''))) / parseFloat(p.mrp)) * 100) + '% OFF') : (p.discount ? p.discount + '% OFF' : ''),
      description: enhancedDescription || p.description,
      pack_size: normalizedPackSize,
      variations: variations,
      default_variation: defaultVar,
      default_variation_id: defaultVar?.id || null,
      rating: isValid ? r : null,
      reviews: isValid ? rev : 0
    };
  };

  // ---- Instant first paint: show the last good product list immediately, then refresh from the CRM ----
  const PRODUCTS_CACHE_KEY = 'dharani_products_swr_v1';
  const PRODUCTS_CACHE_MAX_AGE_MS = 12 * 60 * 60 * 1000; // 12 hours

  const detectStoreMember = () => {
    try {
      const storedUser = localStorage.getItem('user');
      if (!storedUser) return false;
      const data = JSON.parse(storedUser);
      const roles = [data.user?.role, data.role, data.user?.user_type, data.user_type]
        .map((v) => String(v || '').toLowerCase());
      return Boolean(
        data.is_store_login || data.is_store_member || data.user?.is_store_member || data.is_store ||
        roles.some((r) => ['staff', 'store', 'store_member'].includes(r))
      );
    } catch (e) {
      return false;
    }
  };

  const readProductsCache = () => {
    try {
      const raw = localStorage.getItem(PRODUCTS_CACHE_KEY);
      if (!raw) return null;
      const cached = JSON.parse(raw);
      if (!cached || !Array.isArray(cached.products) || cached.products.length === 0) return null;
      if (Date.now() - (cached.savedAt || 0) > PRODUCTS_CACHE_MAX_AGE_MS) return null;
      if (Boolean(cached.isStoreMember) !== detectStoreMember()) return null;
      return cached.products;
    } catch (e) {
      return null;
    }
  };

  const [products, setProducts] = useState(() => readProductsCache() || []);
  const [loading, setLoading] = useState(() => !readProductsCache());
  // Signature of the last CRM response: when nothing changed we skip the heavy re-processing + re-render
  const lastSignatureRef = useRef('');

  const refreshProducts = useCallback(() => {
    let apiUrl = `${API_BASE_URL}/products/`;
    let isStoreMember = false;

    // Check if the logged-in user is a store member
    try {
      const storedUser = localStorage.getItem('user');
      if (storedUser) {
        const data = JSON.parse(storedUser);
        const role1 = String(data.user?.role || '').toLowerCase();
        const role2 = String(data.role || '').toLowerCase();
        const type1 = String(data.user?.user_type || '').toLowerCase();
        const type2 = String(data.user_type || '').toLowerCase();

        isStoreMember = data.is_store_login || data.is_store_member || data.user?.is_store_member || data.is_store ||
          ['staff', 'store', 'store_member'].includes(role1) ||
          ['staff', 'store', 'store_member'].includes(role2) ||
          ['staff', 'store', 'store_member'].includes(type1) ||
          ['staff', 'store', 'store_member'].includes(type2);

        if (isStoreMember) {
          apiUrl = `${API_BASE_URL}/store/products/`;
        }
      }
    } catch (e) {
      console.error("Failed to parse user data for API selection", e);
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 12000);

    // Kick off both fetches in parallel — products and product-images are independent
    const productsPromise = fetch(apiUrl, {
      signal: controller.signal,
      cache: 'no-store',
      headers: {
        'ngrok-skip-browser-warning': 'true',
        'Cache-Control': 'no-cache',
        'Pragma': 'no-cache'
      }
    });
    const productImagesPromise = fetch(`${API_BASE_URL}/product-images/`, {
      cache: 'no-store',
      headers: {
        'ngrok-skip-browser-warning': 'true',
        'Cache-Control': 'no-cache',
        'Pragma': 'no-cache'
      }
    }).catch(() => null);// product-images failure must never block product load

    productsPromise
      .then(res => {
        clearTimeout(timeoutId);
        if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
        return res.text();
      })
      .then(async productsText => {
        // Await the already-in-flight product-images request (no extra round-trip)
        let extraImagesMap = {};
        let imagesText = '';
        try {
          const piRes = await productImagesPromise;
          if (piRes && piRes.ok) {
            imagesText = await piRes.text();
            const piData = JSON.parse(imagesText);
            const piList = Array.isArray(piData) ? piData : (piData.data || piData.results || []);
            piList.sort((a, b) => (Number(a.id) || 0) - (Number(b.id) || 0));
            piList.forEach(pi => {
              const pId = String(pi.product_id || pi.product || '');
              if (pId && pi.is_active !== false) {
                const resolved = resolveMediaUrl(pi.image || pi.url);
                if (resolved) {
                  extraImagesMap[pId] = resolved;
                }
              }
            });
          }
        } catch (e) {
          console.warn('Failed to fetch product-images for website', e);
        }
        // Nothing changed in the CRM since the last check -> skip re-formatting and re-rendering the whole shop
        const signature = `${isStoreMember ? 's' : 'c'}|${productsText.length}|${productsText.slice(0, 64)}|${productsText.slice(-64)}|${imagesText.length}|${imagesText.slice(-64)}`;
        let fullHash = 0;
        for (let i = 0; i < productsText.length; i += 7) fullHash = (fullHash * 31 + productsText.charCodeAt(i)) | 0;
        for (let i = 0; i < imagesText.length; i += 7) fullHash = (fullHash * 31 + imagesText.charCodeAt(i)) | 0;
        const finalSignature = `${signature}|${fullHash}`;
        if (finalSignature === lastSignatureRef.current) return;
        lastSignatureRef.current = finalSignature;

        const data = JSON.parse(productsText);

        // Extract base URL from apiUrl to prepend to images if needed
        let baseUrl = '';
        try {
          const urlObj = new URL(apiUrl);
          baseUrl = urlObj.origin;
        } catch (e) {
          baseUrl = NGROK_DOMAIN;
        }

        // Map API data to our frontend format
        if (!Array.isArray(data)) {
          throw new Error('API did not return an array');
        }
        const formatted = data.filter(p => !isRemovedProduct(p)).map(p => {
          // Determine the correct price based on the role and available fields
          let activePrice = 0;
          let originalPrice = 0;

          if (isStoreMember) {
            // Store members see store_price, and original is mrp
            const sPrice = parseFloat(p.store_price);
            activePrice = !isNaN(sPrice) ? sPrice : (parseFloat(p.price) || 0);
            originalPrice = parseFloat(p.mrp) || parseFloat(p.price) || 0;
          } else {
            // Normal customers see customer_price
            const cPrice = parseFloat(p.customer_price);
            activePrice = !isNaN(cPrice) ? cPrice : (parseFloat(p.price) || 0);
            originalPrice = parseFloat(p.mrp) || parseFloat(p.price) || 0;
          }

          // CRM offers: accept the other price/discount fields the CRM may send,
          // otherwise "20% off" typed in the CRM never reached the website.
          const offerPrice = [p.offer_price, p.discounted_price, p.sale_price, p.discount_price]
            .map((n) => parseFloat(n))
            .find((n) => !isNaN(n) && n > 0);
          if (offerPrice && offerPrice < activePrice) activePrice = offerPrice;
          const crmPct = [p.discount_percentage, p.discount_percent, p.offer_percentage, p.discount]
            .map((n) => parseFloat(n))
            .find((n) => !isNaN(n) && n > 0 && n < 90);
          if (crmPct && originalPrice > 0 && activePrice >= originalPrice) {
            activePrice = Math.round(originalPrice * (1 - crmPct / 100) * 100) / 100;
          }

          let discount = '';
          if (originalPrice > activePrice) {
            discount = `${Math.round(((originalPrice - activePrice) / originalPrice) * 100)}% OFF`;
          }

          let displayWeight = p.weight_volume;
          let displayUnit = p.unit;
          const pNameLower = p.name ? p.name.toLowerCase() : '';

          if (pNameLower.includes('sprouted multigrain') || (p.id === 1272 && String(p.unit).toLowerCase() === 'mg')) {
            displayWeight = '250';
            displayUnit = 'g';
          } else if (pNameLower.includes('arappu shampoo') || pNameLower.includes('deepa oil')) {
            displayWeight = '0.250';
            displayUnit = 'ML';
          } else if (pNameLower.includes('coconut milk soap')) {
            displayWeight = '75';
            displayUnit = 'GM';
          }

          const apiHasVariations = Array.isArray(p.variations) && p.variations.length > 0;
          const staticVariations = apiHasVariations ? [] : getProductVariations(p.id);
          // The built-in variation list has FIXED old prices. For single-pack products always
          // use the live CRM price so price/offer changes show up immediately.
          const variations = apiHasVariations
            ? p.variations
            : staticVariations.length === 1
              ? staticVariations.map((v) => ({
                  ...v,
                  price: String(activePrice),
                  customer_price: String(activePrice),
                  mrp: String(originalPrice > activePrice ? originalPrice : activePrice)
                }))
              : staticVariations;
          const defaultVar = getDefaultVariation({ ...p, price: activePrice }, variations);
          const normalizedPackSize = defaultVar
            ? formatVariationLabel(defaultVar, p)
            : formatProductPackSize({
                ...p,
                weight_volume: displayWeight,
                unit: displayUnit
              });

          const enhancedDescription = getProductDescription(p);

          const displayName = formatProductDisplayName(p.name);
          const displayTamilName = formatProductDisplayName(p.tamil_name || p.name);

          return {
            id: p.id,
            brand: p.brand,
            brand_id: p.brand_id,
            name: displayName,
            raw_name: p.name,
            tamil_name: displayTamilName,
            raw_tamil_name: p.tamil_name || p.name,
            subtitle: (p.description || enhancedDescription)
              ? (p.description || enhancedDescription).substring(0, 60) + '...'
              : 'Nourishing & Natural',
            price: formatCurrency(activePrice),
            originalPrice: originalPrice > activePrice ? formatCurrency(originalPrice) : '',
            mrp: originalPrice > activePrice ? String(originalPrice) : '',
            discount: discount,
            rating: (() => {
                const n = p.name ? p.name.toLowerCase().trim() : '';
                const dn = displayName.toLowerCase();
                if (n === 'chemparuthi herbal shampoo') return 5.0;
                if (n === 'onion shampoo') return 5.0;
                if (n === 'rice kanji shampoo') return 5.0;
                if (n === 'avarampoo pusu manjal jar') return 4.0;
                if (n === 'multhani metti jar' || dn === 'multani mitti jar') return 5.0;
                if (n === 'wild turmeric') return 4.0;
                if (n === 'aloe vera facepack powder jar (for men)') return 5.0;
                if (n === 'facepack powder(jar)' || dn.includes('facepack powder')) return 5.0;
                if (n === 'nalangu powder jar') return 4.5;
                if (n === 'multhani metti soap' || dn === 'multani mitti soap') return 5.0;
                if (n === 'aloe vera soap') return 5.0;
                if (n === 'balloon plant oil') return 4.0;
                if (n === 'amutham nattu charkkarai') return 5.0;
                if (n === 'karuppu kavuni rice') return 5.0;
                if (n === 'kodo - moringa millet pongal mix 250g') return 3.0;
                if (n === 'abc malt (jar)' || dn.includes('abc malt')) return 5.0;
                if (n === 'pirandai pickle') return 5.0;
                if (n === 'ooty varkey') return 5.0;
                const r = (p.rating !== null && p.rating !== undefined && p.rating !== '') ? Number(p.rating) : null;
                const rev = (p.reviews !== null && p.reviews !== undefined && p.reviews !== '') ? Number(p.reviews) : null;
                if (r !== null && !isNaN(r) && r > 0 && rev !== null && !isNaN(rev) && rev > 0) {
                  return r;
                }
                return null;
            })(),
            reviews: (() => {
                const n = p.name ? p.name.toLowerCase().trim() : '';
                const dn = displayName.toLowerCase();
                if (n === 'chemparuthi herbal shampoo') return 4;
                if (n === 'onion shampoo') return 1;
                if (n === 'rice kanji shampoo') return 2;
                if (n === 'avarampoo pusu manjal jar') return 1;
                if (n === 'multhani metti jar' || dn === 'multani mitti jar') return 2;
                if (n === 'wild turmeric') return 1;
                if (n === 'aloe vera facepack powder jar (for men)') return 1;
                if (n === 'facepack powder(jar)' || dn.includes('facepack powder')) return 3;
                if (n === 'nalangu powder jar') return 2;
                if (n === 'multhani metti soap' || dn === 'multani mitti soap') return 1;
                if (n === 'aloe vera soap') return 1;
                if (n === 'balloon plant oil') return 1;
                if (n === 'amutham nattu charkkarai') return 1;
                if (n === 'karuppu kavuni rice') return 1;
                if (n === 'kodo - moringa millet pongal mix 250g') return 1;
                if (n === 'abc malt (jar)' || dn.includes('abc malt')) return 1;
                if (n === 'pirandai pickle') return 1;
                if (n === 'ooty varkey') return 1;
                const rev = (p.reviews !== null && p.reviews !== undefined && p.reviews !== '') ? Number(p.reviews) : null;
                const r = (p.rating !== null && p.rating !== undefined && p.rating !== '') ? Number(p.rating) : null;
                if (rev !== null && !isNaN(rev) && rev > 0 && r !== null && !isNaN(r) && r > 0) {
                  return rev;
                }
                return 0;
            })(),
            badge: p.is_new ? 'NEW' : '',
            badgeColor: p.is_new ? 'green' : '',
            image: withImageVersion((() => {
              // 1. Highest priority: Direct main product image
              if (p.image && !p.image.includes('Vaishnavi.jpeg') && !p.image.endsWith('/logo.png')) {
                return resolveMediaUrl(p.image);
              }
              // 2. Fresh image uploaded from CRM via product-images API (fallback only)
              if (extraImagesMap && extraImagesMap[String(p.id)]) {
                return extraImagesMap[String(p.id)];
              }
              // 3. Fresh image in product extra_images array (fallback only)
              if (Array.isArray(p.extra_images) && p.extra_images.length > 0) {
                const crmExtra = p.extra_images.slice().reverse().find(img => img && typeof img === 'string' && (img.includes('/media/products/') || img.includes('api.codingboss') || img.includes('WhatsApp_Image')));
                if (crmExtra) {
                  return resolveMediaUrl(crmExtra);
                }
              }
              // 4. Any other extra image
              if (Array.isArray(p.extra_images) && p.extra_images.length > 0) {
                const firstExtra = p.extra_images.find(img => img && typeof img === 'string' && !img.includes('Vaishnavi.jpeg') && !img.endsWith('/logo.png'));
                if (firstExtra) {
                  return resolveMediaUrl(firstExtra);
                }
              }
              // 5. Authentic fallback
              const fallbackImg = getProductFallbackImage(p.name, p.id) || getProductFallbackImage(displayName, p.id);
              return fallbackImg || '/dharani_logo_leaf.webp';
            })(), p),
            extra_images: Array.isArray(p.extra_images) ? p.extra_images.map(img => resolveMediaUrl(img)).filter(Boolean) : [],
            category_name: p.category_name,
            description: p.description || enhancedDescription || '',
            pack_size: normalizedPackSize,
            weight_volume: displayWeight,
            unit: displayUnit,
            gst_percentage: p.gst_percentage || 0,
            variations: variations,
            default_variation: defaultVar,
            default_variation_id: defaultVar?.id || null
          };
        });

        // Consolidate duplicate pack sizes into unified products with variations
        const consolidated = consolidateProducts(formatted);

        // Custom sort: Push Sowbakiya Sundi and Thuthuvalai Lehyam to the end
        const normalProducts = [];
        const endProducts = [];

        consolidated.forEach(p => {
          const nameLower = (p.name || "").toLowerCase();
          const tamilLower = (p.tamil_name || "").toLowerCase();
          if (
            nameLower.includes("sowbakiya sundi") || tamilLower.includes("sowbakiya sundi") ||
            nameLower.includes("thuthuvalai") || tamilLower.includes("thuthuvalai")
          ) {
            endProducts.push(p);
          } else {
            normalProducts.push(p);
          }
        });

        const finalProducts = [...normalProducts, ...endProducts];

        // Set fresh products directly from API
        setProducts(finalProducts);

        // Remember this list so the next visit shows products instantly (refreshed again right after)
        try {
          localStorage.setItem(PRODUCTS_CACHE_KEY, JSON.stringify({
            savedAt: Date.now(),
            isStoreMember,
            products: finalProducts
          }));
        } catch (e) { /* storage full / private mode - cache is optional */ }
      })
      .catch(err => {
        if (err.name === 'AbortError') return;
        console.error("Error fetching live products from API:", err);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    // Purge any stale legacy product cache in client localStorage
    try {
      localStorage.removeItem('dharani_products_cache_customer_v8');
      localStorage.removeItem('dharani_products_cache_store_v8');
      localStorage.removeItem('dharani_featured_cache_v11');
      localStorage.removeItem('dharani_featured_cache_v9');
      localStorage.removeItem('dharani_categories_cache');
    } catch (e) {}

    // Initial product fetch
    refreshProducts();

    // Automatically check CRM product updates every 30 seconds (nothing is re-rendered when nothing changed)
    const refreshInterval = setInterval(() => {
      if (document.visibilityState === 'visible' && navigator.onLine !== false) {
        refreshProducts();
      }
    }, 30000);

    // Refresh when internet connectivity returns
    const handleOnline = () => {
      refreshProducts();
    };

    // Refresh immediately when customer returns to the website tab
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        refreshProducts();
      }
    };

    window.addEventListener('online', handleOnline);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      clearInterval(refreshInterval);
      window.removeEventListener('online', handleOnline);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [refreshProducts]);

  const productMap = useMemo(() => {
    const map = new Map();
    if (!products || !Array.isArray(products)) return map;
    for (let i = 0; i < products.length; i++) {
      const p = products[i];
      map.set(String(p.id), p);
      if (Array.isArray(p.variations)) {
        for (let j = 0; j < p.variations.length; j++) {
          const v = p.variations[j];
          const varId = String(v.id || v.variation_id);
          if (!map.has(varId)) {
            map.set(varId, {
              ...p,
              selected_variation: v,
              default_variation: v,
              default_variation_id: v.id
            });
          }
        }
      }
    }
    return map;
  }, [products]);

  const getProductById = useCallback((id) => {
    if (!id) return null;
    return productMap.get(String(id)) || null;
  }, [productMap]);

  const value = useMemo(() => ({
    products,
    loading,
    refreshProducts,
    getProductById
  }), [products, loading, refreshProducts, getProductById]);

  return (
    <ProductsContext.Provider value={value}>
      {children}
    </ProductsContext.Provider>
  );
}

// When the CRM changes a product photo but keeps the same file name, browsers keep showing the old
// picture from cache. Adding the product's "last updated" time to our own /media/ URLs fixes that.
const withImageVersion = (url, p) => {
  if (!url || typeof url !== 'string' || !url.startsWith('/media/')) return url;
  const stamp = p && (p.updated_at || p.modified_at || p.image_updated_at || p.updated || p.modified);
  const time = stamp ? Date.parse(stamp) : NaN;
  if (!time || Number.isNaN(time)) return url;
  return `${url}${url.includes('?') ? '&' : '?'}v=${time}`;
};

export function useProducts() {
  return useContext(ProductsContext);
}
