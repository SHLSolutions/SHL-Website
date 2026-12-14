export interface ServiceFeatureBlock {
  eyebrow: string;
  title: string;
  summary: string;
  badge?: string;
  bullets: string[];
  visual:
    | 'browser-responsive'
    | 'cms-editor'
    | 'fast-pipeline'
    | 'upgrade-path'
    | 'wa-templates'
    | 'wa-campaigns'
    | 'wa-inbox'
    | 'wa-ai-planned'
    | 'apps-shlbooks'
    | 'apps-portal'
    | 'ai-campaign-builder'
    | 'backend-flow'
    | 'care-monitor';
}

export interface ServiceDetailContent {
  slug: string;
  heroVisualNote: string;
  features: ServiceFeatureBlock[];
}

export const serviceDetails: Record<string, ServiceDetailContent> = {
  whatsapp: {
    slug: 'whatsapp',
    heroVisualNote: 'Built on the official WhatsApp Business Platform from Meta.',
    features: [
      {
        eyebrow: 'Templates',
        title: 'Template creation and management',
        summary:
          'Keep booking confirmations, payment receipts, and appointment reminders structured cleanly with dynamic customer details.',
        bullets: ['Approved Meta message templates', 'Auto-filled customer name, amount & slot fields', 'Consistent brand tone across replies'],
        visual: 'wa-templates',
      },
      {
        eyebrow: 'Broadcasts',
        title: 'Campaign sending via official API',
        summary:
          'Send festive offers, new arrivals, or checkup reminders strictly to customers who have opted in — without risking personal-number bans.',
        bullets: ['Opt-in customer lists only', 'Track delivered and reply status', 'Uses official Meta API limits'],
        visual: 'wa-campaigns',
      },
      {
        eyebrow: 'Team Inbox',
        title: 'Shared inbox and instant auto-replies',
        summary:
          'Your whole team sees incoming chats in one place, while instant auto-replies greet midnight enquiries and flag unanswered threads.',
        bullets: ['24/7 instant first response', 'One shared number for your team', 'Alerts for waiting conversations'],
        visual: 'wa-inbox',
      },
      {
        eyebrow: 'Roadmap',
        title: 'AI-assisted customer responses',
        badge: 'Planned / In Development',
        summary:
          'Smart reply drafts and FAQ routing based on your business catalogue are planned next, with human review before sending.',
        bullets: ['Context-aware reply suggestions', 'Human approval toggle', 'Launching after core platform rollout'],
        visual: 'wa-ai-planned',
      },
    ],
  },
  websites: {
    slug: 'websites',
    heroVisualNote: 'Coded from scratch — fast on budget Android phones and easy to edit yourself.',
    features: [
      {
        eyebrow: 'Custom Design',
        title: 'Tailored layout, not a bloated template',
        summary:
          'Every section is built around how your customers actually browse, compare prices, and reach out on mobile.',
        bullets: ['Mobile-first layout & typography', 'Sub-second static page speed', 'Clean SEO structure & schema'],
        visual: 'browser-responsive',
      },
      {
        eyebrow: 'Content Editor',
        title: 'Update text, photos, and prices from your phone',
        summary:
          'No waiting days for a developer to swap a festival rate or photo. Edit entries in your CMS and publish cleanly.',
        bullets: ['Draft & publish workflow', 'Revision history & safe rollback', 'Enquiry inbox built in'],
        visual: 'cms-editor',
      },
    ],
  },
  'quick-sites': {
    slug: 'quick-sites',
    heroVisualNote: 'Clean static launch in days, with zero monthly hosting fees.',
    features: [
      {
        eyebrow: 'Rapid Launch',
        title: 'From first call to live domain in days',
        summary:
          'Ideal for shops, clinics, and new launches that need a fast, credible online presence without months of back-and-forth.',
        bullets: ['Up to 20 clean pages', 'Free Cloudflare Pages hosting', 'Contact form + WhatsApp button'],
        visual: 'fast-pipeline',
      },
      {
        eyebrow: 'Room to Grow',
        title: 'Upgrade seamlessly whenever you need more',
        summary:
          'Start lean now and add a custom CMS editor, online booking flows, or WhatsApp automation later without throwing away your site.',
        bullets: ['Clean codebase you own', 'Built for Android speed', 'Easy upgrade path'],
        visual: 'upgrade-path',
      },
    ],
  },
  marketing: {
    slug: 'marketing',
    heroVisualNote: 'Currently in active build — early-access waitlist is open.',
    features: [
      {
        eyebrow: 'AI Campaign Studio',
        title: 'Describe your offer and preview ready-to-send posts',
        badge: 'Coming soon',
        summary:
          'Turn a single prompt into social captions, WhatsApp broadcast drafts, and a suggested send schedule for your opted-in audience.',
        bullets: ['Offer-to-copy generation', 'Social + WhatsApp formatting', 'Clear plain-number results'],
        visual: 'ai-campaign-builder',
      },
      {
        eyebrow: 'Connected Channels',
        title: 'Built to plug straight into WhatsApp & your site',
        badge: 'Coming soon',
        summary:
          'Instead of exporting CSVs between disconnected tools, campaigns tie back to your website offers and opt-in customer list.',
        bullets: ['Opt-in compliance built in', 'Festive & reminder templates', 'Early-list access open'],
        visual: 'wa-campaigns',
      },
    ],
  },
  apps: {
    slug: 'apps',
    heroVisualNote: 'Custom portals, booking tools, and in-house software like SHL Books.',
    features: [
      {
        eyebrow: 'In-House Product',
        title: 'Digital bill-book & invoicing workflows (SHL Books)',
        badge: 'In testing',
        summary:
          'Built for everyday Indian business billing — create clean bills, track pending vs. paid records, and skip heavy accounting bloat.',
        bullets: ['Fast bill creation', 'Paid & pending tracking', 'Built from scratch in-house'],
        visual: 'apps-shlbooks',
      },
      {
        eyebrow: 'Custom Tools',
        title: 'Booking systems & internal dashboards',
        summary:
          'Replace messy spreadsheets with focused web portals for appointments, student records, or order tracking.',
        bullets: ['Role-based team logins', 'Clean mobile admin views', 'Reliable database storage'],
        visual: 'apps-portal',
      },
    ],
  },
  backend: {
    slug: 'backend',
    heroVisualNote: 'Connect payments, databases, and messaging without manual copy-paste.',
    features: [
      {
        eyebrow: 'Integrations',
        title: 'Payments, APIs, and automated handoffs',
        summary:
          'Wire Razorpay or UPI checkouts directly into order records, invoice PDFs, and automated WhatsApp confirmations.',
        bullets: ['Razorpay & UPI webhooks', 'REST APIs & SQL databases', 'Clean data migration'],
        visual: 'backend-flow',
      },
    ],
  },
  care: {
    slug: 'care',
    heroVisualNote: 'One predictable monthly plan so your site stays fast, backed up, and current.',
    features: [
      {
        eyebrow: 'Peace of Mind',
        title: 'Uptime checks, security updates, and monthly edits',
        summary:
          'Never worry about expiring domains, broken links, or small text/photo updates — everything is monitored and handled for you.',
        bullets: ['Continuous uptime monitoring', 'Domain & SSL renewals handled', 'Small monthly edits included'],
        visual: 'care-monitor',
      },
    ],
  },
};
