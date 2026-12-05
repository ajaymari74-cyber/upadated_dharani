import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, ShieldCheck, Truck, RefreshCw, XCircle, FileText, Phone, 
  Mail, MapPin, Clock, CheckCircle2, AlertTriangle, ExternalLink, HelpCircle, 
  MessageCircle, Lock, Eye, Database, Cookie, ChevronRight
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import Footer from '../components/Footer';
import SeoHead from '../components/SeoHead';
import { COMPANY_FACTS } from '../data/companyFacts';
import './PrivacyPolicy.css';

export default function PrivacyPolicy({ initialTab = 'privacy' }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { language } = useLanguage();
  const isTamil = language === 'ta';

  // Determine active tab from prop, location search param, or path
  const getTabFromUrl = () => {
    const params = new URLSearchParams(location.search);
    const tabParam = params.get('tab');
    if (tabParam && ['privacy', 'shipping', 'refunds', 'cancellation', 'terms', 'contact'].includes(tabParam)) {
      return tabParam;
    }
    if (location.pathname.includes('shipping')) return 'shipping';
    if (location.pathname.includes('refund') || location.pathname.includes('return')) return 'refunds';
    if (location.pathname.includes('cancellation')) return 'cancellation';
    if (location.pathname.includes('terms')) return 'terms';
    if (location.pathname.includes('contact')) return 'contact';
    return initialTab || 'privacy';
  };

  const [activeTab, setActiveTab] = useState(getTabFromUrl);

  useEffect(() => {
    const tab = getTabFromUrl();
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [location.pathname, location.search, initialTab]);

  const handleTabChange = (tabId) => {
    setActiveTab(tabId);
    navigate(`/policies?tab=${tabId}`, { replace: true });
    window.scrollTo({ top: 180, behavior: 'smooth' });
  };

  const policyTitles = {
    privacy: 'Privacy Policy | Dharani Herbbals',
    shipping: 'Shipping & Delivery Policy | Dharani Herbbals',
    refunds: 'Refund & Returns Policy | Dharani Herbbals',
    cancellation: 'Order Cancellation Policy | Dharani Herbbals',
    terms: 'Terms of Service | Dharani Herbbals'
  };
  const activeTitle = policyTitles[activeTab] || 'Policies & Legal | Dharani Herbbals';
  const canonicalUrl = `https://www.dharaniherbbals.in/${activeTab === 'privacy' ? 'privacy' : (activeTab === 'refunds' ? 'refund' : activeTab)}`;

  return (
    <div className="privacy-policy-page">
      <SeoHead
        title={activeTitle}
        description="Official Dharani Herbbals policies regarding customer privacy, pan-India delivery, order cancellations, and hassle-free returns."
        canonicalUrl={canonicalUrl}
        openGraph={{
          title: activeTitle,
          description: "Official Dharani Herbbals policies regarding customer privacy, pan-India delivery, order cancellations, and hassle-free returns.",
          url: canonicalUrl,
          image: "https://www.dharaniherbbals.in/logo.png",
          type: "website"
        }}
      />
      {/* Header Banner */}
      <div className="privacy-policy-header">
        <div className="policy-header-inner">
          <Link to="/" className="policy-back-btn">
            <ArrowLeft size={18} />
            <span>{isTamil ? 'முகப்புக்குத் திரும்பு' : 'Back to Home'}</span>
          </Link>

          <div className="policy-header-badge">
            <ShieldCheck size={16} />
            <span>{isTamil ? 'உறுதிப்படுத்தப்பட்ட விதிமுறைகள்' : 'Our Commitments to You'}</span>
          </div>

          <h1>{isTamil ? 'உதவி மற்றும் கொள்கை வழிகாட்டி' : 'Customer Care & Policies'}</h1>
        </div>
      </div>

      {/* Main Container */}
      <div className="policy-hub-container">
        {/* Navigation Tabs Bar */}
        <div className="policy-tabs-nav" role="tablist">
          <button 
            className={`policy-tab-btn ${activeTab === 'privacy' ? 'active' : ''}`}
            onClick={() => handleTabChange('privacy')}
            role="tab"
            aria-selected={activeTab === 'privacy'}
          >
            <Lock size={17} />
            <span>{isTamil ? 'ரகசியத்தன்மை (Privacy)' : 'Privacy Policy'}</span>
          </button>

          <button 
            className={`policy-tab-btn ${activeTab === 'shipping' ? 'active' : ''}`}
            onClick={() => handleTabChange('shipping')}
            role="tab"
            aria-selected={activeTab === 'shipping'}
          >
            <Truck size={17} />
            <span>{isTamil ? 'ஷிப்பிங் & டெலிவரி' : 'Shipping & Delivery'}</span>
          </button>

          <button 
            className={`policy-tab-btn ${activeTab === 'refunds' ? 'active' : ''}`}
            onClick={() => handleTabChange('refunds')}
            role="tab"
            aria-selected={activeTab === 'refunds'}
          >
            <RefreshCw size={17} />
            <span>{isTamil ? 'திருப்புதல் & ரீபண்ட்' : 'Return & Refund'}</span>
          </button>

          <button 
            className={`policy-tab-btn ${activeTab === 'cancellation' ? 'active' : ''}`}
            onClick={() => handleTabChange('cancellation')}
            role="tab"
            aria-selected={activeTab === 'cancellation'}
          >
            <XCircle size={17} />
            <span>{isTamil ? 'ஆர்டர் ரத்து' : 'Cancellation'}</span>
          </button>

          <button 
            className={`policy-tab-btn ${activeTab === 'terms' ? 'active' : ''}`}
            onClick={() => handleTabChange('terms')}
            role="tab"
            aria-selected={activeTab === 'terms'}
          >
            <FileText size={17} />
            <span>{isTamil ? 'விதிமுறைகள் (Terms)' : 'Terms of Service'}</span>
          </button>

          <button 
            className={`policy-tab-btn ${activeTab === 'contact' ? 'active' : ''}`}
            onClick={() => handleTabChange('contact')}
            role="tab"
            aria-selected={activeTab === 'contact'}
          >
            <Phone size={17} />
            <span>{isTamil ? 'தொடர்பு விவரங்கள்' : 'Contact Us'}</span>
          </button>

          <Link to="/faqs" className="policy-tab-btn faq-quicklink">
            <HelpCircle size={17} />
            <span>{isTamil ? 'அடிக்கடி கேட்கப்படும் கேள்விகள் (FAQ) ↗' : 'View FAQs ↗'}</span>
          </Link>
        </div>

        {/* Highlighted Timelines Strip */}
        <div className="policy-timelines-card">
          <div className="timeline-item">
            <div className="timeline-icon-box dispatch">
              <Clock size={20} />
            </div>
            <div className="timeline-text">
              <span className="timeline-label">{isTamil ? 'கிடங்கு அனுப்புதல்' : 'Dispatch Time'}</span>
              <strong className="timeline-value">1–2 {isTamil ? 'வேலை நாட்கள்' : 'Business Days'}</strong>
              <span className="timeline-sub">{isTamil ? 'ஆர்டர் உறுதி செய்யப்பட்டதும்' : 'Prompt Order Processing'}</span>
            </div>
          </div>

          <div className="timeline-item">
            <div className="timeline-icon-box delivery">
              <Truck size={20} />
            </div>
            <div className="timeline-text">
              <span className="timeline-label">{isTamil ? 'டெலிவரி காலம்' : 'Delivery Timeline'}</span>
              <strong className="timeline-value">2–3 {isTamil ? 'நாட்கள் (TN) / 3–7 நாட்கள் (இந்தியா)' : 'Days (TN) / 3–7 Days (India)'}</strong>
              <span className="timeline-sub">{isTamil ? 'நேரடி SMS டிராக்கிங் வசதியுடன்' : 'Real-Time Shipment Updates'}</span>
            </div>
          </div>

          <div className="timeline-item">
            <div className="timeline-icon-box notify">
              <AlertTriangle size={20} />
            </div>
            <div className="timeline-text">
              <span className="timeline-label">{isTamil ? 'சேதம் / தவறு தகவல்' : 'Damaged or Incorrect Orders'}</span>
              <strong className="timeline-value">{isTamil ? '48 மணி நேரத்திற்குள்' : 'Within 48 Hours'}</strong>
              <span className="timeline-sub">{isTamil ? 'புகைப்படத்துடன் தெரிவிக்கவும்' : 'Photo Evidence Required'}</span>
            </div>
          </div>

          <div className="timeline-item">
            <div className="timeline-icon-box refund">
              <RefreshCw size={20} />
            </div>
            <div className="timeline-text">
              <span className="timeline-label">{isTamil ? 'ரீபண்ட் வரவு' : 'Refund Timeline'}</span>
              <strong className="timeline-value">7–10 {isTamil ? 'வேலை நாட்கள்' : 'Business Days'}</strong>
              <span className="timeline-sub">{isTamil ? 'வங்கி கணக்கில் வரவு வைக்கப்படும்' : 'Direct to original payment'}</span>
            </div>
          </div>
        </div>

        {/* Tab Content Display */}
        <div className="policy-tab-content-area">
          {/* TAB 1: PRIVACY POLICY */}
          {activeTab === 'privacy' && (
            <div className="tab-pane active" id="tab-privacy">
              <div className="section-header-row">
                <div>
                  <h2>Dharani Herbbals – Privacy Policy</h2>
                  <p className="section-subtext"><strong>Your Privacy. Our Responsibility.</strong></p>
                  <p className="section-subtext">
                    We are committed to respecting your privacy and protecting your personal information. We handle personal data responsibly and in accordance with applicable data protection and information technology laws in India.
                  </p>
                </div>
              </div>

              {/* 01 */}
              <div className="policy-card">
                <div className="policy-card-header">
                  <div className="card-badge-num">01</div>
                  <h3>About Dharani Herbbals</h3>
                </div>
                <p>
                  This Privacy Policy explains how Dharani Herbbals collects, uses and safeguards your personal information when you visit our website (https://www.dharaniherbbals.in), explore our products, make a purchase or interact with our customer support team. It applies to information collected through our website and related customer interactions, including enquiries, order communications and customer support. We encourage you to read this policy carefully to understand how your information is handled.
                </p>
              </div>

              {/* 02 */}
              <div className="policy-card">
                <div className="policy-card-header">
                  <div className="card-badge-num">02</div>
                  <h3>Information We Collect</h3>
                </div>
                <p>To provide a smooth shopping experience, process orders and assist our customers, we may collect the following categories of information.</p>

                <div className="policy-info-grid">
                  <div className="info-box">
                    <h4><Eye size={16} /> A. Personal Information</h4>
                    <p>When you create an account, place an order or contact us, we may collect:</p>
                    <ul>
                      <li>Full name</li>
                      <li>Mobile number and email address</li>
                      <li>Shipping and billing address</li>
                      <li>State, city and PIN code</li>
                      <li>Account login details, where an account is created</li>
                      <li>Other information you voluntarily provide during customer interactions</li>
                    </ul>
                  </div>

                  <div className="info-box">
                    <h4><Truck size={16} /> B. Order and Payment Information</h4>
                    <p>When you purchase products through our website, we may collect or receive:</p>
                    <ul>
                      <li>Products purchased and selected variations</li>
                      <li>Order number and transaction reference number</li>
                      <li>Payment status and payment method</li>
                      <li>Billing and delivery details</li>
                      <li>Order history, invoices and delivery information</li>
                    </ul>
                  </div>

                  <div className="info-box">
                    <h4><Database size={16} /> C. Technical Information</h4>
                    <p>When you browse our website, certain technical information may be collected automatically, including:</p>
                    <ul>
                      <li>IP address</li>
                      <li>Browser type and version</li>
                      <li>Device type and operating system</li>
                      <li>Date and time of website visits</li>
                      <li>Pages visited and navigation activity</li>
                      <li>Basic diagnostic and website performance information</li>
                    </ul>
                  </div>

                  <div className="info-box">
                    <h4><Cookie size={16} /> D. Website Usage and Cookies</h4>
                    <p>To improve your browsing and shopping experience, our website may collect information relating to:</p>
                    <ul>
                      <li>Products viewed and browsing activity</li>
                      <li>Search activity on the website</li>
                      <li>Shopping cart and wishlist information</li>
                      <li>Website preferences and session information</li>
                      <li>Customer support messages and chat history, where applicable</li>
                      <li>Cookie and similar tracking technology information</li>
                    </ul>
                  </div>
                </div>

                <p>
                  You can manage cookies through your browser settings. Please note that disabling certain cookies may affect some website features, including shopping cart functionality and other essential services.
                </p>
              </div>

              {/* 03 */}
              <div className="policy-card">
                <div className="policy-card-header">
                  <div className="card-badge-num">03</div>
                  <h3>How We Use Your Information</h3>
                </div>
                <p>We use the information collected for legitimate business and operational purposes, including:</p>
                <ul className="check-list">
                  <li><CheckCircle2 size={16} className="icon-check" /> <span><strong>Order Processing:</strong> To receive, confirm, process, package and deliver your purchases.</span></li>
                  <li><CheckCircle2 size={16} className="icon-check" /> <span><strong>Payment Verification:</strong> To verify payments, process transactions and address payment-related issues.</span></li>
                  <li><CheckCircle2 size={16} className="icon-check" /> <span><strong>Order Communication:</strong> To send order confirmations, invoices, payment updates and delivery or tracking notifications through SMS, email, WhatsApp or other available communication channels.</span></li>
                  <li><CheckCircle2 size={16} className="icon-check" /> <span><strong>Customer Support:</strong> To respond to enquiries, assist with product-related questions and resolve customer complaints.</span></li>
                  <li><CheckCircle2 size={16} className="icon-check" /> <span><strong>Website Improvement:</strong> To understand website usage, improve navigation, enhance shopping experiences and maintain website performance.</span></li>
                  <li><CheckCircle2 size={16} className="icon-check" /> <span><strong>Security and Fraud Prevention:</strong> To identify, prevent and investigate suspicious, fraudulent or unauthorised activities.</span></li>
                  <li><CheckCircle2 size={16} className="icon-check" /> <span><strong>Legal and Regulatory Compliance:</strong> To maintain required business, tax, GST, accounting and transaction records and comply with applicable legal obligations.</span></li>
                  <li><CheckCircle2 size={16} className="icon-check" /> <span><strong>Customer Updates:</strong> To share promotional messages, offers or product information where permitted and, where required, with your consent.</span></li>
                </ul>
                <p>We aim to collect and use only the information reasonably necessary for the purposes described in this policy.</p>
              </div>

              {/* 04 */}
              <div className="policy-card">
                <div className="policy-card-header">
                  <div className="card-badge-num">04</div>
                  <h3>Third-Party Sharing and Data Security</h3>
                </div>

                <h4 className="policy-sub-title">A. Our Commitment to Your Privacy</h4>
                <div className="callout-box success">
                  <strong>Dharani Herbbals does not sell or rent customers' personal information.</strong>
                </div>
                <p>
                  We do not share personal information with third parties for their independent commercial use without an appropriate basis. However, certain information may be shared with trusted service providers when necessary to operate our website, process payments, deliver orders, provide customer support or meet legal obligations.
                </p>
                <p>These service providers may include:</p>
                <ul>
                  <li><strong>Payment Gateway Providers:</strong> Razorpay, Cashfree or other payment providers used for secure transaction processing.</li>
                  <li><strong>Courier and Logistics Partners:</strong> DTDC, Professional Couriers, India Post or other delivery partners responsible for shipping and delivering orders.</li>
                  <li><strong>Technology and Hosting Providers:</strong> Website hosting, cloud infrastructure, website maintenance and technical service providers.</li>
                  <li><strong>Communication Service Providers:</strong> Transactional SMS, email, WhatsApp or other communication service providers used to send order-related updates and customer notifications.</li>
                </ul>
                <p>The service providers involved may vary depending on the service, payment method or delivery option selected for your order.</p>
                <p>We expect service providers handling customer information on our behalf to use it only for the relevant service and to apply appropriate safeguards, subject to their applicable terms and legal obligations.</p>
                <p>We may also disclose information where required by law, a valid legal process, a regulatory authority or to protect our rights, customers and business operations.</p>

                <h4 className="policy-sub-title">B. Data Security</h4>
                <p>We take reasonable steps to protect personal information against unauthorised access, alteration, disclosure, loss or misuse.</p>
                <p>Depending on the services used, these measures may include secure website connections, access restrictions, trusted service providers and appropriate technical and organisational safeguards.</p>
                <p>Although we make reasonable efforts to protect your information, no website, electronic transmission or storage system can be guaranteed to be completely secure.</p>
                <p>We encourage customers to keep their account credentials confidential and avoid sharing passwords, OTPs or sensitive payment information with anyone.</p>
              </div>

              {/* 05 */}
              <div className="policy-card">
                <div className="policy-card-header">
                  <div className="card-badge-num">05</div>
                  <h3>Your Privacy Rights and Data Retention</h3>
                </div>

                <h4 className="policy-sub-title">A. Your Privacy Choices and Requests</h4>
                <p>You may contact Dharani Herbbals to request assistance regarding your personal information. Depending on applicable law and the circumstances, you may request:</p>
                <ul>
                  <li><strong>Access:</strong> Information about the personal data associated with your customer account or interactions with us.</li>
                  <li><strong>Correction:</strong> Correction or updating of inaccurate contact, account or delivery details.</li>
                  <li><strong>Consent Withdrawal:</strong> Withdrawal of consent for activities that rely on your consent, where applicable.</li>
                  <li><strong>Deletion:</strong> Deletion of personal information where legally permissible and where retention is no longer required.</li>
                  <li><strong>Communication Preferences:</strong> Opting out of promotional communications by using the available unsubscribe option or contacting our support team.</li>
                </ul>
                <p>Certain information may need to be retained to complete transactions, maintain tax and accounting records, resolve disputes, prevent fraud or comply with applicable legal requirements.</p>
                <p>Requests will be reviewed and handled in accordance with applicable laws and operational requirements.</p>

                <h4 className="policy-sub-title">B. Data Retention</h4>
                <p>We retain personal information only for as long as reasonably necessary to fulfil the purposes for which it was collected, provide our services, maintain business records, resolve disputes and meet applicable legal, tax and accounting obligations.</p>
                <p>When information is no longer required for these purposes, we take appropriate steps to delete it or otherwise handle it in accordance with applicable requirements.</p>
                <p>The retention period may vary depending on the type of information and the reason for which it was collected.</p>

                <h4 className="policy-sub-title">C. Children's Privacy</h4>
                <p>Our website and shopping services are intended to be used by individuals who are legally capable of placing orders or by parents or lawful guardians acting on behalf of children.</p>
                <p>If you are a parent or lawful guardian and believe that a child has provided personal information through our website inappropriately, please contact us so that we can review the matter and take appropriate steps in accordance with applicable law.</p>

                <h4 className="policy-sub-title">D. Governing Law</h4>
                <p>This Privacy Policy is governed by the laws of India, including applicable data protection and information technology laws.</p>
                <p>Subject to applicable law, disputes relating to this policy will be subject to the jurisdiction of the competent courts in Tamil Nadu, India.</p>
              </div>

              {/* Still have questions */}
              <div className="policy-card">
                <div className="policy-card-header">
                  <HelpCircle size={20} className="card-header-icon" />
                  <h3>Still Have Questions or Need Guidance?</h3>
                </div>
                <p>
                  Your trust is important to us. If you have questions about this Privacy Policy, wish to make a privacy-related request or need assistance with your personal information, please contact our customer support team.
                </p>
                <p>
                  <strong>Browse FAQs:</strong>{' '}
                  <Link to="/faqs">https://www.dharaniherbbals.in/faqs</Link>
                </p>
                <p>
                  <strong>WhatsApp Support:</strong> +91 97881 22001<br />
                  <a href="https://wa.me/919788122001" target="_blank" rel="noopener noreferrer">https://wa.me/919788122001</a>
                </p>
                <p>We will review your enquiry and respond in accordance with applicable requirements.</p>
                <h4 className="policy-sub-title">DHARANI HERBBALS</h4>
                <p><strong>Trust Begins With Transparency.</strong></p>
                <p>Thank you for choosing Dharani Herbbals. We appreciate your trust and remain committed to treating your personal information with care and responsibility.</p>
              </div>
            </div>
          )}

          {/* TAB 2: SHIPPING & DELIVERY */}
          {activeTab === 'shipping' && (
            <div className="tab-pane active" id="tab-shipping">
              <div className="section-header-row">
                <div>
                  <h2>Shipping &amp; Delivery Policy</h2>
                  <p className="section-subtext">
                    Authentic Siddha and herbal preparations, packed with care and delivered reliably across India.
                  </p>
                </div>
              </div>

              {/* Shipping Timeline Steps */}
              <div className="policy-card highlight-card">
                <div className="policy-card-header">
                  <Truck size={22} className="card-header-icon" />
                  <h3>Delivery Workflow &amp; Timelines</h3>
                </div>

                <div className="workflow-steps">
                  <div className="workflow-step">
                    <div className="step-circle highlight">1</div>
                    <h4>01 – Order Placed</h4>
                    <p>Order confirmation notification through SMS and email.</p>
                  </div>
                  <div className="workflow-arrow"><ChevronRight size={20} /></div>
                  <div className="workflow-step">
                    <div className="step-circle highlight">2</div>
                    <h4>02 – Order Processing &amp; Dispatch</h4>
                    <p>Orders are securely packed and dispatched within 1–2 business days.</p>
                  </div>
                  <div className="workflow-arrow"><ChevronRight size={20} /></div>
                  <div className="workflow-step">
                    <div className="step-circle highlight">3</div>
                    <h4>03 – Doorstep Delivery</h4>
                    <p>
                      <strong>Tamil Nadu:</strong> Estimated 2–3 business days from dispatch.<br />
                      <strong>Rest of India:</strong> Estimated 3–7 business days from dispatch.
                    </p>
                  </div>
                </div>
              </div>

              {/* Shipping Details Cards */}
              <div className="policy-card">
                <div className="policy-card-header">
                  <Clock size={20} className="card-header-icon" />
                  <h3>Key Shipping Guidelines</h3>
                </div>
                <ul className="guidelines-list">
                  <li>
                    <strong>Order Processing Time:</strong>{' '}
                    All orders are processed and dispatched within 1 to 2 business days, excluding Sundays and national public holidays, after receiving order confirmation.
                  </li>
                  <li>
                    <strong>Delivery Timeline:</strong>{' '}
                    Depending on your delivery location, orders generally take 2 to 3 business days for Tamil Nadu and 3 to 7 business days for other states in India, calculated from the date of dispatch.
                  </li>
                  <li>
                    <strong>Shipping Charges:</strong>{' '}
                    Applicable shipping charges are calculated and clearly displayed during checkout before payment.
                  </li>
                  <li>
                    <strong>Live Order Tracking:</strong>{' '}
                    Once your order has been dispatched and handed over to the courier, you will receive an SMS and email containing the AWB tracking number and tracking link. You can also track your shipment through our Track Order page.
                  </li>
                  <li>
                    <strong>Courier Partners:</strong>{' '}
                    We ship through trusted delivery partners such as DTDC, Professional Couriers and India Post, depending on service availability and delivery location.
                  </li>
                </ul>
              </div>

              <div className="policy-card">
                <div className="policy-card-header">
                  <AlertTriangle size={20} className="card-header-icon" />
                  <h3>Important Delivery Note</h3>
                </div>
                <p>Delivery timelines are estimates and may vary depending on the destination, courier availability, weather conditions, public holidays or unforeseen logistical delays. Deliveries to remote locations may take additional time.</p>
                <p>We make every effort to ensure that your order reaches you safely and within the estimated delivery period.</p>
              </div>
            </div>
          )}

          {/* TAB 3: RETURNS & REFUNDS */}
          {activeTab === 'refunds' && (
            <div className="tab-pane active" id="tab-refunds">
              <div className="section-header-row">
                <div>
                  <h2>Return &amp; Refund Policy</h2>
                  <p className="section-subtext">
                    At Dharani Herbbals, we value your trust and are committed to ensuring a satisfactory shopping experience. We provide support for eligible returns, refunds and replacements in accordance with the conditions outlined below.
                  </p>
                </div>
              </div>

              {/* 48-Hour Alert Box */}
              <div className="callout-box alert">
                <AlertTriangle size={24} className="callout-icon" />
                <div>
                  <h4>48-Hour Reporting Period</h4>
                  <p>
                    Customers must report any damaged, defective, expired or incorrect product within 48 hours of delivery. Supporting photographs or an unboxing video must be provided to help us verify the issue.
                  </p>
                </div>
              </div>

              {/* Step-by-Step Return Process */}
              <div className="policy-card">
                <div className="policy-card-header">
                  <RefreshCw size={20} className="card-header-icon" />
                  <h3>How to Request a Refund or Replacement</h3>
                </div>

                <div className="steps-container">
                  <div className="step-card">
                    <div className="step-num">Step 1</div>
                    <h4>Document the Issue</h4>
                    <p>Take clear photographs of the affected product, its packaging and the shipping label. An unboxing video may also be submitted as supporting evidence.</p>
                  </div>

                  <div className="step-card">
                    <div className="step-num">Step 2</div>
                    <h4>Contact Our Support Team</h4>
                    <p>
                      Share the photographs or video along with your Order ID through WhatsApp (+91 97881 22001) or email us at info@dharaniherbbals.in within the specified reporting period.
                    </p>
                  </div>

                  <div className="step-card">
                    <div className="step-num">Step 3</div>
                    <h4>Verification and Resolution</h4>
                    <p>
                      Our team will review the submitted details and notify you of the outcome. Once the request is approved, an eligible refund will be initiated to the original payment method within 7–10 business days.
                    </p>
                  </div>
                </div>
              </div>

              {/* Eligibility Matrix */}
              <div className="policy-card">
                <div className="policy-card-header">
                  <CheckCircle2 size={20} className="card-header-icon" />
                  <h3>Refund &amp; Return Eligibility</h3>
                </div>

                <div className="eligibility-grid">
                  <div className="eligibility-col eligible">
                    <h4>✔ Eligible for Refund or Replacement</h4>
                    <ul>
                      <li>Products received in a damaged, broken or leaked condition.</li>
                      <li>Expired products delivered to the customer.</li>
                      <li>Incorrect products received due to a packing or dispatch error.</li>
                      <li>Unopened products with intact seals, subject to prior approval and applicable return conditions.</li>
                    </ul>
                  </div>

                  <div className="eligibility-col not-eligible">
                    <h4>✖ Not Eligible for Refund or Replacement</h4>
                    <ul>
                      <li>Products that have been opened, unsealed or used, due to hygiene and product safety considerations.</li>
                      <li>Products damaged due to improper storage, mishandling or customer negligence after delivery.</li>
                      <li>Requests submitted after the 48-hour reporting period, except where otherwise required by applicable law.</li>
                    </ul>
                  </div>
                </div>
                <p><strong>Note:</strong> All refund and replacement requests are subject to verification and approval.</p>
              </div>
            </div>
          )}

          {/* TAB 4: CANCELLATION */}
          {activeTab === 'cancellation' && (
            <div className="tab-pane active" id="tab-cancellation">
              <div className="section-header-row">
                <div>
                  <h2>Order Cancellation Policy</h2>
                  <p className="section-subtext">
                    At Dharani Herbbals, we understand that you may occasionally need to cancel an order. We provide a simple cancellation process for orders that have not yet been dispatched.
                  </p>
                </div>
              </div>

              <div className="policy-card">
                <div className="policy-card-header">
                  <XCircle size={20} className="card-header-icon" />
                  <h3>Cancellation Guidelines</h3>
                </div>

                <div className="cancellation-boxes">
                  <div className="cancel-box approved">
                    <h4>Before Dispatch – Free Cancellation</h4>
                    <p>Customers may cancel their orders at any time before dispatch, without any cancellation charges.</p>
                    <p>To request a cancellation, please contact our customer support team through WhatsApp or call us at <strong>+91 97881 22001</strong>.</p>
                    <p>For prepaid orders, a full refund will be initiated to the original payment method within <strong>5–7 business days</strong> after the cancellation is confirmed.</p>
                  </div>

                  <div className="cancel-box warning">
                    <h4>After Dispatch – Cancellation Restrictions</h4>
                    <p>Once an order has been dispatched or handed over to our courier partner, cancellation is no longer possible while the shipment is in transit.</p>
                    <p>Customers may refer to our <strong>Return &amp; Refund Policy</strong> for assistance with eligible return or refund requests after receiving the package.</p>
                  </div>
                </div>
                <p><strong>Important Note:</strong> Cancellation requests are subject to order status and verification. We recommend contacting our support team as early as possible to avoid dispatch-related delays.</p>
              </div>
            </div>
          )}

          {/* TAB 5: TERMS OF SERVICE */}
          {activeTab === 'terms' && (
            <div className="tab-pane active" id="tab-terms">
              <div className="section-header-row">
                <div>
                  <h2>Terms of Service</h2>
                  <p className="section-subtext">
                    By accessing, browsing or placing an order through the Dharani Herbbals website, you agree to the terms and conditions outlined below.
                  </p>
                </div>
              </div>

              <div className="policy-card">
                <div className="policy-card-header">
                  <FileText size={20} className="card-header-icon" />
                  <h3>Standard Terms &amp; Conditions</h3>
                </div>

                <ul className="guidelines-list">
                  <li>
                    <strong>Natural Botanical Variation:</strong>{' '}
                    Our products are prepared using natural herbs and botanical ingredients. Minor variations in colour, aroma, texture or consistency may occur between batches due to the natural characteristics of these ingredients. Such variations are normal and do not necessarily indicate a product defect.
                  </li>
                  <li>
                    <strong>Pricing &amp; Taxes:</strong>{' '}
                    All product prices are displayed in Indian Rupees (INR) and include applicable taxes, wherever applicable. Any additional shipping charges will be clearly displayed during checkout before payment.
                  </li>
                  <li>
                    <strong>Order Confirmation:</strong>{' '}
                    All orders are subject to product availability and successful payment confirmation, where applicable. If a product becomes unavailable after an order is placed, we will notify the customer and arrange an appropriate resolution, including a refund where applicable.
                  </li>
                  <li>
                    <strong>Intellectual Property:</strong>{' '}
                    All website content, including text, photographs, product images, logos, graphics, designs and trademarks, belongs to Dharani Herbbals or its respective rights holders. Reproduction, distribution or use of this content without prior written permission is prohibited.
                  </li>
                  <li>
                    <strong>Governing Law:</strong>{' '}
                    These Terms of Service are governed by the laws of India. Any disputes arising in connection with these terms shall be subject to the jurisdiction of the competent courts in Tamil Nadu, India.
                  </li>
                </ul>
              </div>
            </div>
          )}

          {/* TAB 6: CONTACT & LEGAL */}
          {activeTab === 'contact' && (
            <div className="tab-pane active" id="tab-contact">
              <div className="section-header-row">
                <div>
                  <h2>Contact Us &amp; Legal Information</h2>
                  <p className="section-subtext">
                    At Dharani Herbbals, we are committed to assisting our customers with product enquiries, order-related questions, return and refund requests, and wholesale enquiries. Our support team is available to help you.
                  </p>
                </div>
              </div>

              <div className="contact-hub-grid">
                <div className="contact-hub-card">
                  <div className="contact-hub-icon"><MapPin size={24} /></div>
                  <h3>Registered Office</h3>
                  <p><strong>Dharani Herbbals</strong></p>
                  <p>7/470-1, Chemparuthi Street, West Nehru Nagar, Punjai Puliampatti, Sathyamangalam (Taluk), Erode – 638 459, Tamil Nadu, India.</p>
                  <p className="founder-note">Founder: <strong>Mrs. A. Poonkodi</strong></p>
                </div>

                <div className="contact-hub-card">
                  <div className="contact-hub-icon"><Phone size={24} /></div>
                  <h3>Phone &amp; WhatsApp</h3>
                  <p><strong>Customer Support Helpline</strong></p>
                  <p>Monday – Saturday: 9:00 AM – 7:00 PM IST</p>
                  <p><strong>Phone / WhatsApp:</strong></p>
                  <div className="phone-links">
                    <a href="tel:+919788122001" className="phone-link">+91 97881 22001</a>
                    <a href="tel:+919965532001" className="phone-link">+91 99655 32001</a>
                  </div>
                  <a
                    href={COMPANY_FACTS.contact.whatsappLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="contact-action-btn whatsapp-btn"
                  >
                    <MessageCircle size={18} /> Chat with Us on WhatsApp
                  </a>
                </div>

                <div className="contact-hub-card">
                  <div className="contact-hub-icon"><Mail size={24} /></div>
                  <h3>Official Email</h3>
                  <p><strong>Customer Enquiries &amp; Support</strong></p>
                  <p>For product enquiries, order assistance, payment-related queries, shipping updates, returns, refunds and business enquiries, please contact us at:</p>
                  <div className="email-links">
                    <a href="mailto:info@dharaniherbbals.in" className="email-link">info@dharaniherbbals.in</a>
                  </div>
                  <p>Our team will be happy to assist you.</p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Bottom Support Banner */}
        <div className="policy-bottom-support">
          <div className="support-banner-content">
            <HelpCircle size={32} className="support-banner-icon" />
            <div>
              <h3>{isTamil ? 'இன்னும் கேள்விகள் உள்ளதா?' : "We're Here to Help"}</h3>
              <p>
                {isTamil 
                  ? 'எங்கள் அடிக்கடி கேட்கப்படும் கேள்விகள் (FAQ) பக்கத்தைப் பார்க்கவும் அல்லது எங்கள் ஹெர்பல் நிபுணர்களுடன் வாட்ஸ்அப்பில் உரையாடவும்.'
                  : 'Check our comprehensive FAQs or chat directly with our botanical wellness team on WhatsApp.'}
              </p>
            </div>
          </div>
          <div className="support-banner-actions">
            <Link to="/faqs" className="banner-faq-btn">
              <HelpCircle size={18} /> {isTamil ? 'அடிக்கடி கேட்கப்படும் கேள்விகள் (FAQ)' : 'Browse FAQs'}
            </Link>
            <a 
              href="https://wa.me/919788122001" 
              target="_blank" 
              rel="noopener noreferrer" 
              className="banner-wa-btn"
            >
              <MessageCircle size={18} /> WhatsApp +91 97881 22001
            </a>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}
