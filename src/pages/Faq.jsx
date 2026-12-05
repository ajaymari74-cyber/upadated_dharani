import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { 
  ArrowLeft, Search, X, ChevronDown, ChevronUp, HelpCircle, Phone, 
  MessageCircle, Mail, Truck, RefreshCw, ShieldCheck, Sparkles, ExternalLink 
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import Footer from '../components/Footer';
import SeoHead from '../components/SeoHead';
import './Faq.css';

const FAQ_DATA = [
  // 01. Products
  {
    id: 1,
    category: 'products',
    questionEn: 'What ingredients are used in Dharani Herbbals products?',
    questionTa: 'What ingredients are used in Dharani Herbbals products?',
    answerEn: 'Our products are formulated using herbs, botanical ingredients and other product-specific components inspired by traditional Siddha and herbal practices. Ingredients vary across our product range. Please refer to the individual product page or packaging for the complete ingredient information.',
    answerTa: 'Our products are formulated using herbs, botanical ingredients and other product-specific components inspired by traditional Siddha and herbal practices. Ingredients vary across our product range. Please refer to the individual product page or packaging for the complete ingredient information.'
  },
  {
    id: 2,
    category: 'products',
    questionEn: 'How can I check the shelf life of a product?',
    questionTa: 'How can I check the shelf life of a product?',
    answerEn: 'The manufacturing date, expiry or best-before date and storage instructions are provided on the product packaging. Please check the label before use and follow the recommended storage conditions. Shelf life may vary depending on the product.',
    answerTa: 'The manufacturing date, expiry or best-before date and storage instructions are provided on the product packaging. Please check the label before use and follow the recommended storage conditions. Shelf life may vary depending on the product.'
  },

  // 02. Product Usage
  {
    id: 3,
    category: 'usage',
    questionEn: 'How should I use Chemparuthi Shampoo, Hair Oil or Nalangu Maavu?',
    questionTa: 'How should I use Chemparuthi Shampoo, Hair Oil or Nalangu Maavu?',
    answerEn: 'Each product has its own recommended method of use. Follow the directions provided on the respective product label or product page. If you need clarification about the application, frequency or quantity, please contact our customer support team.',
    answerTa: 'Each product has its own recommended method of use. Follow the directions provided on the respective product label or product page. If you need clarification about the application, frequency or quantity, please contact our customer support team.'
  },
  {
    id: 4,
    category: 'usage',
    questionEn: 'Can I use herbal products if I have sensitive skin? Are they suitable for children?',
    questionTa: 'Can I use herbal products if I have sensitive skin? Are they suitable for children?',
    answerEn: 'Product suitability depends on the formulation and individual sensitivity. Natural ingredients may also cause allergic reactions in some people. Review the ingredient list before use. For infants and young children, check the specific product instructions and consult a qualified healthcare professional before use. Discontinue use if irritation occurs.',
    answerTa: 'Product suitability depends on the formulation and individual sensitivity. Natural ingredients may also cause allergic reactions in some people. Review the ingredient list before use. For infants and young children, check the specific product instructions and consult a qualified healthcare professional before use. Discontinue use if irritation occurs.'
  },

  // 03. Shipping
  {
    id: 5,
    category: 'shipping',
    questionEn: 'How long does it take to process and deliver an order?',
    questionTa: 'How long does it take to process and deliver an order?',
    answerEn: 'Orders are generally processed and dispatched within 1–2 business days, excluding Sundays and national public holidays.\n\nEstimated delivery after dispatch:\n• Tamil Nadu: 2–3 business days.\n• Rest of India: 3–7 business days.\n\nDelivery timelines are estimates and may vary depending on the destination and courier operations.',
    answerTa: 'Orders are generally processed and dispatched within 1–2 business days, excluding Sundays and national public holidays.\n\nEstimated delivery after dispatch:\n• Tamil Nadu: 2–3 business days.\n• Rest of India: 3–7 business days.\n\nDelivery timelines are estimates and may vary depending on the destination and courier operations.'
  },
  {
    id: 6,
    category: 'shipping',
    questionEn: 'How can I track my order? Which courier services do you use?',
    questionTa: 'How can I track my order? Which courier services do you use?',
    answerEn: 'After dispatch and courier handover, we share the AWB tracking number and tracking link through SMS and email. You can also track your shipment through the Track Order page on our website. We use courier partners such as DTDC, Professional Couriers and India Post, depending on service availability and destination.',
    answerTa: 'After dispatch and courier handover, we share the AWB tracking number and tracking link through SMS and email. You can also track your shipment through the Track Order page on our website. We use courier partners such as DTDC, Professional Couriers and India Post, depending on service availability and destination.'
  },

  // 04. Payments
  {
    id: 7,
    category: 'payments',
    questionEn: 'Which payment methods are available? Is Cash on Delivery offered?',
    questionTa: 'Which payment methods are available? Is Cash on Delivery offered?',
    answerEn: 'Available payment methods are displayed during checkout. Cash on Delivery (COD) is offered only for eligible orders and serviceable PIN codes. If available for your order, the option will appear before you complete your purchase.',
    answerTa: 'Available payment methods are displayed during checkout. Cash on Delivery (COD) is offered only for eligible orders and serviceable PIN codes. If available for your order, the option will appear before you complete your purchase.'
  },
  {
    id: 8,
    category: 'payments',
    questionEn: 'Is it safe to make online payments through the website?',
    questionTa: 'Is it safe to make online payments through the website?',
    answerEn: "Online payments are processed through the payment service providers made available during checkout. Follow the payment provider's instructions when completing a transaction. Never share your OTP, card PIN, CVV or banking password through calls, messages or emails, including with anyone claiming to represent Dharani Herbbals.",
    answerTa: "Online payments are processed through the payment service providers made available during checkout. Follow the payment provider's instructions when completing a transaction. Never share your OTP, card PIN, CVV or banking password through calls, messages or emails, including with anyone claiming to represent Dharani Herbbals."
  },

  // 05. Orders
  {
    id: 9,
    category: 'orders',
    questionEn: 'How will I know if my order has been successfully placed?',
    questionTa: 'How will I know if my order has been successfully placed?',
    answerEn: 'After successfully placing your order, you should receive an order confirmation through the contact details provided during checkout. Keep your Order ID for future reference. If you do not receive confirmation, contact our support team with the details used when placing your order.',
    answerTa: 'After successfully placing your order, you should receive an order confirmation through the contact details provided during checkout. Keep your Order ID for future reference. If you do not receive confirmation, contact our support team with the details used when placing your order.'
  },
  {
    id: 10,
    category: 'orders',
    questionEn: 'Can I cancel my order after placing it?',
    questionTa: 'Can I cancel my order after placing it?',
    answerEn: 'You may request cancellation free of charge before dispatch. Contact us as early as possible through WhatsApp or phone at +91 97881 22001 and provide your Order ID. Approved prepaid cancellation refunds are initiated within 5–7 business days after confirmation. Orders already dispatched or handed over to the courier cannot be cancelled while in transit.',
    answerTa: 'You may request cancellation free of charge before dispatch. Contact us as early as possible through WhatsApp or phone at +91 97881 22001 and provide your Order ID. Approved prepaid cancellation refunds are initiated within 5–7 business days after confirmation. Orders already dispatched or handed over to the courier cannot be cancelled while in transit.'
  },

  // 06. Returns & Refunds
  {
    id: 11,
    category: 'returns',
    questionEn: 'What should I do if I receive a damaged, defective, expired or incorrect product?',
    questionTa: 'What should I do if I receive a damaged, defective, expired or incorrect product?',
    answerEn: 'Report the issue within 48 hours of delivery. Share your Order ID along with clear photographs of the product, packaging and shipping label. An unboxing video may also be provided as supporting evidence. Contact us through WhatsApp at +91 97881 22001 or email info@dharaniherbbals.in. All requests are subject to verification and approval.',
    answerTa: 'Report the issue within 48 hours of delivery. Share your Order ID along with clear photographs of the product, packaging and shipping label. An unboxing video may also be provided as supporting evidence. Contact us through WhatsApp at +91 97881 22001 or email info@dharaniherbbals.in. All requests are subject to verification and approval.'
  },
  {
    id: 12,
    category: 'returns',
    questionEn: 'What is the return eligibility? When will I receive my refund?',
    questionTa: 'What is the return eligibility? When will I receive my refund?',
    answerEn: 'Opened, unsealed or used products are generally not eligible for return or replacement. Unopened products with intact seals may be considered subject to prior approval and the applicable Return & Refund Policy.\n\nFor eligible and approved return or refund requests, refunds are initiated to the original payment method within 7–10 business days. The time taken for the amount to appear in your account may depend on your bank or payment provider.',
    answerTa: 'Opened, unsealed or used products are generally not eligible for return or replacement. Unopened products with intact seals may be considered subject to prior approval and the applicable Return & Refund Policy.\n\nFor eligible and approved return or refund requests, refunds are initiated to the original payment method within 7–10 business days. The time taken for the amount to appear in your account may depend on your bank or payment provider.'
  },

  // 07. Business Enquiries
  {
    id: 13,
    category: 'wholesale',
    questionEn: 'Are bulk purchases or wholesale orders available?',
    questionTa: 'Are bulk purchases or wholesale orders available?',
    answerEn: 'We welcome enquiries from businesses and customers interested in bulk purchases. Please contact our team with your product requirements and expected order quantity. We will provide information about product availability and applicable business terms.',
    answerTa: 'We welcome enquiries from businesses and customers interested in bulk purchases. Please contact our team with your product requirements and expected order quantity. We will provide information about product availability and applicable business terms.'
  },
  {
    id: 14,
    category: 'wholesale',
    questionEn: 'How can retailers or distributors enquire about working with Dharani Herbbals?',
    questionTa: 'How can retailers or distributors enquire about working with Dharani Herbbals?',
    answerEn: 'Retailers and businesses interested in stocking our products can contact us with their business name, location and requirements. Our team will discuss available products and applicable wholesale or distribution arrangements, subject to confirmation.',
    answerTa: 'Retailers and businesses interested in stocking our products can contact us with their business name, location and requirements. Our team will discuss available products and applicable wholesale or distribution arrangements, subject to confirmation.'
  },

  // 08. Customer Support
  {
    id: 15,
    category: 'support',
    questionEn: 'How can I contact Dharani Herbbals for assistance?',
    questionTa: 'How can I contact Dharani Herbbals for assistance?',
    answerEn: 'For product enquiries, order assistance, payment concerns or delivery-related questions, you can reach our team through:\n\n• Phone / WhatsApp: +91 97881 22001\n• Phone / WhatsApp: +91 99655 32001\n• Email: info@dharaniherbbals.in\n\nPlease provide your Order ID when requesting assistance with an existing order.',
    answerTa: 'For product enquiries, order assistance, payment concerns or delivery-related questions, you can reach our team through:\n\n• Phone / WhatsApp: +91 97881 22001\n• Phone / WhatsApp: +91 99655 32001\n• Email: info@dharaniherbbals.in\n\nPlease provide your Order ID when requesting assistance with an existing order.'
  },
  {
    id: 16,
    category: 'support',
    questionEn: 'When is customer support available?',
    questionTa: 'When is customer support available?',
    answerEn: 'Our customer support team is available Monday to Saturday, from 9:00 AM to 7:00 PM IST. You can send enquiries through WhatsApp or email outside these hours. Our team will respond during the applicable support hours.',
    answerTa: 'Our customer support team is available Monday to Saturday, from 9:00 AM to 7:00 PM IST. You can send enquiries through WhatsApp or email outside these hours. Our team will respond during the applicable support hours.'
  }
];

export default function Faq() {
  const { language } = useLanguage();
  const isTamil = language === 'ta';

  const CATEGORIES = useMemo(() => [
    { id: 'all', labelEn: 'All Questions', labelTa: 'All Questions' },
    { id: 'products', labelEn: 'Products', labelTa: 'Products' },
    { id: 'usage', labelEn: 'Product Usage', labelTa: 'Product Usage' },
    { id: 'shipping', labelEn: 'Shipping', labelTa: 'Shipping' },
    { id: 'payments', labelEn: 'Payments', labelTa: 'Payments' },
    { id: 'orders', labelEn: 'Orders', labelTa: 'Orders' },
    { id: 'returns', labelEn: 'Returns & Refunds', labelTa: 'Returns & Refunds' },
    { id: 'wholesale', labelEn: 'Business Enquiries', labelTa: 'Business Enquiries' },
    { id: 'support', labelEn: 'Customer Support', labelTa: 'Customer Support' }
  ], []);

  const [activeCategory, setActiveCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [openItems, setOpenItems] = useState({ 1: true, 5: true, 11: true }); // Open key items by default

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const toggleItem = (id) => {
    setOpenItems(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  const expandAll = () => {
    const allOpen = {};
    FAQ_DATA.forEach(f => { allOpen[f.id] = true; });
    setOpenItems(allOpen);
  };

  const collapseAll = () => {
    setOpenItems({});
  };

  const filteredFaqs = useMemo(() => {
    return FAQ_DATA.filter(faq => {
      const matchesCategory = activeCategory === 'all' || faq.category === activeCategory;
      const qText = `${faq.questionEn} ${faq.questionTa}`.toLowerCase();
      const aText = `${faq.answerEn} ${faq.answerTa}`.toLowerCase();
      const query = searchQuery.trim().toLowerCase();
      const matchesSearch = query === '' || qText.includes(query) || aText.includes(query);
      return matchesCategory && matchesSearch;
    });
  }, [activeCategory, searchQuery]);

  return (
    <div className="faq-page">
      <SeoHead
        title="Frequently Asked Questions (FAQ) | Dharani Herbbals"
        description="Find verified answers to common questions about Dharani Herbbals products, 100% natural Siddha ingredients, delivery timelines, order tracking, and returns."
        canonicalUrl="https://www.dharaniherbbals.in/faqs"
        openGraph={{
          title: "Frequently Asked Questions (FAQ) | Dharani Herbbals",
          description: "Find verified answers to common questions about Dharani Herbbals products, 100% natural Siddha ingredients, delivery timelines, order tracking, and returns.",
          url: "https://www.dharaniherbbals.in/faqs",
          image: "https://www.dharaniherbbals.in/logo.png",
          type: "website"
        }}
        keywords={['dharani herbals faq', 'herbal questions', 'siddha shipping timelines', 'herbal product ingredients faq']}
      />
      {/* Header Banner */}
      <div className="faq-header">
        <div className="faq-header-inner">
          <Link to="/" className="faq-back-btn">
            <ArrowLeft size={18} />
            <span>{isTamil ? 'முகப்புக்குத் திரும்பு' : 'Back to Home'}</span>
          </Link>

          <div className="faq-badge">
            <HelpCircle size={15} /> 
            <span>{isTamil ? 'உதவி மற்றும் அடிக்கடி கேட்கப்படும் கேள்விகள்' : 'Help Center & Knowledge Base'}</span>
          </div>

          <h1>{isTamil ? 'அடிக்கடி கேட்கப்படும் கேள்விகள்' : 'Frequently Asked Questions'}</h1>
          <p className="faq-subtitle">
            Explore helpful information about our herbal products, ingredients, usage, orders, payments and delivery. Find the answers you need for a smooth and confident shopping experience.
          </p>
        </div>
      </div>

      <div className="faq-content">
        {/* Quick Policy Timeline Cards Banner */}
        <div className="faq-policy-strip">
          <Link to="/shipping" className="faq-strip-item">
            <Truck size={18} className="strip-icon" />
            <div>
              <strong>Order Dispatch</strong>
              <span>Within 1–2 business days</span>
            </div>
          </Link>

          <Link to="/shipping" className="faq-strip-item">
            <Truck size={18} className="strip-icon" />
            <div>
              <strong>Delivery within Tamil Nadu</strong>
              <span>2–3 business days after dispatch</span>
            </div>
          </Link>

          <Link to="/shipping" className="faq-strip-item">
            <Truck size={18} className="strip-icon" />
            <div>
              <strong>Delivery across India</strong>
              <span>3–7 business days after dispatch</span>
            </div>
          </Link>

          <Link to="/refunds" className="faq-strip-item">
            <RefreshCw size={18} className="strip-icon" />
            <div>
              <strong>Damaged or Incorrect Orders</strong>
              <span>Report within 48 hours of delivery</span>
            </div>
          </Link>
        </div>

        {/* Search Input Bar */}
        <div className="faq-search-wrapper">
          <Search size={20} className="faq-search-icon" />
          <input
            type="text"
            className="faq-search-input"
            placeholder="How can we help you today?"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          {searchQuery && (
            <button
              className="faq-search-clear"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
            >
              <X size={18} />
            </button>
          )}
        </div>

        {/* Controls row: Category chips and expand/collapse */}
        <div className="faq-controls-row">
          <div className="faq-categories">
            <span className="faq-suggested-label">Suggested Searches</span>
            {CATEGORIES.map(cat => (
              <button
                key={cat.id}
                className={`faq-category-chip ${activeCategory === cat.id ? 'active' : ''}`}
                onClick={() => setActiveCategory(cat.id)}
              >
                {cat.labelEn}
              </button>
            ))}
          </div>

          <div className="faq-expand-actions">
            <button className="expand-toggle-btn" onClick={expandAll}>
              <ChevronDown size={14} /> {isTamil ? 'அனைத்தையும் விரி' : 'Expand All'}
            </button>
            <button className="expand-toggle-btn" onClick={collapseAll}>
              <ChevronUp size={14} /> {isTamil ? 'மடக்கு' : 'Collapse All'}
            </button>
          </div>
        </div>

        {/* Result summary indicator */}
        <div className="faq-results-count">
          <span>{isTamil ? `${filteredFaqs.length} கேள்விகள் கிடைக்கின்றன` : `Showing ${filteredFaqs.length} questions`}</span>
        </div>

        {/* FAQ Accordion List */}
        {filteredFaqs.length > 0 ? (
          <div className="faq-accordion-list">
            {filteredFaqs.map((faq) => {
              const isOpen = !!openItems[faq.id];
              const question = isTamil ? faq.questionTa : faq.questionEn;
              const answer = isTamil ? faq.answerTa : faq.answerEn;

              return (
                <div key={faq.id} className={`faq-item ${isOpen ? 'open' : ''}`}>
                  <button
                    className="faq-question-btn"
                    onClick={() => toggleItem(faq.id)}
                    aria-expanded={isOpen}
                  >
                    <span className="faq-question-text">{question}</span>
                    <span className={`faq-chevron-box ${isOpen ? 'open' : ''}`}>
                      <ChevronDown size={18} />
                    </span>
                  </button>
                  {isOpen && (
                    <div className="faq-answer">
                      <p>{answer}</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <div className="faq-empty-state">
            <HelpCircle size={44} className="empty-icon" />
            <h3>{isTamil ? 'பொருத்தமான கேள்விகள் எதுவும் கிடைக்கவில்லை' : 'No matching questions found'}</h3>
            <p>
              {isTamil 
                ? 'வேறு வார்த்தைகளைப் பயன்படுத்தி தேடவும் அல்லது அனைத்து வகைகளையும் பார்க்கவும்.' 
                : 'Try searching with different keywords or browse all categories.'}
            </p>
            <button
              className="faq-reset-btn"
              onClick={() => {
                setSearchQuery('');
                setActiveCategory('all');
              }}
            >
              {isTamil ? 'அனைத்தையும் காட்டு' : 'Reset Filters'}
            </button>
          </div>
        )}

        {/* Contact & Support Help Box */}
        <div className="faq-contact-card">
          <div className="faq-contact-icon">
            <MessageCircle size={28} />
          </div>
          <h3>{isTamil ? 'இன்னும் உதவி தேவையா?' : 'Still have questions?'}</h3>
          <p>
            {isTamil 
              ? 'உங்கள் தயாரிப்பு அல்லது ஆர்டர் சந்தேகங்களுக்கு எங்கள் ஆதரவுக் குழு உங்களுக்கு உதவ தயாராக உள்ளது.' 
              : 'Our herbal wellness care and order support team is always delighted to assist you!'}
          </p>
          <div className="faq-contact-actions">
            <a
              href="https://wa.me/919788122001"
              target="_blank"
              rel="noopener noreferrer"
              className="faq-contact-btn whatsapp"
            >
              <MessageCircle size={18} /> {isTamil ? 'வாட்ஸ்அப்பில் பேசவும்' : 'WhatsApp Us'}
            </a>
            <a
              href="tel:+919788122001"
              className="faq-contact-btn secondary"
            >
              <Phone size={18} /> {isTamil ? 'அழைக்க +91 97881 22001' : 'Call +91 97881 22001'}
            </a>
            <Link to="/contact" className="faq-contact-btn primary">
              <Mail size={18} /> {isTamil ? 'தொடர்பு பக்கம்' : 'Contact Page'}
            </Link>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}
