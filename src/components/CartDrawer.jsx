
import { useEffect, useRef, useState } from 'react';
import { X, Trash2, ShoppingBag, Truck, Check } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useLanguage } from '../context/LanguageContext';
import {
  formatVariationLabel,
  formatProductPackSize,
  formatProductDisplayName,
  formatCurrency,
} from '../utils/productFormatters';
import { COMPANY_FACTS } from '../data/companyFacts';
import SmartCartImage from './SmartCartImage';
import './CartDrawer.css';
import dharaniLogo from '../assets/dharani_logo_leaf.png';

const BRAND_LOGO_SRC = '/dharani_logo_leaf.webp';

export default function CartDrawer() {
  const {
    isCartOpen,
    closeCart,
    cartItems,
    removeFromCart,
    updateQuantity,
    cartTotal,
    shippingCost,
  } = useCart();

  const { language } = useLanguage();
  const navigate = useNavigate();
  const checkoutHandledRef = useRef(false);

  const [showAddedNotice, setShowAddedNotice] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);

  const totalQty = cartItems.reduce(
    (sum, item) => sum + (item.quantity || 1),
    0
  );

  const prevTotalQtyRef = useRef(totalQty);

  // Show celebration only when a product is added
  useEffect(() => {
    if (totalQty > prevTotalQtyRef.current) {
      setShowAddedNotice(true);
      setShowConfetti(true);

      const noticeTimer = setTimeout(() => {
        setShowAddedNotice(false);
      }, 1800);

      const confettiTimer = setTimeout(() => {
        setShowConfetti(false);
      }, 1200);

      prevTotalQtyRef.current = totalQty;

      return () => {
        clearTimeout(noticeTimer);
        clearTimeout(confettiTimer);
      };
    }

    prevTotalQtyRef.current = totalQty;
  }, [totalQty]);

  const freeThreshold =
    COMPANY_FACTS?.shipping?.freeShippingThreshold || 750;

  const isFreeShipping = shippingCost === 0;

  const remainingForFree = Math.max(
    0,
    freeThreshold - cartTotal
  );

  const progressPercent = Math.min(
    100,
    Math.max(
      0,
      Math.round((cartTotal / freeThreshold) * 100)
    )
  );

  // Close drawer using Escape key
  useEffect(() => {
    if (!isCartOpen) return;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') closeCart();
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isCartOpen, closeCart]);

  // Checkout
  const handleCheckout = (e) => {
    if (e) {
      if (typeof e.preventDefault === 'function') {
        e.preventDefault();
      }

      if (typeof e.stopPropagation === 'function') {
        e.stopPropagation();
      }
    }

    if (checkoutHandledRef.current) return;

    checkoutHandledRef.current = true;

    setTimeout(() => {
      checkoutHandledRef.current = false;
    }, 800);

    closeCart();
    navigate('/checkout');
  };

  return (
    <>
      <div
        className={`cart-backdrop ${isCartOpen ? 'open' : ''}`}
        onClick={closeCart}
        aria-hidden="true"
      />

      <aside
        className={`cart-drawer ${isCartOpen ? 'open' : ''}`}
        aria-label="Shopping Cart Drawer"
      >
        <div
          className="cart-logo-bg"
          style={{
            backgroundImage: `url("${BRAND_LOGO_SRC}")`,
          }}
          aria-hidden="true"
        />

        {/* Header */}
        <div className="cart-header">
          <div className="cart-title">
            <span className="cart-brand-mark">
              <img
                src={BRAND_LOGO_SRC}
                alt=""
                className="cart-brand-logo"
              />
            </span>

            <ShoppingBag
              size={17}
              className="cart-title-icon"
            />

            <h2>Your Cart</h2>

            <span className="cart-count-badge">
              {cartItems.length}
            </span>
          </div>

          <button
            type="button"
            className="cart-close-btn"
            onClick={closeCart}
            aria-label="Close Cart"
          >
            <X size={17} />
          </button>
        </div>

        {/* Added Successfully */}
        <div
          className={`cart-added-pill ${
            showAddedNotice ? 'visible' : ''
          }`}
          role="status"
          aria-live="polite"
        >
          <span className="cart-added-pill-icon">
            <Check size={13} strokeWidth={3} />
          </span>

          <span>Added successfully</span>
        </div>

        {/* Confetti Animation */}
        {showConfetti && (
          <div
            className="cart-confetti"
            aria-hidden="true"
          >
            {Array.from({ length: 8 }).map((_, index) => (
              <span key={index} />
            ))}
          </div>
        )}

        {/* Cart Body */}
        <div className="cart-body">
          {cartItems.length === 0 ? (
            <div className="cart-empty">
              <div className="cart-empty-icon-ring">
                <ShoppingBag
                  size={28}
                  className="cart-empty-icon"
                />
              </div>

              <p>Your cart is empty.</p>

              <button
                type="button"
                className="btn-continue-shopping"
                onClick={closeCart}
              >
                Continue Shopping
              </button>
            </div>
          ) : (
            <ul className="cart-item-list">
              {cartItems.map((item) => {
                const packLabel = item.variation_name
                  ? formatVariationLabel(
                      item.variation_name,
                      item
                    )
                  : item.pack_size ||
                    formatProductPackSize(item);

                return (
                  <li
                    key={item.id}
                    className="cart-item"
                  >
                    <div className="cart-item-img-wrapper">
                      <SmartCartImage
                        src={item.image || BRAND_LOGO_SRC}
                        alt={item.name}
                        className="cart-item-img"
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src = BRAND_LOGO_SRC;
                        }}
                      />
                    </div>

                    <div className="cart-item-details">
                      <div className="cart-item-top">
                        <h3 className="cart-item-name">
                          {language === 'ta' &&
                          item.tamil_name
                            ? formatProductDisplayName(
                                item.tamil_name
                              )
                            : formatProductDisplayName(
                                item.name
                              )}
                        </h3>

                        {item.isBundle && (
                          <span className="cart-combo-badge">
                            COMBO
                          </span>
                        )}
                      </div>

                      {packLabel && (
                        <p className="cart-item-variation">
                          {packLabel}
                        </p>
                      )}

                      {item.isBundle &&
                        item.bundleItems && (
                          <p className="cart-bundle-summary">
                            {item.bundleItems
                              .map(
                                (b) =>
                                  `${b.quantity}x ${formatProductDisplayName(
                                    b.name
                                  )}`
                              )
                              .join(' + ')}
                          </p>
                        )}

                      <div className="cart-item-price-row">
                        <span className="cart-item-price">
                          {formatCurrency(item.price)}
                        </span>

                        {item.isBundle &&
                          item.regularPrice >
                            item.offerPrice && (
                            <span className="cart-item-strike">
                              {formatCurrency(
                                item.regularPrice
                              )}
                            </span>
                          )}
                      </div>

                      <div className="cart-item-actions">
                        <div className="cart-qty-controls">
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(item.id, -1)
                            }
                            aria-label="Decrease quantity"
                          >
                            -
                          </button>

                          <span>{item.quantity}</span>

                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(item.id, 1)
                            }
                            aria-label="Increase quantity"
                          >
                            +
                          </button>
                        </div>

                        <button
                          type="button"
                          className="cart-remove-btn"
                          onClick={() =>
                            removeFromCart(item.id)
                          }
                          aria-label="Remove item"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Footer */}
        {cartItems.length > 0 && (
          <div className="cart-footer">
            <div className="drawer-shipping-progress">
              <div className="drawer-shipping-header">
                <Truck
                  size={14}
                  className="drawer-shipping-icon"
                />

                <span>
                  {isFreeShipping
                    ? "Congratulations! You've unlocked FREE shipping!"
                    : `Add ${formatCurrency(
                        remainingForFree
                      )} more to enjoy FREE shipping!`}
                </span>
              </div>

              <div className="drawer-shipping-bar-bg">
                <div
                  className="drawer-shipping-bar-fill"
                  style={{
                    width: `${progressPercent}%`,
                  }}
                />
              </div>
            </div>

            <div className="drawer-shipping-rows">
              <div className="drawer-row">
                <span>Subtotal</span>

                <span>
                  {formatCurrency(cartTotal, {
                    showDecimals: true,
                  })}
                </span>
              </div>

              <div className="drawer-row">
                <span>Shipping</span>

                {shippingCost === 0 ? (
                  <span className="drawer-free-tag">
                    FREE
                  </span>
                ) : (
                  <span>
                    {formatCurrency(shippingCost, {
                      showDecimals: true,
                    })}
                  </span>
                )}
              </div>

              <div className="drawer-row total">
                <span>Total</span>

                <span className="cart-total-price">
                  {formatCurrency(
                    cartTotal + (shippingCost || 0),
                    {
                      showDecimals: true,
                    }
                  )}
                </span>
              </div>
            </div>

            <div className="cart-footer-buttons">
              <button
                type="button"
                className="btn-view-cart"
                onClick={() => {
                  closeCart();
                  navigate('/cart');
                }}
              >
                View Full Cart
              </button>

              <button
                type="button"
                className="btn-checkout"
                onClick={handleCheckout}
                aria-label="Proceed to Checkout"
              >
                Proceed to Checkout
              </button>
            </div>
          </div>
        )}
      </aside>
    </>
  );
}
