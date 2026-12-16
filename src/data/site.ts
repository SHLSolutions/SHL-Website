// All business facts and copy that repeat across pages live here.
// Edit this file to change contact details, services or projects.

export const site = {
  name: 'SHL Solutions',
  url: 'https://shlsolutions.co.in',
  email: 'contact@shlsolutions.co.in',
  city: 'Virar, Maharashtra',
  // Temporary personal WhatsApp number (digits with country code) until company number is ready.
  whatsapp: '917219477655',
  github: 'https://github.com/SHLSolutions',
  replyPromise: 'I reply within one working day.',
  description:
    'SHL Solutions builds custom websites, WhatsApp messaging that never misses a customer, and AI marketing for small businesses and startups. Based in Virar, working across India.',
};

/**
 * The business WhatsApp number, checked when the site is built.
 * Must be digits only with the country code (e.g. 919876543210), or empty.
 * Anything else stops the build, so a typo can never produce a broken or
 * redirected WhatsApp link.
 */
export const whatsappNumber: string = (() => {
  const n = site.whatsapp.trim();
  if (n && !/^[1-9]\d{9,14}$/.test(n)) {
    throw new Error(`site.whatsapp must be digits with country code, e.g. 919876543210. Got "${n}".`);
  }
  return n;
})();

/** wa.me link that opens WhatsApp with `text` typed in. Empty string if no number is set. */
export const whatsappLink = (text: string) =>
  whatsappNumber ? `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(text)}` : '';

export const nav = [
  { href: '/services', label: 'Services' },
  { href: '/pricing', label: 'Pricing' },
  { href: '/demos', label: 'Demos' },
  { href: '/about', label: 'About' },
];

export type Service = {
  slug: string;
  title: string;
  /** The promise, in the client's words. Used as the big heading on Home. */
  headline: string;
  short: string;
  detail: string;
  includes: string[];
  /** Shown as a small tag, e.g. for products still being built. */
  status?: string;
  /** Button label that leads to the contact form with this option ticked. */
  cta: string;
  /** Short public price shown with the offering, e.g. "From ₹20,000". */
  price?: string;
  accent: string;
};

// The four main offerings, shown on Home in order of what's ready to buy first.
export const offerings: Service[] = [
  {
    slug: 'quick-sites',
    title: 'Websites in days',
    headline: 'Online in days, not months',
    short: 'A fast static website for new businesses, launches and events.',
    detail:
      'Need to be online this week? A clean, fast static site with your services, photos and contact details, launched in days. It costs almost nothing to host, and you can grow it into a custom website later.',
    includes: ['Live in days', 'Very low running cost', 'Contact form and WhatsApp button', 'Upgrade to a custom site later'],
    cta: 'Get online fast',
    price: 'From ₹20,000',
    accent: '#0060e6',
  },
  {
    slug: 'websites',
    title: 'Custom websites',
    headline: 'A custom website built around your business',
    short: 'Designed and coded from scratch, with an editor so you can change it yourself.',
    detail:
      'A website made for your business and your customers, not a template. It comes with a simple content editor, so you can change text, photos, prices and posts from your phone without calling a developer.',
    includes: ['Design and page copy', 'Content editor for your team', 'Fast on any Android phone', 'Google search basics'],
    cta: 'Plan my website',
    price: 'From ₹50,000',
    accent: '#0060e6',
  },
  {
    slug: 'whatsapp',
    title: 'WhatsApp messaging',
    headline: 'WhatsApp replies handled for you. No message gets ignored.',
    short: 'Instant replies, one shared inbox, and reminders for every chat still waiting.',
    detail:
      'Every customer message gets an answer. Instant auto-replies, one inbox your whole team can use, follow-up reminders for unanswered chats, and booking and order updates that send themselves. Built on the official WhatsApp Business Platform.',
    includes: ['Instant replies, even at midnight', 'Shared inbox for your team', 'Alerts for unanswered chats', 'Booking, order and payment updates'],
    cta: 'Set up WhatsApp',
    accent: '#0891b2',
  },
  {
    slug: 'marketing',
    title: 'AI marketing',
    headline: 'Plan and run campaigns with AI',
    short: 'Describe your offer and get posts, messages and a schedule, ready to send.',
    detail:
      'Tell it what you want to promote. AI writes the campaign: social posts, WhatsApp broadcasts and the best time to send them. Then you see what worked in plain numbers. This platform is being built now. Join the early list to try it first.',
    includes: ['AI writes ideas and copy', 'Social posts and WhatsApp broadcasts', 'Suggested audiences and timing', 'Results in plain numbers'],
    status: 'Coming soon',
    cta: 'Join the early list',
    accent: '#3d485f',
  },
];

export const moreServices: Service[] = [
  {
    slug: 'apps',
    title: 'Web apps and dashboards',
    headline: 'Web apps and dashboards',
    short: 'Booking systems, portals and tools that replace spreadsheets.',
    detail:
      'When a website is not enough: online booking, customer portals, stock and order tracking, or an internal tool your team actually enjoys using.',
    includes: ['Bookings and appointments', 'Customer and student portals', 'Admin dashboards and reports', 'Logins and user roles'],
    cta: 'Ask about an app',
    accent: '#0060e6',
  },
  {
    slug: 'backend',
    title: 'Backend and integrations',
    headline: 'Backend and integrations',
    short: 'Payments, APIs and the plumbing between your tools.',
    detail:
      'Connect the tools you already use. Take payments, sync orders with your accounts, send invoices and automate the copy-paste work.',
    includes: ['Razorpay and UPI payments', 'APIs and databases', 'Google Sheets and email automation', 'Moving data from old systems'],
    cta: 'Ask about integrations',
    accent: '#0060e6',
  },
  {
    slug: 'care',
    title: 'Hosting and care',
    headline: 'Hosting and care',
    short: 'Updates, backups and small changes every month.',
    detail:
      'Your site stays fast, secure and up to date. Small text and photo changes are included, for one fixed monthly fee.',
    includes: ['Hosting and SSL', 'Backups and uptime checks', 'Security updates', 'Small monthly changes'],
    cta: 'Ask about care plans',
    accent: '#0060e6',
  },
];

export const services: Service[] = [...offerings, ...moreServices];

// This is a real sequence, so the steps are numbered on the page.
export const steps = [
  {
    title: 'A free 30-minute call',
    text: 'Tell me about your business and what is not working. If a website is not the answer, I will say so.',
  },
  {
    title: 'A written quote',
    text: 'A fixed price, a clear list of what is included, and a timeline, before any work starts.',
  },
  {
    title: 'Design and build',
    text: 'You get a private preview link and see progress every week. Feedback goes straight to me.',
  },
  {
    title: 'Launch and handover',
    text: 'I connect your domain, set up your Google listing and show you how to edit your own content.',
  },
  {
    title: 'Care, if you want it',
    text: 'An optional monthly plan for hosting, backups and small changes. No lock-in.',
  },
];

export const promises = [
  {
    title: 'You talk to the developer',
    text: 'No account managers or hand-offs. The person on the call is the person writing your code.',
  },
  {
    title: 'You own everything',
    text: 'Your domain, your code, your content and your customer data stay in your name.',
  },
  {
    title: 'Built from scratch',
    text: 'No bloated themes or page builders, so your site stays fast and is easy to change later.',
  },
  {
    title: 'Fixed quotes',
    text: 'The price I quote is the price you pay. New ideas mid-way get their own quote first.',
  },
];

export const shlBook = {
  name: 'shl-book',
  kind: 'Own product • In testing',
  headline: 'Bill-book & invoicing software for Indian businesses',
  summary:
    'Built from scratch for everyday business billing — designed to work like a digital bill book so owners can create bills and keep clean records without heavy accounting software.',
  highlights: [
    'Built in-house by SHL Solutions (not a client mockup)',
    'Designed for small-business billing workflows',
    'Currently in active testing before public launch',
  ],
};

export type Project = {
  slug: string;
  client: string;
  kind: string;
  summary: string;
  built: string[];
  result: string;
  accent: string;
  sample: boolean;
  demoHref?: string;
};

// Live clickable sample demos + space for real client projects as they launch.
export const projects: Project[] = [
  {
    slug: 'pizza-shop',
    client: 'Napoli Crusto Pizzeria',
    kind: 'Visual storefront + custom pizza builder',
    summary:
      'Full-bleed wood-fired hero showcase, frosted best-seller quick-add cards, categorized pizzas/sides/beverages, interactive custom topping builder, and WhatsApp kitchen checkout.',
    built: ['Hero video slot', 'Custom topping builder', 'Menu & beverage grid', 'WhatsApp order bag'],
    result: 'Shop owners see their full storefront live on mobile before you ever talk pricing.',
    accent: '#d94e34',
    sample: true,
    demoHref: '/demos/pizza-shop',
  },
  {
    slug: 'dental-clinic',
    client: 'Smile Corner Dental',
    kind: 'Website + WhatsApp bookings',
    summary:
      'Patients view treatments and timings, pick a slot on the website, get a WhatsApp confirmation, and receive a reminder the evening before.',
    built: ['Mobile-first clinic site', 'Slot booking form', 'WhatsApp confirmations', 'Editable timings and fees'],
    result: 'Front desk stops answering the same five questions on the phone.',
    accent: '#0060e6',
    sample: true,
    demoHref: '/demos/dental-clinic',
  },
  {
    slug: 'sweet-shop',
    client: 'Sharma Sweets',
    kind: 'Menu site + WhatsApp orders',
    summary:
      'A live rate-card menu the owner can update from their phone, with an instant WhatsApp order list for festival boxes and daily sweets.',
    built: ['Phone-editable rate card', 'WhatsApp order builder', 'Festival box highlights', 'Google listing setup'],
    result: 'Orders arrive as tidy WhatsApp messages instead of missed calls.',
    accent: '#0891b2',
    sample: true,
    demoHref: '/demos/sweet-shop',
  },
  {
    slug: 'salon',
    client: 'Ananya Hair & Beauty',
    kind: 'Quick site + appointments',
    summary:
      'A clean neighbourhood salon site with a clear service rate card, stylist availability, and direct appointment requests.',
    built: ['Launched in days', 'Filterable service list', 'Appointment request form', 'Click-to-WhatsApp button'],
    result: 'Customers check prices before messaging and book without back-and-forth calls.',
    accent: '#0f172a',
    sample: true,
    demoHref: '/demos/salon',
  },
];

export type Testimonial = {
  quote: string;
  name: string;
  /** e.g. "Owner, Sharma Sweets" */
  role: string;
};

// Only add REAL testimonials from real clients, with their permission.
// While this list is empty, the ticker on Home shows clearly-marked placeholder
// cards ("This space is saved for my first clients' reviews"). Real entries replace them.
export const testimonials: Testimonial[] = [];

export const faqs = [
  {
    q: 'Do I own the website?',
    a: 'Yes. The domain, code and content are yours. If you ever move to another developer, you take everything with you.',
  },
  {
    q: 'What is the difference between a custom website and a website in days?',
    a: 'A website in days is a simple, fast site with fixed sections, good for getting online quickly. A custom website is designed around your business and comes with a content editor and room for features like bookings or payments.',
  },
  {
    q: 'Can I edit the site myself?',
    a: 'Yes. Custom websites come with a content editor, so you can change text, photos, prices and posts from your phone.',
  },
  {
    q: 'Is the WhatsApp automation official?',
    a: 'Yes. It uses the WhatsApp Business Platform from Meta. Marketing messages only go to customers who have agreed to receive them.',
  },
  {
    q: 'Do you only work with businesses in Virar?',
    a: 'No. I work with clients anywhere in India over calls and WhatsApp, and can meet in person around Virar and Mumbai.',
  },
  {
    q: 'How much does a website cost?',
    a: 'Static websites start at ₹20,000, dynamic websites start at ₹50,000, Shopify stores start at ₹30,000, and custom online stores start at ₹1,00,000+ depending on features. Every project gets a fixed written quote after the free call, and the full price list is on the pricing page.',
  },
];

// ---------------------------------------------------------------------------
// Pricing page. Public prices only. Lowest acceptable prices and bargaining
// rules are kept privately in docs/pricing-research.md, never here.
// ---------------------------------------------------------------------------

export type Plan = {
  slug: string;
  name: string;
  /** Contact-form option ticked by this plan's button. */
  need: string;
  bestFor: string;
  pricePrefix?: string;
  price: string;
  priceNote: string;
  includes: string[];
  /** What the client pays to keep it running, at actual cost. */
  running: string;
};

export const plans: Plan[] = [
  {
    slug: 'static',
    name: 'Websites in days (Static)',
    need: 'Websites in days',
    bestFor: 'Shops, clinics, restaurants, coaching classes and new businesses that need to be online fast.',
    pricePrefix: 'From',
    price: '₹20,000',
    priceNote: 'one-time · depends on scope',
    includes: [
      'Multi-page layout scoped to your business',
      'Designed for Android phones first',
      'Contact form and WhatsApp button',
      'Google search basics',
      'Domain and hosting set up in your name',
      '2 rounds of changes while building',
      '15 days of free bug fixes after launch',
    ],
    running: 'About ₹1,000 a year for the domain. Hosting is free.',
  },
  {
    slug: 'dynamic',
    name: 'Custom websites (Dynamic)',
    need: 'Custom websites',
    bestFor: 'Businesses that change content often, or need logins, bookings or saved enquiries.',
    pricePrefix: 'From',
    price: '₹50,000',
    priceNote: 'one-time',
    includes: [
      'Designed from scratch for your business',
      'Admin panel to edit your own content',
      'Database for enquiries, bookings or members',
      'Logins and user roles, if needed',
      'Built with Python or Node',
      '2 rounds of changes while building',
      '15 days of free bug fixes after launch',
    ],
    running: 'About ₹1,000–₹2,500 a month for the server and database.',
  },
  {
    slug: 'shopify',
    name: 'Shopify store',
    need: 'Online store',
    bestFor: 'Brands that want to sell online quickly without running their own servers.',
    pricePrefix: 'From',
    price: '₹30,000',
    priceNote: 'one-time, plus the Shopify plan',
    includes: [
      'Store design and theme setup',
      'Products, categories and variants',
      'Razorpay, UPI and card payments',
      'Shipping, returns and policy pages',
      'Your domain connected',
      'Training so you can run the store yourself',
    ],
    running: 'Shopify plan from ₹1,800 a month (billed yearly), plus 0.6%–2% per online payment.',
  },
];

export const customStore = {
  slug: 'custom-store',
  name: 'Custom online store',
  need: 'Online store',
  bestFor: 'When Shopify is not a good fit: your own rules, your own data, no monthly platform fee.',
  price: '₹1,00,000+',
  priceNote: 'one-time · depends on features',
  includes: [
    'Product catalogue with categories',
    'Sizes, colours and other variants',
    'Cart and checkout',
    'Razorpay: UPI, cards and netbanking',
    'Admin panel to manage orders',
    'Stock tracking',
    'Discount coupons',
    'Customer accounts and order history',
    'GST invoice PDF for every order',
    'Order updates by email and WhatsApp',
    'Shipping charges, flat or by pincode',
  ],
  extras: [
    'Multi-vendor marketplace (many sellers)',
    'Mobile app',
    'Tally or ERP sync',
    'Courier automation (Shiprocket and others)',
    'Loyalty points and rewards',
    'Moving products and orders from an old store',
  ],
  running: 'About ₹1,500–₹3,000 a month for the server, database and email.',
};

/**
 * Numbers behind the "Shopify or a custom store?" cost chart on the pricing page.
 * Shopify figures checked December 2026 (shopify.com/in/pricing and theme store);
 * re-check them every few months, they change.
 */
export const storeCompare = {
  checked: 'December 2026',
  years: 3,
  shopify: {
    setup: 30000, // starting Shopify store build (plans above)
    premiumTheme: 30000, // one-time; premium themes are about $140–$425 (₹12,000–₹36,000)
    apps: 2000, // assumed 2–4 paid apps (reviews, WhatsApp alerts, filters), per month
    defaultPlan: 'grow' as const,
    plans: [
      { id: 'basic', label: 'Basic', base: 1800, plan: 2124, feePct: 2 }, // ₹1,800/mo yearly + 18% GST
      { id: 'grow', label: 'Grow', base: 6700, plan: 7906, feePct: 1 }, // ₹6,700/mo yearly + 18% GST
      { id: 'advanced', label: 'Advanced', base: 27100, plan: 31978, feePct: 0.6 }, // ₹27,100/mo yearly + 18% GST
    ],
  },
  custom: {
    build: 100000, // customStore.price starting figure
    server: 2500, // per month, at actual cost; customStore.running says ₹1,500–₹3,000
    care: 5000, // optional Store care plan from carePlans
  },
  sales: { min: 0, max: 500000, step: 10000, start: 40000 }, // prepaid online sales per month
};

export const changePrices = [
  { item: 'Small edit: text, photo, price or phone number (up to about 30 minutes)', price: '₹500' },
  { item: 'Pack of 5 small edits, used within 3 months', price: '₹2,000' },
  { item: 'New page on a static website, using the existing design', price: '₹1,500–₹2,500' },
  { item: 'New section, new feature or design change', price: '₹1,000/hour, agreed before starting' },
  { item: 'Urgent, same-day work', price: '+50%' },
];

export const carePlans = [
  {
    name: 'Static care',
    pricePrefix: '',
    price: '₹2,000',
    for: 'For static websites',
    includes: ['Uptime checks', 'Domain renewals handled', 'Security checks and backups', '1 small edit every month'],
  },
  {
    name: 'Dynamic care',
    pricePrefix: 'From',
    price: '₹3,000',
    for: 'For dynamic websites',
    includes: ['Everything in Static care', 'Database backups', 'Server and security updates', 'Fixes when something breaks'],
  },
  {
    name: 'Store care',
    pricePrefix: 'From',
    price: '₹5,000',
    for: 'For custom online stores',
    includes: ['Everything in Dynamic care', 'Payment and order monitoring', 'Priority fixes', 'Help during sales and festival rush'],
  },
];

// Project payments are made in three parts. Change the percentages here and
// the terms page and pricing page update themselves. They must add up to 100.
export const payment = {
  advance: 40, // before work starts
  midway: 30, // when half the work is done (design approved and build underway)
  final: 30, // at delivery, before the code and accounts are handed over
};

/** "₹16,000" style amount for a percentage of a project price. */
export const share = (total: number, pct: number) => '₹' + Math.round((total * pct) / 100).toLocaleString('en-IN');
