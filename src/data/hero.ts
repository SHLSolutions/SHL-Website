export type HeroServiceId = 'website' | 'whatsapp' | 'cms' | 'software' | 'marketing';

export interface HeroServiceCard {
  id: HeroServiceId;
  title: string;
  shortTitle: string;
  /** CSS gradient/tint token for the frosted card surface */
  tint: string;
  accent: string;
  iconBg: string;
  /** Desktop resting position in % of the hero stage (kept clear of the left copy block) */
  anchor: { xPct: number; yPct: number; tilt: number };
  /** Float phase & frequency multipliers */
  float: { phase: number; speedX: number; speedY: number; ampX: number; ampY: number };
  contactNeed: string;
}

export interface HeroSphere {
  id: string;
  size: number;
  xPct: number;
  yPct: number;
  layer: 'back' | 'mid' | 'front';
  palette: 'blue' | 'pink' | 'violet' | 'amber' | 'mint';
  depth: number;
  phase: number;
  blur?: number;
}

export interface HeroSynergy {
  pair: [HeroServiceId, HeroServiceId];
  outcome: string;
  detail: string;
  accent: string;
  demoTarget: HeroServiceId;
}

export const heroCopy = {
  eyebrow: 'Digital solutions for ambitious businesses',
  headlineStart: 'Your Business Deserves',
  headlineAccent: 'More',
  headlineEnd: 'Than Just a Website.',
  supporting:
    'We build connected digital experiences — from websites and business software to WhatsApp automation and AI-powered tools — that help you grow.',
  primaryCta: { label: 'Build Your Digital Presence', href: '/contact' },
  secondaryCta: { label: 'Explore Our Work', href: '/demos' },
};

export const heroCards: HeroServiceCard[] = [
  {
    id: 'website',
    title: 'Website Development',
    shortTitle: 'Website',
    tint: 'rgba(239, 245, 255, 0.82)',
    accent: '#0060e6',
    iconBg: 'linear-gradient(135deg, #e0edff 0%, #c7dfff 100%)',
    anchor: { xPct: 54, yPct: 22, tilt: 5.5 },
    float: { phase: 0.2, speedX: 0.55, speedY: 0.72, ampX: 11, ampY: 9 },
    contactNeed: 'Custom website',
  },
  {
    id: 'whatsapp',
    title: 'WhatsApp Automation',
    shortTitle: 'WhatsApp',
    tint: 'rgba(236, 253, 245, 0.84)',
    accent: '#16a34a',
    iconBg: 'linear-gradient(135deg, #dcfce7 0%, #bbf7d0 100%)',
    anchor: { xPct: 80, yPct: 21, tilt: 6.2 },
    float: { phase: 1.4, speedX: 0.48, speedY: 0.65, ampX: 10, ampY: 11 },
    contactNeed: 'WhatsApp messaging',
  },
  {
    id: 'marketing',
    title: 'AI Marketing',
    shortTitle: 'AI Marketing',
    tint: 'rgba(245, 243, 255, 0.84)',
    accent: '#7c3aed',
    iconBg: 'linear-gradient(135deg, #ede9fe 0%, #ddd6fe 100%)',
    anchor: { xPct: 89, yPct: 48, tilt: -5.5 },
    float: { phase: 2.5, speedX: 0.62, speedY: 0.52, ampX: 9, ampY: 12 },
    contactNeed: 'AI marketing',
  },
  {
    id: 'software',
    title: 'Business Software',
    shortTitle: 'Software',
    tint: 'rgba(238, 249, 246, 0.84)',
    accent: '#0d9488',
    iconBg: 'linear-gradient(135deg, #ccfbf1 0%, #99f6e4 100%)',
    anchor: { xPct: 79, yPct: 75, tilt: 4.2 },
    float: { phase: 3.7, speedX: 0.5, speedY: 0.68, ampX: 12, ampY: 9 },
    contactNeed: 'Web apps and dashboards',
  },
  {
    id: 'cms',
    title: 'Content Management',
    shortTitle: 'CMS',
    tint: 'rgba(255, 247, 237, 0.86)',
    accent: '#ea580c',
    iconBg: 'linear-gradient(135deg, #ffedd5 0%, #fed7aa 100%)',
    anchor: { xPct: 55, yPct: 76, tilt: -4.8 },
    float: { phase: 4.9, speedX: 0.58, speedY: 0.56, ampX: 10, ampY: 10 },
    contactNeed: 'Custom website',
  },
];

export const heroSpheres: HeroSphere[] = [
  // Behind headline & copy (soft depth, subtle opacity handled in CSS)
  { id: 'sp-left-edge', size: 124, xPct: -1, yPct: 22, layer: 'back', palette: 'violet', depth: 0.35, phase: 0.4, blur: 1 },
  { id: 'sp-headline-rose', size: 20, xPct: 14, yPct: 36, layer: 'back', palette: 'pink', depth: 0.25, phase: 1.8 },
  { id: 'sp-headline-blue', size: 34, xPct: 1, yPct: 57, layer: 'back', palette: 'blue', depth: 0.3, phase: 2.6 },
  { id: 'sp-mid-mint', size: 22, xPct: 28, yPct: 18, layer: 'back', palette: 'mint', depth: 0.4, phase: 3.1 },
  { id: 'sp-center-amber', size: 18, xPct: 52, yPct: 39, layer: 'back', palette: 'amber', depth: 0.45, phase: 0.9 },
  { id: 'sp-bottom-left-orb', size: 190, xPct: 6, yPct: 97, layer: 'back', palette: 'blue', depth: 0.22, phase: 4.1, blur: 6 },

  // Midground centerpiece & orbital accents
  { id: 'sp-centerpiece', size: 192, xPct: 68, yPct: 48, layer: 'mid', palette: 'blue', depth: 0.72, phase: 1.1 },
  { id: 'sp-top-amber', size: 54, xPct: 71, yPct: 5, layer: 'mid', palette: 'amber', depth: 0.6, phase: 2.3 },
  { id: 'sp-top-pink', size: 22, xPct: 60, yPct: 13, layer: 'mid', palette: 'pink', depth: 0.55, phase: 4.4 },
  { id: 'sp-top-blue-dot', size: 13, xPct: 83, yPct: 9, layer: 'mid', palette: 'blue', depth: 0.5, phase: 5.2 },
  { id: 'sp-mid-blue-sm', size: 24, xPct: 66, yPct: 69, layer: 'mid', palette: 'blue', depth: 0.58, phase: 3.6 },
  { id: 'sp-bottom-pink', size: 62, xPct: 47, yPct: 89, layer: 'mid', palette: 'pink', depth: 0.65, phase: 0.7 },
  { id: 'sp-bottom-mint', size: 50, xPct: 73, yPct: 85, layer: 'mid', palette: 'mint', depth: 0.62, phase: 2.9 },
  { id: 'sp-right-blue', size: 18, xPct: 86, yPct: 35, layer: 'mid', palette: 'blue', depth: 0.68, phase: 1.5 },
  { id: 'sp-right-violet', size: 20, xPct: 91, yPct: 63, layer: 'mid', palette: 'violet', depth: 0.6, phase: 4.7 },
  { id: 'sp-bottom-gold', size: 14, xPct: 56, yPct: 90, layer: 'mid', palette: 'amber', depth: 0.52, phase: 3.3 },
  { id: 'sp-bottom-lilac', size: 24, xPct: 89, yPct: 86, layer: 'mid', palette: 'violet', depth: 0.5, phase: 5.5 },

  // Foreground accents at edges (high parallax depth, pointer-events: none)
  { id: 'sp-orb-orange-hi', size: 32, xPct: 75, yPct: 41, layer: 'front', palette: 'amber', depth: 0.92, phase: 1.9 },
  { id: 'sp-right-rose-edge', size: 158, xPct: 99, yPct: 26, layer: 'front', palette: 'pink', depth: 0.85, phase: 2.8, blur: 2 },
  { id: 'sp-bottom-right-glow', size: 180, xPct: 96, yPct: 92, layer: 'back', palette: 'violet', depth: 0.28, phase: 0.5, blur: 8 },
];

export const heroSynergies: HeroSynergy[] = [
  {
    pair: ['website', 'whatsapp'],
    outcome: 'More Customer Enquiries',
    detail: 'Website visitors book or enquire and get an instant WhatsApp reply within seconds.',
    accent: '#0060e6',
    demoTarget: 'whatsapp',
  },
  {
    pair: ['website', 'cms'],
    outcome: 'Edit Your Site Anytime',
    detail: 'Update rates, photos, and offers from your phone with zero developer wait.',
    accent: '#ea580c',
    demoTarget: 'cms',
  },
  {
    pair: ['whatsapp', 'software'],
    outcome: 'Bookings & Billing in Sync',
    detail: 'Confirmed WhatsApp slots turn into clean bills and customer records automatically.',
    accent: '#0d9488',
    demoTarget: 'software',
  },
  {
    pair: ['whatsapp', 'marketing'],
    outcome: 'Automated Follow-up Campaigns',
    detail: 'Send timely reminders and festive offers to customers who opted in.',
    accent: '#7c3aed',
    demoTarget: 'marketing',
  },
  {
    pair: ['software', 'marketing'],
    outcome: 'Repeat Customers on Autopilot',
    detail: 'Spot past buyers in your records and bring them back with smart offers.',
    accent: '#7c3aed',
    demoTarget: 'marketing',
  },
];

export function findSynergy(a: HeroServiceId, b: HeroServiceId): HeroSynergy | undefined {
  return heroSynergies.find(
    (s) => (s.pair[0] === a && s.pair[1] === b) || (s.pair[0] === b && s.pair[1] === a)
  );
}
