// All business facts and copy that repeat across pages live here.
// Edit this file to change contact details, services or projects.

export const site = {
  name: 'SHL Solutions',
  url: 'https://shlsolutions.co.in',
  email: 'contact@shlsolutions.co.in',
  city: 'Virar, Maharashtra',
  // TODO: add a business WhatsApp number (digits with country code, e.g. 919876543210)
  // to show a "Chat on WhatsApp" button. Leave empty to hide it.
  whatsapp: '',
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
  { href: '/work', label: 'Work' },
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
  /** Short public price shown with the offering, e.g. "From ₹15,000". */
  price?: string;
  accent: string;
};

// The four main offerings, shown in the scroll showcase on Home.
export const offerings: Service[] = [
  {
    slug: 'websites',
    title: 'Custom websites',
    headline: 'Build your custom website with us',
    short: 'Designed and coded from scratch, with an editor so you can change it yourself.',
    detail:
      'A website made for your business and your customers, not a template. It comes with a simple content editor, so you can change text, photos, prices and posts from your phone without calling a developer.',
    includes: ['Design and page copy', 'Content editor for your team', 'Fast on any Android phone', 'Google search basics'],
    cta: 'Plan my website',
    price: 'From ₹50,000',
    accent: '#4f46e5',
  },
  {
    slug: 'whatsapp',
    title: 'WhatsApp messaging',
    headline: 'Handle WhatsApp with us. No message gets ignored.',
    short: 'Instant replies, one shared inbox, and reminders for every chat still waiting.',
    detail:
      'Every customer message gets an answer. Instant auto-replies, one inbox your whole team can use, follow-up reminders for unanswered chats, and booking and order updates that send themselves. Built on the official WhatsApp Business Platform.',
    includes: ['Instant replies, even at midnight', 'Shared inbox for your team', 'Alerts for unanswered chats', 'Booking, order and payment updates'],
    cta: 'Set up WhatsApp',
    accent: '#06b6d4',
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
    accent: '#f43f5e',
  },
  {
    slug: 'quick-sites',
    title: 'Websites in days',
    headline: 'Online in days, not months',
    short: 'A fast static website for new businesses, launches and events.',
    detail:
      'Need to be online this week? A clean, fast static site with your services, photos and contact details, launched in days. It costs almost nothing to host, and you can grow it into a custom website later.',
    includes: ['Live in days', 'Very low running cost', 'Contact form and WhatsApp button', 'Upgrade to a custom site later'],
    cta: 'Get online fast',
    price: '₹15,000',
    accent: '#0f172a',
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
    accent: '#4f46e5',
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
    accent: '#4f46e5',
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
    accent: '#4f46e5',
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
    text: 'The price we agree is the price you pay. New ideas mid-way get their own quote first.',
  },
];

export type Project = {
  slug: string;
  client: string;
  kind: string;
  summary: string;
  built: string[];
  result: string;
  accent: string;
  sample: boolean;
};

// TODO: replace these example projects with real client work.
// Keep `sample: true` until a project is real, so the page labels it honestly.
export const projects: Project[] = [
  {
    slug: 'clinic',
    client: 'Neighbourhood dental clinic',
    kind: 'Website + WhatsApp bookings',
    summary:
      'Patients book a slot from the website, get a WhatsApp confirmation, and receive a reminder the evening before.',
    built: ['Five-page website', 'Booking form', 'WhatsApp confirmations and reminders', 'Content editor for timings and fees'],
    result: 'Front desk stops answering the same five questions on the phone.',
    accent: '#06b6d4',
    sample: true,
  },
  {
    slug: 'restaurant',
    client: 'Family restaurant',
    kind: 'Menu site + WhatsApp orders',
    summary:
      'A menu the owner updates from their phone, with a WhatsApp order button and daily specials sent to regulars who opted in.',
    built: ['Mobile-first menu', 'WhatsApp ordering', 'Specials broadcast', 'Google listing setup'],
    result: 'Orders arrive as tidy WhatsApp messages instead of missed calls.',
    accent: '#f43f5e',
    sample: true,
  },
  {
    slug: 'coaching',
    client: 'Coaching classes',
    kind: 'Student portal',
    summary:
      'Parents see attendance, fees due and test marks in one place. Fee reminders go out automatically on WhatsApp.',
    built: ['Student and parent logins', 'Attendance and marks', 'Fee tracking with Razorpay', 'WhatsApp reminders'],
    result: 'The office spends one evening a month on fees instead of a whole week.',
    accent: '#4f46e5',
    sample: true,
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
    a: 'Static websites cost ₹15,000 and dynamic websites start at ₹50,000. Online stores start at ₹30,000 on Shopify. Every project gets a fixed written quote after the free call, and the full price list is on the pricing page.',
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
  /** Other sizes of the same plan, e.g. more pages or more languages. */
  variants?: { label: string; price: string }[];
  /** What the client pays to keep it running, at actual cost. */
  running: string;
};

export const plans: Plan[] = [
  {
    slug: 'static',
    name: 'Static website',
    need: 'Websites in days',
    bestFor: 'Shops, clinics, restaurants, coaching classes and new businesses that need to be online fast.',
    price: '₹15,000',
    priceNote: 'one-time',
    includes: [
      'Up to 20 pages',
      'Designed for Android phones first',
      'Contact form and WhatsApp button',
      'Google search basics',
      'Domain and hosting set up in your name',
      '2 rounds of changes while building',
      '15 days of free bug fixes after launch',
    ],
    variants: [
      { label: 'More than 20 pages', price: '₹18,000' },
      { label: 'In English, Hindi and Marathi', price: '₹20,000' },
    ],
    running: 'About ₹1,000 a year for the domain. Hosting is free.',
  },
  {
    slug: 'dynamic',
    name: 'Dynamic website',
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
    running: 'Shopify plan from ₹1,499 a month, plus about 2% per online payment.',
  },
];

export const customStore = {
  slug: 'custom-store',
  name: 'Custom online store',
  need: 'Online store',
  bestFor: 'When Shopify is not a good fit: your own rules, your own data, no monthly platform fee.',
  price: '₹1,00,000',
  priceNote: 'one-time, for the first version',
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
 * Shopify figures checked November 2026 (shopify.com/in/pricing and theme store);
 * re-check them every few months, they change.
 */
export const storeCompare = {
  checked: 'November 2026',
  years: 3,
  shopify: {
    setup: 30000, // our Shopify store build (plans above)
    premiumTheme: 30000, // one-time; premium themes are about $140–$425 (₹12,000–₹36,000)
    plan: 1769, // Basic plan ₹1,499/month on yearly billing + 18% GST
    apps: 2000, // assumed 2–4 paid apps (reviews, WhatsApp alerts, filters), per month
    feePct: 2, // Shopify's extra fee on prepaid orders when using an outside gateway (Razorpay etc.) in India
  },
  custom: {
    build: 100000, // customStore.price
    server: 2500, // per month, at actual cost; customStore.running says ₹1,500–₹3,000
  },
  sales: { min: 0, max: 500000, step: 10000, start: 100000 }, // prepaid online sales per month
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
    price: '₹500',
    for: 'For static websites',
    includes: ['Uptime checks', 'Domain renewals handled', 'Security checks and backups', '1 small edit every month'],
  },
  {
    name: 'Dynamic care',
    pricePrefix: 'From',
    price: '₹1,500',
    for: 'For dynamic websites',
    includes: ['Everything in Static care', 'Database backups', 'Server and security updates', 'Fixes when something breaks'],
  },
  {
    name: 'Store care',
    pricePrefix: 'From',
    price: '₹3,000',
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
