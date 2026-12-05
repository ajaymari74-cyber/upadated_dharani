/**
 * searchHelper.js
 * Intelligent, verified, and relevance-ranked product search for Dharani Herbbals storefront.
 *
 * Requirements:
 * - Matches across: Name, Tamil Name, Category, Description, Verified Ingredients, Verified Keywords & Synonyms.
 * - Handles case insensitivity, trimming, and spacing variants (e.g. "hairfall" vs "hair fall" vs "hair-fall").
 * - Supports multi-word queries (e.g. "hibiscus shampoo", "onion shampoo", "shampoo for hair fall").
 * - Precision: Multi-word queries require all core query concepts to be present in the product.
 * - Ranks exact product title and direct keyword matches above partial ingredient matches.
 * - Returns only genuine matching products without false positives or exaggerated claims.
 */

import { getProductDescription, getProductIngredients, getProductDirections } from '../data/productCatalogData.js';
import { getProductSearchKeywords } from './productSeo.js';

/**
 * Normalizes a string: trims, lowercases, removes excessive punctuation, and collapses spaces.
 */
export function normalizeSearchTerm(str = '') {
  if (!str) return '';
  return String(str)
    .toLowerCase()
    .replace(/['’]/g, '')             // remove apostrophes
    .replace(/[^\w\s\u0B80-\u0BFF]/gi, ' ') // keep letters, numbers, spaces, and Tamil Unicode
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Produces a spaceless version of a string for spacing-agnostic matching
 * (e.g., "hair fall" -> "hairfall", "face pack" -> "facepack").
 */
export function toCompactTerm(str = '') {
  return normalizeSearchTerm(str).replace(/\s+/g, '');
}

/**
 * Simple English singular form so "soaps" finds "soap", "oils" finds "oil", "pickles" finds "pickle".
 */
export function toSingularTerm(term = '') {
  const t = String(term);
  if (t.length > 4 && t.endsWith('ies')) return t.slice(0, -3) + 'y';
  if (t.length > 4 && /(ches|shes|xes|ses)$/.test(t)) return t.slice(0, -2);
  if (t.length > 3 && t.endsWith('s') && !t.endsWith('ss')) return t.slice(0, -1);
  return t;
}

/** Edit distance (small strings only) used to forgive typing mistakes like "shampo" or "turmaric". */
function editDistance(a, b, max) {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  const prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let last = prev[0];
    prev[0] = i;
    let rowMin = prev[0];
    for (let j = 1; j <= b.length; j++) {
      const tmp = prev[j];
      prev[j] = a[i - 1] === b[j - 1] ? last : Math.min(last, prev[j], prev[j - 1]) + 1;
      last = tmp;
      if (prev[j] < rowMin) rowMin = prev[j];
    }
    if (rowMin > max) return max + 1;
  }
  return prev[b.length];
}

/** Typo-tolerant match against the words of the product name / category only (keeps results relevant). */
function fuzzyNameMatch(productData, term) {
  const t = toCompactTerm(term);
  if (t.length < 4) return false;
  const max = t.length >= 8 ? 2 : 1;
  const ts = toSingularTerm(t);
  return productData.nameWords.some((cw) =>
    editDistance(t, cw, max) <= max || editDistance(ts, toSingularTerm(cw), max) <= max
  );
}

/** Exact -> plural/singular -> typo-tolerant. */
function termMatchesLoosely(productData, term) {
  if (!term) return true;
  if (productContainsTerm(productData, term)) return true;
  const singular = toSingularTerm(term);
  if (singular !== term && productContainsTerm(productData, singular)) return true;
  return fuzzyNameMatch(productData, term);
}

/**
 * Checks if a single term exists anywhere in the product record.
 */
function productContainsTerm(productData, term) {
  if (!term) return true;
  const compact = toCompactTerm(term);

  // Name & Tamil
  if (productData.name.includes(term) || productData.compactName.includes(compact)) return true;
  if (productData.rawName && (productData.rawName.includes(term) || (productData.compactRawName && productData.compactRawName.includes(compact)))) return true;
  if (productData.tamil.includes(term) || productData.compactTamil.includes(compact)) return true;

  // Category
  if (productData.category.includes(term) || productData.compactCategory.includes(compact)) return true;

  // Keywords & Synonyms
  for (let i = 0; i < productData.keywords.length; i++) {
    if (productData.keywords[i].includes(term) || productData.compactKeywords[i].includes(compact)) return true;
  }

  // Ingredients
  if (productData.ingredients.includes(term) || productData.compactIngredients.includes(compact)) return true;

  // Description
  if (productData.desc.includes(term) || productData.compactDesc.includes(compact)) return true;

  return false;
}

const productIndexCache = new WeakMap();

/**
 * Builds (and caches per product object) everything the search needs to know about a product.
 * Includes the names of products that were merged into this one, so no variant is ever unsearchable.
 */
function getProductIndex(product) {
  const cached = productIndexCache.get(product);
  if (cached) return cached;

  const aliasText = Array.isArray(product.search_aliases) ? product.search_aliases.join(' ') : '';
  const pName = (product.name || '').toLowerCase();
  const rawPName = `${product.raw_name || ''} ${aliasText}`.trim().toLowerCase();
  const pTamil = `${product.tamil_name || ''} ${product.raw_tamil_name || ''}`.trim().toLowerCase();
  const pCategory = (product.category_name || '').toLowerCase();
  const pDesc = (getProductDescription(product) || product.description || '').toLowerCase();
  const ingredients = (getProductIngredients(product) || []).join(' ').toLowerCase();
  const keywords = (getProductSearchKeywords(product) || []).map(k => k.toLowerCase());

  // Variation / pack names (e.g. "100 g", "500 ml") so size words are searchable too
  const variationText = Array.isArray(product.variations)
    ? product.variations.map(v => `${v.variation_name || ''}`).join(' ').toLowerCase()
    : '';
  if (variationText) keywords.push(variationText);

  // Confirmed spelling variations support (e.g. Multani Mitti <-> Multhani Metti, Peel <-> Peal)
  if (/multh?ani|\bm[ie]tt?[iy]\b/.test(`${pName} ${rawPName}`)) {
    keywords.push(
      'multani mitti', 'multhani metti', 'multani metti', 'multhani mitti', 'multanimitti',
      'multani', 'multhani', 'mitti', 'metti', 'mitty', 'fullers earth', "fuller's earth"
    );
  }
  if (pName.includes('peel') || rawPName.includes('peal')) {
    keywords.push('peel', 'peal');
  }

  const nameWords = `${pName} ${rawPName} ${pCategory}`
    .split(' ')
    .filter(w => w.length >= 3)
    .map(w => toCompactTerm(w))
    .filter(Boolean);

  const data = {
    name: pName,
    compactName: toCompactTerm(pName),
    rawName: rawPName,
    compactRawName: toCompactTerm(rawPName),
    tamil: pTamil,
    compactTamil: toCompactTerm(pTamil),
    category: pCategory,
    compactCategory: toCompactTerm(pCategory),
    desc: pDesc,
    compactDesc: toCompactTerm(pDesc),
    ingredients,
    compactIngredients: toCompactTerm(ingredients),
    keywords,
    compactKeywords: keywords.map(k => toCompactTerm(k)),
    nameWords: Array.from(new Set(nameWords))
  };
  productIndexCache.set(product, data);
  return data;
}

/**
 * Computes a relevance score for a product given a user search query.
 * Returns > 0 if the product matches, 0 if it does not match.
 *
 * @param {Object} product - Product record
 * @param {string} query - Raw search query
 * @returns {number} Relevance score (higher is better)
 */
export function getProductSearchScore(product, query) {
  if (!product) return 0;
  if (!query || !query.trim()) return 1;

  const rawQuery = query.trim().toLowerCase();
  const normQuery = normalizeSearchTerm(query);
  const compactQuery = toCompactTerm(query);

  if (!normQuery) return 1;

  // Searchable text of a product is built ONCE per product and cached (not on every keystroke)
  const productData = getProductIndex(product);
  const pName = productData.name;
  const pCategory = productData.category;
  const pDesc = productData.desc;
  const ingredients = productData.ingredients;
  const keywords = productData.keywords;

  // Check spacing-equivalence for whole query first (e.g. "hairfall" vs "hair fall")
  const wholeQueryMatches = productContainsTerm(productData, rawQuery) ||
    productContainsTerm(productData, normQuery) ||
    productData.compactName.includes(compactQuery) ||
    (productData.compactRawName && productData.compactRawName.includes(compactQuery)) ||
    productData.compactKeywords.some(k => k && (k.includes(compactQuery) || compactQuery.includes(k)));

  // Multi-token handling (e.g. "hibiscus shampoo", "onion shampoo", "baby shampoo")
  const stopWords = new Set(['for', 'in', 'and', 'the', 'with', 'from', 'of', 'to', 'a', 'an']);
  const queryTokens = normQuery.split(' ').filter(t => t.length > 1 && !stopWords.has(t));

  // Pack-type words ("jar", "pouch", "bottle"...) are optional: the store strips them from product
  // names, so "multani mitti jar" must still find "Multani Mitti". Ignored only when other words exist.
  const packagingWords = new Set(['jar', 'jars', 'pouch', 'pouches', 'bottle', 'bottles', 'pack', 'packet', 'packets', 'box', 'tin', 'pet', 'sachet', 'tube', 'nr', 'po']);
  const coreTokens = queryTokens.filter(t => !packagingWords.has(t));
  const matchTokens = coreTokens.length > 0 ? coreTokens : queryTokens;

  // If multi-word, ALL significant tokens must be present in the product
  if (matchTokens.length > 1) {
    // Special case: if the query itself is a spaced variation of a single concept like "hair fall",
    // and the product contains "hairfall" or "hair fall", it matches as a whole concept.
    const allTokensPresent = matchTokens.every(token => termMatchesLoosely(productData, token));
    
    if (!allTokensPresent && !wholeQueryMatches) {
      return 0; // Does NOT match all required query terms
    }
  } else if (!wholeQueryMatches && !termMatchesLoosely(productData, matchTokens[0] || normQuery)) {
    return 0;
  }

  // ─── SCORING & RANKING ───
  let score = 50; // Base score for matching

  // 1. Direct Name Match
  if (pName === rawQuery || pName === normQuery) {
    score += 500;
  } else if (pName.startsWith(rawQuery) || pName.startsWith(normQuery)) {
    score += 350;
  } else if (pName.includes(rawQuery) || pName.includes(normQuery)) {
    score += 250;
  } else if (productData.compactName.includes(compactQuery)) {
    score += 220;
  }

  // 2. Keyword & Specific Synonym Matches
  for (const kw of keywords) {
    const normKw = normalizeSearchTerm(kw);
    const compactKw = toCompactTerm(kw);
    if (normKw === normQuery || compactKw === compactQuery) {
      score += 200;
    } else if (normKw.includes(normQuery) || compactKw.includes(compactQuery)) {
      score += 150;
    }
  }

  // 3. Multi-token specific name boosts
  if (matchTokens.length > 1) {
    const nameMatches = matchTokens.filter(t => pName.includes(t) || productData.compactName.includes(toCompactTerm(t))).length;
    if (nameMatches === matchTokens.length) {
      score += 300; // Entire multi-word query in product name!
    } else {
      score += nameMatches * 70;
    }
  }

  // 3b. Pack word typed by the customer ("jar", "pouch"...) -> that exact pack type ranks first
  const typedPackWords = queryTokens.filter(t => packagingWords.has(t));
  if (typedPackWords.length > 0 && coreTokens.length > 0) {
    if (typedPackWords.some(t => pName.includes(t) || productData.rawName.includes(t))) {
      score += 150;
    }
  }

  // 4. Category Match
  if (pCategory === normQuery || productData.compactCategory === compactQuery) {
    score += 100;
  } else if (pCategory.includes(normQuery) || productData.compactCategory.includes(compactQuery)) {
    score += 60;
  }

  // 5. Verified Ingredients & Description
  if (ingredients.includes(rawQuery) || ingredients.includes(normQuery)) {
    score += 60;
  }
  if (pDesc.includes(rawQuery) || pDesc.includes(normQuery)) {
    score += 30;
  }

  return score;
}

/**
 * Checks if a product matches a search query (boolean check)
 */
export function isProductSearchMatch(product, query) {
  return getProductSearchScore(product, query) > 0;
}

/**
 * Filter and sort a list of products by search relevance
 *
 * @param {Array} products - Array of product records
 * @param {string} query - User search query
 * @returns {Array} Filtered and ranked matching products
 */
export function searchProducts(products = [], query = '') {
  if (!Array.isArray(products)) return [];
  if (!query || !query.trim()) return products;

  return products
    .map(p => ({ product: p, score: getProductSearchScore(p, query) }))
    .filter(item => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .map(item => item.product);
}


