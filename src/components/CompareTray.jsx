import { Link, useLocation } from 'react-router-dom';
import { X, ArrowLeftRight } from 'lucide-react';
import { useCompare, MAX_COMPARE_ITEMS } from '../context/CompareContext';
import { resolveMediaUrl } from '../services/api';
import { formatProductDisplayName } from '../utils/productFormatters';
import './CompateTray.css';

const HIDDEN_ROUTES = ['/compare', '/cart', '/checkout'];

const getThumb = (product) => {
  const raw = typeof product.image === 'string' ? product.image.split(',')[0].trim() : '';
  if (raw) return resolveMediaUrl(raw);
  return '/dharani_logo_leaf.webp';
};

export default function CompareTray() {
  const { pathname } = useLocation();
  const { compareItems, notice, removeFromCompare, clearCompare } = useCompare();

  if (compareItems.length === 0) return null;
  if (HIDDEN_ROUTES.includes(pathname) || pathname.startsWith('/admin') || pathname.startsWith('/ad/')) return null;

  const canCompare = compareItems.length >= 2;
  const emptySlots = Array.from({ length: Math.max(0, MAX_COMPARE_ITEMS - compareItems.length) });

  return (
    <div className="compare-tray" role="region" aria-label="Product comparison">
      {notice && <div className="compare-tray-notice" role="status">{notice}</div>}
      <div className="compare-tray-inner">
        <div className="compare-tray-slots">
          {compareItems.map((p) => (
            <div className="compare-tray-slot filled" key={p.id}>
              <img
                src={getThumb(p)}
                alt={formatProductDisplayName(p.name)}
                onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = '/logo.png'; }}
              />
              <button
                type="button"
                className="compare-tray-remove"
                onClick={() => removeFromCompare(p.id)}
                aria-label={`Remove ${formatProductDisplayName(p.name)} from comparison`}
              >
                <X size={12} strokeWidth={3} />
              </button>
            </div>
          ))}
          {emptySlots.map((_, i) => (
            <div className="compare-tray-slot empty" key={`empty-${i}`} aria-hidden="true">+</div>
          ))}
        </div>

        <div className="compare-tray-text">
          <strong>{compareItems.length} of {MAX_COMPARE_ITEMS} selected</strong>
          <span>{canCompare ? 'Ready to compare' : 'Add one more to compare'}</span>
        </div>

        <div className="compare-tray-actions">
          <button type="button" className="compare-tray-clear" onClick={clearCompare}>Clear</button>
          {canCompare ? (
            <Link to="/compare" className="compare-tray-go">
              <ArrowLeftRight size={16} /> Compare
            </Link>
          ) : (
            <span className="compare-tray-go disabled" aria-disabled="true">
              <ArrowLeftRight size={16} /> Compare
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
