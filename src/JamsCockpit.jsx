import { useState, useRef, useEffect, useCallback } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, CartesianGrid } from 'recharts';

// ─── Data ────────────────────────────────────────────────────────────────────

const SIGNALS = [
  { id: 1, source: 'Call Recording', theme: 'Integrations', strength: 5, date: '2026-03-24',
    summary: '5 demo calls this week had prospects ask about integrating with Slack and Teams. Common objection: "We need our PM tool to live where we already work."',
    detail: 'Across 12 demos this week, 5 prospects (42%) specifically asked about Slack and Microsoft Teams integrations. The most common phrasing was around "living where we work" — prospects don\'t want to context-switch between tools.\n\nKey quotes:\n• "If I can\'t get notifications in Slack, my team won\'t adopt it" — VP Ops, Series B fintech\n• "We tried Asana but it felt siloed from our comms stack" — PMO Lead, healthcare SaaS\n• "Teams integration is a dealbreaker for us" — IT Director, manufacturing\n\nRelated: 3 of these prospects also asked about Zapier/Make integrations for custom workflows.',
    suggestedContent: ['Blog Post', 'Sales One-Pager', 'Social Post'],
    relatedSignals: [6] },
  { id: 2, source: 'Support Ticket', theme: 'Reporting', strength: 12, date: '2026-03-23',
    summary: '12 tickets about custom report building in last 2 weeks. Users want dashboard templates they can modify, not start from scratch.',
    detail: 'Support ticket volume for reporting/dashboards has increased 40% over the past 2 weeks. The common thread: users want pre-built templates they can customize, not a blank canvas.\n\nTicket breakdown:\n• 5 tickets requesting "starter templates" for project status reports\n• 3 tickets about exporting dashboards to PDF for stakeholder sharing\n• 2 tickets about cross-project rollup reporting\n• 2 tickets about real-time dashboard sharing with external clients\n\nNPS comments from these users average 6.2 — below our target of 7.5. Addressing this could significantly improve satisfaction.',
    suggestedContent: ['Blog Post', 'Video Script', 'Website Page'],
    relatedSignals: [5] },
  { id: 3, source: 'Win/Loss', theme: 'Competition', strength: 3, date: '2026-03-22',
    summary: 'Lost 3 deals to Monday.com — prospects cited "better visual project timelines" and "more intuitive automations."',
    detail: 'Q1 loss analysis shows 3 deals lost to Monday.com in the past month, totaling ~$180K ARR.\n\nReasons cited:\n• Visual timelines / Gantt views (mentioned in all 3)\n• Automation builder UX — "Monday\'s felt more drag-and-drop" \n• Pre-built automation templates\n\nNotably, all 3 prospects rated Jams higher on collaboration features and pricing. The loss was specifically about visual project planning and automation ease.\n\nOpportunity: Our Gantt view ships in Q2. Creating "coming soon" content could help retention in active pipeline.',
    suggestedContent: ['Sales One-Pager', 'Blog Post', 'Email Nurture'],
    relatedSignals: [4, 8] },
  { id: 4, source: 'Competitor Intel', theme: 'AI Features', strength: 4, date: '2026-03-22',
    summary: 'Asana launched AI-powered project summaries. Multiple prospects asked "Does Jams have AI features?"',
    detail: 'Asana announced "Asana Intelligence" updates on March 18, including:\n• AI project status summaries\n• Smart task prioritization\n• Automated standup reports\n\nImpact on Jams pipeline:\n• 4 active prospects have asked about AI features since the announcement\n• 2 current customers flagged it in QBRs\n• Social mentions comparing Jams to "AI-powered" competitors up 60%\n\nOur AI roadmap has similar features planned for Q3. Need content that positions our current automation capabilities while building anticipation for AI features.',
    suggestedContent: ['Blog Post', 'Social Post', 'Website Page', 'Email Nurture'],
    relatedSignals: [3] },
  { id: 5, source: 'Call Recording', theme: 'Security', strength: 8, date: '2026-03-21',
    summary: 'Enterprise prospects consistently ask about SOC 2 compliance and SSO. Security is a top 3 concern in 8 of 12 enterprise calls.',
    detail: 'Enterprise segment analysis (deals >$50K ARR):\n\nSecurity came up in 8 of 12 enterprise calls this month (67%). Specific asks:\n• SOC 2 Type II certification status — 6 mentions\n• SSO/SAML support — 5 mentions\n• Data residency options — 3 mentions\n• Audit logging — 4 mentions\n• Role-based access controls — 3 mentions\n\nWe have SOC 2 Type II and SSO, but prospects don\'t know this because it\'s buried in our docs. Need prominent security content and a dedicated trust/security page.',
    suggestedContent: ['Website Page', 'Sales One-Pager', 'Blog Post', 'Case Study Pitch'],
    relatedSignals: [1] },
  { id: 6, source: 'Support Ticket', theme: 'Mobile', strength: 7, date: '2026-03-21',
    summary: '7 tickets requesting mobile app improvements. Users want to approve tasks and view dashboards on mobile.',
    detail: 'Mobile app feedback has been trending upward for 3 consecutive months.\n\nTop mobile requests:\n• Task approval workflow on mobile — 4 tickets\n• Mobile dashboard viewing — 3 tickets\n• Push notifications for @mentions — 3 tickets\n• Offline mode for travel — 2 tickets\n\nUser segments requesting mobile improvements:\n• Field teams / remote workers (45%)\n• Executives who approve on-the-go (35%)\n• Sales teams tracking project delivery (20%)\n\nMobile v2.0 ships in April. Content opportunity to build excitement and showcase new features.',
    suggestedContent: ['Blog Post', 'Social Post', 'Email Nurture', 'Video Script'],
    relatedSignals: [2] },
  { id: 7, source: 'Win/Loss', theme: 'Onboarding', strength: 4, date: '2026-03-20',
    summary: 'Won 4 deals where onboarding experience was cited as key differentiator. New interactive onboarding wizard getting strong feedback.',
    detail: 'Win analysis highlights — onboarding as competitive advantage:\n\n4 recent wins (combined $220K ARR) cited onboarding as a top-3 decision factor.\n\nQuotes:\n• "The onboarding wizard had my team productive in 2 days vs 2 weeks with our last tool" — Director of Ops\n• "Your templates got us from zero to managed projects in under an hour" — PM Lead\n• "The guided setup felt like having a consultant, not just software" — CTO\n\nOnboarding NPS: 72 (up from 54 last quarter)\nTime-to-value: reduced from 14 days to 3 days with new wizard\n\nThis is a strong differentiator we should amplify across all channels.',
    suggestedContent: ['Case Study Pitch', 'Blog Post', 'Social Post', 'Video Script'],
    relatedSignals: [] },
  { id: 8, source: 'Competitor Intel', theme: 'Pricing', strength: 3, date: '2026-03-19',
    summary: 'ClickUp announced free tier expansion. Seeing more "why should I pay for Jams vs free ClickUp" in inbound.',
    detail: 'ClickUp expanded their free tier on March 15:\n• Unlimited tasks (was 100)\n• 5 spaces (was 1)\n• Basic automations included\n• Guest access now free\n\nImpact on Jams:\n• 3 inbound leads this week asked about our free tier\n• 2 trials mentioned ClickUp\'s free plan as alternative\n• Reddit thread comparing "free PM tools" trending with 400+ upvotes\n\nOur pricing advantage: better value at paid tiers with superior collaboration, security, and support. Need content that reframes the conversation from "free vs paid" to "total cost of ownership" and "tools that scale."',
    suggestedContent: ['Blog Post', 'Sales One-Pager', 'Social Post'],
    relatedSignals: [3] }
];

const CONTENT_BRIEFS = [
  { id: 1, signalId: 1, type: 'Blog Post', status: 'Approved', channel: 'Blog',
    title: '7 Integrations Your PM Tool Needs to Keep Your Team in Flow',
    audience: 'Mid-market ops leaders and PMs evaluating PM tools',
    keyPoints: ['Why context-switching kills productivity', 'The Slack/Teams integration imperative', 'How Jams connects your workflow across 50+ tools', 'Real customer workflow examples'],
    seoKeywords: ['project management integrations', 'Slack project management', 'Teams task management', 'PM tool integrations'],
    cta: 'Start a free trial to connect your tools',
    brief: 'Write a 1,500-word blog post positioning Jams as the PM hub that lives where teams already work. Lead with the productivity cost of context-switching (cite research), then showcase integration depth. Include 3 real workflow examples (Slack notifications, Teams tab, Zapier automation). End with integration setup simplicity — "connect in under 2 minutes."' },
  { id: 2, signalId: 2, type: 'Blog Post', status: 'In Production', channel: 'Blog',
    title: 'Stop Building Reports from Scratch: 10 Dashboard Templates for Project Leaders',
    audience: 'Project managers and ops leaders who need stakeholder reporting',
    keyPoints: ['Pain of blank-canvas reporting', 'Template-first approach to dashboards', '10 ready-to-use templates with screenshots', 'Customization without complexity'],
    seoKeywords: ['project dashboard templates', 'PM reporting templates', 'project status report template', 'project management dashboards'],
    cta: 'Access all 10 templates free in Jams',
    brief: 'Create a comprehensive guide featuring 10 dashboard templates. For each template: screenshot, use case, key metrics shown, and customization tips. Target the "template seekers" persona — people who want structure, not a blank canvas. SEO play for "project dashboard templates" (1.2K monthly searches, medium competition).' },
  { id: 3, signalId: 3, type: 'Sales One-Pager', status: 'In Review', channel: 'Sales',
    title: 'Jams vs Monday.com: Visual Project Planning Comparison',
    audience: 'Sales team for competitive deals against Monday.com',
    keyPoints: ['Feature-by-feature comparison on timelines and Gantt', 'Where Jams wins: collaboration, pricing, support', 'Upcoming Gantt view (Q2) preview', 'Customer switching stories'],
    seoKeywords: [],
    cta: 'Request a custom comparison demo',
    brief: 'One-page competitive battlecard for sales team. Format: two-column comparison. Acknowledge Monday.com\'s visual timeline strength while highlighting Jams advantages in collaboration, pricing (30% less at scale), and customer support (4.8 vs 4.2 G2 rating). Include "Coming in Q2" callout for our Gantt view. Add 2 customer quotes from Monday.com switchers.' },
  { id: 4, signalId: 4, type: 'Social Post', status: 'Approved', channel: 'Social',
    title: 'LinkedIn Thought Leadership: AI in Project Management — Hype vs Reality',
    audience: 'LinkedIn audience of PM professionals and tech leaders',
    keyPoints: ['AI hype cycle in PM tools', 'What actually helps vs what\'s marketing', 'Jams approach: practical automation first, AI that adds value', 'Teaser of upcoming AI features'],
    seoKeywords: ['AI project management', 'AI productivity tools'],
    cta: 'Follow Jams for product updates',
    brief: 'Write a LinkedIn post (200-300 words) from Jams\' founder perspective. Take a contrarian angle: "While competitors rush to slap AI labels on everything, we\'re focused on automations that actually save you time." Acknowledge the AI trend, but position Jams as thoughtful and customer-driven. End with a subtle teaser about upcoming AI features. Goal: thought leadership positioning, not product pitch.' },
  { id: 5, signalId: 5, type: 'Website Page', status: 'Draft', channel: 'Website',
    title: 'Jams Trust & Security Center',
    audience: 'Enterprise IT leaders, security teams, and compliance officers',
    keyPoints: ['SOC 2 Type II certification', 'SSO/SAML integration', 'Data residency and encryption', 'Audit logging and RBAC', 'Compliance roadmap'],
    seoKeywords: ['secure project management', 'SOC 2 project management tool', 'enterprise PM security'],
    cta: 'Download our security whitepaper',
    brief: 'Design a comprehensive Trust & Security page for jams.com. Sections: Security certifications (SOC 2 badge prominent), Authentication (SSO/SAML details), Data protection (encryption at rest and in transit), Access controls (RBAC explanation), Infrastructure (cloud provider, uptime SLA), Compliance roadmap. Include downloadable security whitepaper CTA. This page should be linkable from sales decks and RFP responses.' },
  { id: 6, signalId: 6, type: 'Email Nurture', status: 'Draft', channel: 'Email',
    title: 'Mobile-First Project Management: Jams v2.0 Preview',
    audience: 'Current users and trial users who use mobile',
    keyPoints: ['Mobile v2.0 feature preview', 'Task approval on mobile', 'Mobile dashboards', 'Push notification improvements'],
    seoKeywords: [],
    cta: 'Join the mobile v2.0 beta',
    brief: 'Write a 3-email nurture sequence for mobile v2.0 launch:\n\nEmail 1 (Teaser): "Your PM tool just got pocket-sized" — preview key features, build anticipation\nEmail 2 (Deep Dive): Feature spotlight with GIFs/screenshots — task approval, dashboards, notifications\nEmail 3 (Launch): "It\'s here" — download/update CTA, beta feedback invitation\n\nTarget segments: users who\'ve logged into mobile app in last 90 days + users who submitted mobile-related tickets.' },
  { id: 7, signalId: 7, type: 'Case Study Pitch', status: 'In Review', channel: 'Sales',
    title: 'Customer Story: How [Company] Got Their Team Productive in 48 Hours',
    audience: 'Prospects in evaluation stage, especially those comparing onboarding experiences',
    keyPoints: ['Before/after onboarding comparison', 'Time-to-value metrics', 'Team adoption rates', 'Interactive wizard walkthrough'],
    seoKeywords: ['PM tool onboarding', 'fast project management setup'],
    cta: 'See the onboarding experience yourself — start a trial',
    brief: 'Pitch a case study to 3 customers who rated onboarding 9+ in recent NPS. Story arc: the problem (slow onboarding with previous tool), the switch to Jams, the onboarding experience (specific wizard steps), the results (time-to-value, adoption %). Format: written case study + 2-minute video testimonial. Use in sales decks, website, and social proof campaigns.' },
  { id: 8, signalId: 8, type: 'Blog Post', status: 'Draft', channel: 'Blog',
    title: 'Free vs Paid PM Tools: The Hidden Costs of "Free" Project Management',
    audience: 'Budget-conscious teams evaluating PM tools, especially those considering free alternatives',
    keyPoints: ['Hidden costs of free tiers (time, limitations, migration)', 'TCO comparison framework', 'When free makes sense vs when it doesn\'t', 'Jams value at scale'],
    seoKeywords: ['free project management tools', 'project management tool comparison', 'ClickUp vs paid PM tools'],
    cta: 'Calculate your PM tool TCO with our free calculator',
    brief: 'Write a 2,000-word blog post that reframes the "free vs paid" conversation. Don\'t bash free tools — acknowledge they work for small teams. Instead, introduce a TCO framework: admin time, feature limitations, migration costs, security gaps, support quality. Include a simple calculator/table. Position Jams as "the tool that grows with you" — worth paying for when your team and projects scale.' },
  { id: 9, signalId: 4, type: 'Video Script', status: 'Draft', channel: 'Social',
    title: '60-Second Explainer: Smart Automations in Jams',
    audience: 'Social media audience, prospects interested in AI/automation',
    keyPoints: ['Show 3 automation examples in 60 seconds', 'Emphasize time saved per week', 'Subtle differentiation from competitors'],
    seoKeywords: ['project management automation', 'task automation'],
    cta: 'Try these automations free — link in bio',
    brief: 'Script a 60-second video (Instagram Reel / LinkedIn / YouTube Short):\n\n0-5s: Hook — "Your PM tool should work while you sleep"\n5-20s: Automation 1 — Auto-assign tasks when status changes\n20-35s: Automation 2 — Slack notification when deadline is at risk\n35-50s: Automation 3 — Weekly status report auto-generated and sent\n50-60s: CTA — "These automations take 30 seconds to set up. Link in bio."\n\nTone: energetic but professional. Show actual Jams UI screen recordings.' },
  { id: 10, signalId: 5, type: 'Sales One-Pager', status: 'In Production', channel: 'Sales',
    title: 'Jams Enterprise Security Overview',
    audience: 'Enterprise buyers, IT security teams, procurement',
    keyPoints: ['SOC 2 Type II certified', 'SSO/SAML/SCIM', '256-bit encryption', '99.99% uptime SLA'],
    seoKeywords: [],
    cta: 'Schedule a security-focused demo',
    brief: 'Create a polished one-page PDF for enterprise sales cycles. Design: clean, trust-building layout with security badges, certification logos, and key stats. Include: compliance certifications, authentication options, data protection details, infrastructure overview, and customer logos (enterprise tier). Sales team should be able to attach this to RFP responses and send to IT/security reviewers.' },
  { id: 11, signalId: 1, type: 'Social Post', status: 'In Production', channel: 'Social',
    title: 'LinkedIn Carousel: 5 Signs Your PM Tool is Creating More Work, Not Less',
    audience: 'LinkedIn audience of frustrated PM tool users',
    keyPoints: ['Context-switching between tools', 'Manual status updates', 'No integration with comms tools', 'Reporting takes hours', 'Onboarding new members is painful'],
    seoKeywords: [],
    cta: 'Swipe to see how Jams solves each one',
    brief: 'Design a 7-slide LinkedIn carousel:\nSlide 1: "5 Signs Your PM Tool is Creating More Work" (hook)\nSlides 2-6: One sign per slide with problem + Jams solution\nSlide 7: CTA — "Ready to switch? Free trial, no credit card"\n\nVisual style: bold text on brand-colored backgrounds, minimal graphics. Each slide should work standalone if someone screenshots it.' },
  { id: 12, signalId: 7, type: 'Blog Post', status: 'Approved', channel: 'Blog',
    title: 'Why Onboarding Is the Most Underrated Feature in Project Management Tools',
    audience: 'PM leaders evaluating tools, ops teams planning rollouts',
    keyPoints: ['Cost of poor onboarding (adoption failure stats)', 'What good PM onboarding looks like', 'Jams onboarding wizard walkthrough', 'Customer results data'],
    seoKeywords: ['PM tool onboarding', 'project management adoption', 'team onboarding software'],
    cta: 'Experience the onboarding yourself — start free',
    brief: 'Write a 1,200-word thought leadership post arguing that onboarding is the #1 predictor of PM tool success. Open with stat: "65% of PM tool implementations fail due to poor adoption." Walk through what great onboarding looks like (guided setup, templates, team import, quick wins). Showcase Jams wizard with screenshots. Include customer data: 3-day time-to-value, 72 NPS. SEO target: "project management tool onboarding."' }
];

const CALENDAR_ITEMS = [
  { id: 1, briefId: 12, title: 'Why Onboarding Is the Most Underrated Feature in PM Tools', type: 'Blog Post', channel: 'Blog', status: 'Published', dueDate: '2026-03-10', publishedDate: '2026-03-10', signalTheme: 'Onboarding' },
  { id: 2, briefId: null, title: 'Q1 Product Update: What\'s New in Jams', type: 'Blog Post', channel: 'Blog', status: 'Published', dueDate: '2026-03-05', publishedDate: '2026-03-05', signalTheme: 'Product' },
  { id: 3, briefId: null, title: '5 Workflow Automations to Save 5 Hours/Week', type: 'Blog Post', channel: 'Blog', status: 'Published', dueDate: '2026-03-12', publishedDate: '2026-03-12', signalTheme: 'Automation' },
  { id: 4, briefId: null, title: 'Customer Spotlight: How Nexus Corp Manages 50 Projects', type: 'Blog Post', channel: 'Blog', status: 'Published', dueDate: '2026-03-08', publishedDate: '2026-03-08', signalTheme: 'Case Study' },
  { id: 5, briefId: null, title: 'The Future of Project Collaboration (LinkedIn)', type: 'Social Post', channel: 'Social', status: 'Published', dueDate: '2026-03-06', publishedDate: '2026-03-06', signalTheme: 'Thought Leadership' },
  { id: 6, briefId: null, title: 'Jams vs Spreadsheets: A PM\'s Guide (LinkedIn)', type: 'Social Post', channel: 'Social', status: 'Published', dueDate: '2026-03-09', publishedDate: '2026-03-09', signalTheme: 'Education' },
  { id: 7, briefId: null, title: '"Day in the Life of a PM Using Jams" (IG Reel)', type: 'Social Post', channel: 'Social', status: 'Published', dueDate: '2026-03-11', publishedDate: '2026-03-11', signalTheme: 'Brand' },
  { id: 8, briefId: null, title: 'G2 Review Highlight Carousel (LinkedIn)', type: 'Social Post', channel: 'Social', status: 'Published', dueDate: '2026-03-14', publishedDate: '2026-03-14', signalTheme: 'Social Proof' },
  { id: 9, briefId: null, title: 'Remote Team Collaboration Tips (LinkedIn)', type: 'Social Post', channel: 'Social', status: 'Published', dueDate: '2026-03-17', publishedDate: '2026-03-17', signalTheme: 'Education' },
  { id: 10, briefId: null, title: 'Jams 101 Quick Start Carousel (LinkedIn)', type: 'Social Post', channel: 'Social', status: 'Published', dueDate: '2026-03-19', publishedDate: '2026-03-19', signalTheme: 'Product' },
  { id: 11, briefId: null, title: 'Webinar Recap: Scaling PM Across Teams (LinkedIn)', type: 'Social Post', channel: 'Social', status: 'Published', dueDate: '2026-03-21', publishedDate: '2026-03-21', signalTheme: 'Events' },
  { id: 12, briefId: null, title: 'New Feature Announcement: Custom Fields (LinkedIn)', type: 'Social Post', channel: 'Social', status: 'Published', dueDate: '2026-03-23', publishedDate: '2026-03-23', signalTheme: 'Product' },
  { id: 13, briefId: null, title: 'Enterprise Buyer\'s Guide to PM Tools', type: 'Sales One-Pager', channel: 'Sales', status: 'Published', dueDate: '2026-03-07', publishedDate: '2026-03-07', signalTheme: 'Enterprise' },
  { id: 14, briefId: null, title: 'ROI Calculator One-Pager', type: 'Sales One-Pager', channel: 'Sales', status: 'Published', dueDate: '2026-03-13', publishedDate: '2026-03-13', signalTheme: 'Value' },
  { id: 15, briefId: null, title: 'Jams for Marketing Teams Battlecard', type: 'Sales One-Pager', channel: 'Sales', status: 'Published', dueDate: '2026-03-18', publishedDate: '2026-03-18', signalTheme: 'Vertical' },
  { id: 16, briefId: null, title: 'Competitive Positioning: Jams vs Wrike', type: 'Sales One-Pager', channel: 'Sales', status: 'Published', dueDate: '2026-03-20', publishedDate: '2026-03-20', signalTheme: 'Competition' },
  { id: 17, briefId: 1, title: '7 Integrations Your PM Tool Needs to Keep Your Team in Flow', type: 'Blog Post', channel: 'Blog', status: 'Writing', dueDate: '2026-03-28', signalTheme: 'Integrations' },
  { id: 18, briefId: 2, title: 'Stop Building Reports from Scratch: 10 Dashboard Templates', type: 'Blog Post', channel: 'Blog', status: 'Writing', dueDate: '2026-03-30', signalTheme: 'Reporting' },
  { id: 19, briefId: 3, title: 'Jams vs Monday.com Competitive Battlecard', type: 'Sales One-Pager', channel: 'Sales', status: 'Review', dueDate: '2026-03-27', signalTheme: 'Competition' },
  { id: 20, briefId: 4, title: 'AI in PM — Hype vs Reality (LinkedIn Post)', type: 'Social Post', channel: 'Social', status: 'Briefed', dueDate: '2026-03-31', signalTheme: 'AI Features' },
  { id: 21, briefId: 10, title: 'Enterprise Security Overview PDF', type: 'Sales One-Pager', channel: 'Sales', status: 'Writing', dueDate: '2026-03-29', signalTheme: 'Security' },
  { id: 22, briefId: 11, title: '5 Signs Your PM Tool is Creating More Work (Carousel)', type: 'Social Post', channel: 'Social', status: 'Writing', dueDate: '2026-03-28', signalTheme: 'Integration' },
  { id: 23, briefId: 8, title: 'Free vs Paid PM Tools: The Hidden Costs', type: 'Blog Post', channel: 'Blog', status: 'Briefed', dueDate: '2026-04-02', signalTheme: 'Pricing' },
  { id: 24, briefId: 9, title: '60-Second Automation Explainer (Video)', type: 'Video Script', channel: 'Social', status: 'Briefed', dueDate: '2026-04-04', signalTheme: 'AI Features' },
];

const COMPETITOR_MOVES = [
  { id: 1, competitor: 'Monday.com', date: '2026-03-20', category: 'Product',
    title: 'Monday.com launches enhanced Gantt view with dependencies',
    detail: 'Monday.com released a major update to their Gantt chart view, adding dependency mapping, critical path highlighting, and baseline comparison. This directly addresses our prospects\' feedback about "better visual timelines."',
    impact: 'High',
    responseContent: [
      { type: 'Blog Post', title: 'Visual Project Planning: Our Roadmap and Philosophy', status: 'Suggested' },
      { type: 'Sales One-Pager', title: 'Timeline View Comparison: Jams vs Monday.com', status: 'Suggested' },
      { type: 'Social Post', title: 'Sneak Peek: Jams Gantt View Coming Q2', status: 'Suggested' }
    ] },
  { id: 2, competitor: 'Monday.com', date: '2026-03-18', category: 'Marketing',
    title: 'Monday.com "Work OS" campaign targeting mid-market',
    detail: 'New campaign positioning Monday.com as a "Work OS" rather than just a PM tool. Heavy LinkedIn ad spend targeting our ICP (mid-market ops leaders). Messaging focuses on replacing multiple tools with one platform.',
    impact: 'Medium',
    responseContent: [
      { type: 'Blog Post', title: 'Why Focused PM Tools Beat "Do Everything" Platforms', status: 'Suggested' },
      { type: 'Social Post', title: 'Thought Leadership: The Case for Best-of-Breed PM', status: 'Suggested' }
    ] },
  { id: 3, competitor: 'Monday.com', date: '2026-03-15', category: 'Pricing',
    title: 'Monday.com increases Pro tier pricing by 15%',
    detail: 'Monday.com raised Pro tier pricing from $16/seat to $18.40/seat. Customer complaints visible on Twitter and Reddit. Potential opportunity to capture switching intent.',
    impact: 'Medium',
    responseContent: [
      { type: 'Blog Post', title: 'Transparent Pricing in PM: Our Commitment', status: 'Suggested' },
      { type: 'Email Nurture', title: 'Outreach to Monday.com Users Exploring Alternatives', status: 'Suggested' },
      { type: 'Social Post', title: 'Price Comparison: Jams vs Competitors at Scale', status: 'Suggested' }
    ] },
  { id: 4, competitor: 'Asana', date: '2026-03-18', category: 'Product',
    title: 'Asana Intelligence: AI-powered project summaries and smart priorities',
    detail: 'Asana launched "Asana Intelligence" — AI features including project status summaries, smart task prioritization, and automated standup reports. Significant PR coverage and social buzz.',
    impact: 'High',
    responseContent: [
      { type: 'Blog Post', title: 'AI in PM: Hype vs Reality — Our Thoughtful Approach', status: 'In Production' },
      { type: 'Social Post', title: 'What Matters More: AI Labels or Time Saved?', status: 'Suggested' },
      { type: 'Website Page', title: 'Jams Automation & AI Roadmap', status: 'Suggested' }
    ] },
  { id: 5, competitor: 'Asana', date: '2026-03-12', category: 'Content',
    title: 'Asana publishes "State of Work 2026" report',
    detail: 'Annual research report with data on remote work, productivity, and project management trends. Getting significant media coverage and backlinks. Positions Asana as thought leader.',
    impact: 'Medium',
    responseContent: [
      { type: 'Blog Post', title: 'Our Take on the 2026 State of Work', status: 'Suggested' },
      { type: 'Social Post', title: 'Commentary Thread on State of Work Data', status: 'Suggested' }
    ] },
  { id: 6, competitor: 'Asana', date: '2026-03-08', category: 'Partnership',
    title: 'Asana announces deeper Salesforce integration',
    detail: 'Asana launched a native Salesforce integration with bi-directional sync. Targets revenue teams who manage deals and projects in parallel.',
    impact: 'Low',
    responseContent: [
      { type: 'Blog Post', title: 'Jams + CRM: How Our Customers Connect Sales and Delivery', status: 'Suggested' }
    ] },
  { id: 7, competitor: 'ClickUp', date: '2026-03-15', category: 'Pricing',
    title: 'ClickUp expands free tier: unlimited tasks, 5 spaces, basic automations',
    detail: 'ClickUp significantly expanded their free tier, removing task limits and adding basic automations. Targeting budget-conscious teams and trying to build bottom-up adoption.',
    impact: 'High',
    responseContent: [
      { type: 'Blog Post', title: 'Free vs Paid PM Tools: The Hidden Costs of "Free"', status: 'In Production' },
      { type: 'Sales One-Pager', title: 'Total Cost of Ownership: Jams vs Free Alternatives', status: 'Suggested' },
      { type: 'Social Post', title: '"Free" PM Tools: What You Actually Get', status: 'Suggested' }
    ] },
];

// ─── Chat responses ──────────────────────────────────────────────────────────

const CHAT_RESPONSES = {
  signals: "This week we have 34 signals across all sources. The top theme is **Reporting & Dashboards** with 14 mentions. Call recordings and support tickets are the richest signal sources. I'd recommend prioritizing content around reporting templates and integration workflows — those have the highest frequency and buyer intent.",
  briefs: "You have 12 content briefs generated — 3 Approved and ready for production, 2 In Review, and 7 in Draft. The approved briefs cover integrations (blog post), AI thought leadership (LinkedIn), and onboarding (blog post). I'd suggest moving the security trust page and mobile email nurture to review next.",
  blog: "Blog content is performing well. 6 posts published this month with the onboarding piece getting the most organic traffic. In the pipeline: the integrations post and dashboard templates guide are both in writing. The 'Free vs Paid' competitive piece and AI/automation content should be prioritized for April.",
  social: "Social is your highest-volume channel with 8 posts published this month. LinkedIn is driving the most engagement. Coming up: the AI hype vs reality post (approved) and the PM tool warning signs carousel (in production). Consider the 60-second automation video script for a format change — video content has 3x engagement on LinkedIn right now.",
  'sales content': "4 sales enablement pieces published this month. The enterprise security overview and Monday.com battlecard are in production. I'd suggest fast-tracking the security one-pager — enterprise deals are getting blocked without it. The Monday.com comparison is timely given their Gantt view launch.",
  competitor: "9 competitor mentions this week: Monday.com (5), Asana (3), ClickUp (1). Biggest moves: Monday.com's Gantt view launch, Asana Intelligence AI features, and ClickUp's free tier expansion. Each has content response opportunities mapped. The Asana AI response is most urgent — it's driving prospect questions in active deals.",
  monday: "Monday.com has been the most active competitor this week with 5 signals. Key moves: enhanced Gantt view with dependencies, 'Work OS' campaign targeting our ICP, and a 15% price increase on their Pro tier. The price increase is an opportunity — I'd suggest competitive social content and outreach to Monday.com users exploring alternatives.",
  asana: "Asana signals are centered on their AI launch ('Asana Intelligence'). Prospects are asking 'Does Jams have AI features?' in demos. Our recommended response: a thought leadership blog post on 'AI hype vs reality,' a social post on practical automation, and an AI roadmap page. The blog post is already approved — let's get it into production.",
  clickup: "ClickUp expanded their free tier significantly. We're seeing 'why pay for Jams vs free ClickUp' in inbound leads. The 'Free vs Paid PM Tools' blog post is drafted and addresses this well with a TCO framework. I'd also recommend a sales one-pager on total cost of ownership for competitive deals.",
  seo: "Top SEO opportunities from current signals: 'project management integrations' (2.4K monthly searches), 'project dashboard templates' (1.2K), 'secure project management' (800), 'free project management tools' (8K but high competition). The dashboard templates and integrations posts are best positioned for quick SEO wins.",
  themes: "Trending themes this week:\n1. **Reporting & Dashboards** — 14 signals (support tickets + calls)\n2. **Integrations** — 9 signals (mostly demo calls)\n3. **Security** — 8 signals (enterprise calls)\n4. **Mobile** — 7 signals (support tickets)\n5. **AI Features** — 4 signals (competitor-driven)\n6. **Onboarding** — 4 signals (win/loss positive)\n7. **Competition** — 3 signals (loss analysis)\n8. **Pricing** — 3 signals (ClickUp free tier)",
  calendar: "Content calendar for this week and next:\n- **In Writing:** Integrations blog (due 3/28), Dashboard templates blog (due 3/30), Security overview PDF (due 3/29), PM tool carousel (due 3/28)\n- **In Review:** Monday.com battlecard (due 3/27)\n- **Briefed:** AI LinkedIn post (due 3/31), Free vs Paid blog (due 4/2), Automation video (due 4/4)\n\n18 pieces published this month. On track for 22+ by month end.",
  production: "8 pieces currently in production across stages:\n- **Writing (4):** Integrations blog, Dashboard templates blog, Security PDF, LinkedIn carousel\n- **Review (1):** Monday.com battlecard\n- **Briefed (3):** AI LinkedIn post, Free vs Paid blog, Automation video\n\nThe Monday.com battlecard should be the fastest to publish since it's already in review.",
  integrations: "Integration content is high priority based on 5 demo call signals this week. The '7 Integrations Your PM Tool Needs' blog post is approved and in writing. I'd also recommend: a Slack integration tutorial (video/blog), a 'Connect Your Tools in 2 Minutes' social post, and an integration-focused email to trial users who haven't connected any tools yet.",
  reporting: "Reporting is the #1 signal theme this week with 12 support tickets. The '10 Dashboard Templates' blog post is in production and targets a high-value SEO keyword. Consider also: a video walkthrough of report building, a 'Reporting Best Practices' guide for the help center, and social content showcasing dashboard capabilities.",
  security: "Security content is critical for enterprise pipeline. 8 of 12 enterprise calls flagged it. The Trust & Security page (drafted) and Enterprise Security PDF (in production) are the top priorities. Quick wins: add SOC 2 badge to the website footer, create a 'Security at Jams' one-liner for email signatures, and brief the sales team on security talking points.",
  mobile: "Mobile is trending in support tickets (7 this month). Mobile v2.0 ships in April — perfect timing for a content push. The 3-email nurture sequence is drafted. I'd recommend: a launch blog post, a 'What's New in Mobile' video, social teasers building up to launch, and an in-app announcement for current mobile users.",
  onboarding: "Onboarding is a proven differentiator — 4 recent wins cited it. The onboarding blog post is published and performing well. Next steps: pitch a case study to high-NPS customers, create a 'Setup in 48 Hours' video testimonial, and develop social proof content around our 3-day time-to-value stat. This is a strength we should amplify.",
  pricing: "Pricing pressure is coming from ClickUp's free tier expansion. Our response strategy: reframe the conversation from 'free vs paid' to 'total cost of ownership.' The TCO blog post is drafted. Also recommend: a pricing comparison one-pager for sales, social content on the hidden costs of free tools, and a 'Why Teams Choose Jams' value narrative.",
  default: "I can help you with content strategy for Jams Software. Ask me about:\n\n• **Signals** — what themes are trending from calls, tickets, win/loss\n• **Briefs** — AI-generated content prompts ready for review\n• **Competitors** — Monday.com, Asana, ClickUp activity and responses\n• **Calendar** — what's in production and coming up\n• **Themes** — integrations, reporting, security, mobile, onboarding, pricing\n• **SEO** — keyword opportunities from current signals\n\nWhat would you like to dig into?"
};

// ─── Analytics data ──────────────────────────────────────────────────────────

const signalsBySource = [
  { name: 'Call Recordings', value: 13, color: '#60a5fa' },
  { name: 'Support Tickets', value: 10, color: '#f472b6' },
  { name: 'Win/Loss', value: 6, color: '#4ade80' },
  { name: 'Competitor Intel', value: 5, color: '#c084fc' }
];

const contentByChannel = [
  { name: 'Blog', value: 6, color: '#185FA5' },
  { name: 'Social', value: 8, color: '#534AB7' },
  { name: 'Sales', value: 4, color: '#854F0B' },
  { name: 'Website', value: 0, color: '#0F6E56' },
  { name: 'Email', value: 0, color: '#A32D2D' }
];

const topThemes = [
  { theme: 'Reporting', count: 14 },
  { theme: 'Integrations', count: 9 },
  { theme: 'Security', count: 8 },
  { theme: 'Mobile', count: 7 },
  { theme: 'AI Features', count: 4 },
  { theme: 'Onboarding', count: 4 },
  { theme: 'Competition', count: 3 },
  { theme: 'Pricing', count: 3 }
];

const contentVelocity = [
  { week: 'W1', briefed: 4, writing: 2, review: 1, published: 3 },
  { week: 'W2', briefed: 3, writing: 3, review: 2, published: 5 },
  { week: 'W3', briefed: 5, writing: 4, review: 1, published: 6 },
  { week: 'W4', briefed: 3, writing: 4, review: 1, published: 4 }
];

// ─── Badge helpers ───────────────────────────────────────────────────────────

const sig = (label, type) => {
  const m = { intent: { bg: "#FAEEDA", color: "#854F0B" }, content: { bg: "#E6F1FB", color: "#185FA5" }, growth: { bg: "#E1F5EE", color: "#0F6E56" }, tech: { bg: "#EEEDFE", color: "#534AB7" }, risk: { bg: "#FCEBEB", color: "#A32D2D" }, competitive: { bg: "#FFF0E6", color: "#9C4D1A" } };
  return { label, ...(m[type] || m.intent) };
};

function sourceIcon(type) {
  switch (type) {
    case 'Call Recording': return '\u{1F399}';
    case 'Support Ticket': return '\u{1F3AB}';
    case 'Win/Loss': return '\u{1F4CA}';
    case 'Competitor Intel': return '\u{1F50D}';
    default: return '\u{1F4CC}';
  }
}

function sourceBadge(type) {
  const m = { 'Call Recording': { bg: '#E6F1FB', color: '#185FA5' }, 'Support Ticket': { bg: '#FCEBEB', color: '#A32D2D' }, 'Win/Loss': { bg: '#E1F5EE', color: '#0F6E56' }, 'Competitor Intel': { bg: '#EEEDFE', color: '#534AB7' } };
  const c = m[type] || { bg: '#f5f5f4', color: '#666' };
  return c;
}

function typeBadge(type) {
  const m = { 'Blog Post': { bg: '#E6F1FB', color: '#185FA5' }, 'Social Post': { bg: '#EEEDFE', color: '#534AB7' }, 'Sales One-Pager': { bg: '#FAEEDA', color: '#854F0B' }, 'Website Page': { bg: '#E1F5EE', color: '#0F6E56' }, 'Email Nurture': { bg: '#FCEBEB', color: '#A32D2D' }, 'Case Study Pitch': { bg: '#f5f5f4', color: '#666' }, 'Video Script': { bg: '#FFF0E6', color: '#9C4D1A' } };
  return m[type] || { bg: '#f5f5f4', color: '#666' };
}

function statusBadge(status) {
  const m = { Draft: { bg: '#f5f5f4', color: '#666' }, 'In Review': { bg: '#EEEDFE', color: '#534AB7' }, Approved: { bg: '#E1F5EE', color: '#0F6E56' }, 'In Production': { bg: '#E6F1FB', color: '#185FA5' } };
  return m[status] || { bg: '#f5f5f4', color: '#666' };
}

function impactBadge(impact) {
  const m = { High: { bg: '#FCEBEB', color: '#A32D2D' }, Medium: { bg: '#FAEEDA', color: '#854F0B' }, Low: { bg: '#f5f5f4', color: '#666' } };
  return m[impact] || { bg: '#f5f5f4', color: '#666' };
}

function priorityBorder(strength) {
  if (strength >= 8) return '#E24B4A';
  if (strength >= 5) return '#EF9F27';
  return '#85B7EB';
}

function strengthBar(n) {
  const max = 15;
  const filled = Math.min(n, max);
  return '\u2588'.repeat(filled) + '\u2591'.repeat(max - filled) + ` (${n})`;
}

function simpleMarkdown(text) {
  return text
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\n/g, '<br/>');
}

// ─── Component ───────────────────────────────────────────────────────────────

export default function JamsCockpit() {
  const [activeTab, setActiveTab] = useState('signals');
  const [signalFilter, setSignalFilter] = useState('All');
  const [briefTypeFilter, setBriefTypeFilter] = useState('All');
  const [briefStatusFilter, setBriefStatusFilter] = useState('All');
  const [competitorFilter, setCompetitorFilter] = useState('All');
  const [selectedSignal, setSelectedSignal] = useState(null);
  const [selectedBrief, setSelectedBrief] = useState(null);
  const [selectedCalItem, setSelectedCalItem] = useState(null);
  const [selectedCompetitor, setSelectedCompetitor] = useState(null);
  const [showAnalytics, setShowAnalytics] = useState(false);
  const [doneItems, setDoneItems] = useState(new Set());
  const [skippedItems, setSkippedItems] = useState(new Set());
  const [chatMessages, setChatMessages] = useState([
    { role: 'assistant', text: "Good morning, Megan! I'm your Content Strategist AI. I've analyzed 34 signals this week \u2014 **Reporting & Dashboards** is the top theme with 14 mentions. You have 3 approved briefs ready for production and 2 in review. What would you like to focus on today?" }
  ]);
  const [chatInput, setChatInput] = useState('');
  const chatEndRef = useRef(null);

  useEffect(() => { chatEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [chatMessages]);

  const handleChat = useCallback(() => {
    if (!chatInput.trim()) return;
    const msg = chatInput.toLowerCase().trim();
    setChatMessages(prev => [...prev, { role: 'user', text: chatInput }]);
    setChatInput('');
    setTimeout(() => {
      const key = Object.keys(CHAT_RESPONSES).find(k => msg.includes(k)) || 'default';
      setChatMessages(prev => [...prev, { role: 'assistant', text: CHAT_RESPONSES[key] }]);
    }, 500);
  }, [chatInput]);

  const clearDetail = () => { setSelectedSignal(null); setSelectedBrief(null); setSelectedCalItem(null); setSelectedCompetitor(null); };
  const selectSignal = (s) => { clearDetail(); setSelectedSignal(s); };
  const selectBrief = (b) => { clearDetail(); setSelectedBrief(b); };
  const selectCalItem = (c) => { clearDetail(); setSelectedCalItem(c); };
  const selectCompetitorMove = (c) => { clearDetail(); setSelectedCompetitor(c); };

  const sl = selectedSignal || selectedBrief || selectedCalItem || selectedCompetitor;

  const filteredSignals = signalFilter === 'All' ? SIGNALS : SIGNALS.filter(s => s.source === signalFilter);
  const filteredBriefs = CONTENT_BRIEFS.filter(b => {
    if (briefTypeFilter !== 'All' && b.type !== briefTypeFilter) return false;
    if (briefStatusFilter !== 'All' && b.status !== briefStatusFilter) return false;
    return true;
  });

  const kanbanStatuses = ['Briefed', 'Writing', 'Review', 'Published'];
  const kanbanColors = { Briefed: '#888', Writing: '#185FA5', Review: '#534AB7', Published: '#0F6E56' };

  // ─── Pill button helper ────────────────────────────────────────────────────

  const pill = (label, active, onClick) => (
    <button key={label} onClick={onClick} style={{
      padding: '5px 14px', fontSize: 11, fontWeight: active ? 600 : 400, borderRadius: 6, cursor: 'pointer', border: active ? 'none' : '1px solid #e0e0e0', transition: 'all .15s',
      background: active ? '#1a1a1a' : '#fff', color: active ? '#fff' : '#666'
    }}>{label}</button>
  );

  const badge = (text, colors) => (
    <span style={{ display: 'inline-block', fontSize: 10, fontWeight: 600, padding: '3px 8px', borderRadius: 4, background: colors.bg, color: colors.color }}>{text}</span>
  );

  // ─── Render ────────────────────────────────────────────────────────────────

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', background: '#FAFAF8' }}>

      {/* ── Header ────────────────────────────────────────────────────────── */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 24px', height: 52, background: '#fff', borderBottom: '1px solid #eee', flexShrink: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ width: 30, height: 30, borderRadius: 8, background: 'linear-gradient(135deg,#6366f1,#8b5cf6)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 14, color: '#fff' }}>J</div>
          <div>
            <div style={{ fontSize: 15, fontWeight: 700, color: '#1a1a1a' }}>Jams Content Cockpit</div>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ display: 'flex', gap: 4 }}>
            {pill('Queue', !showAnalytics, () => setShowAnalytics(false))}
            {pill('Analytics', showAnalytics, () => setShowAnalytics(true))}
          </div>
          <div style={{ width: 1, height: 24, background: '#eee' }} />
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{ width: 28, height: 28, borderRadius: '50%', background: 'linear-gradient(135deg,#ec4899,#f43f5e)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, fontWeight: 600, color: '#fff' }}>MR</div>
            <div>
              <div style={{ fontSize: 12, fontWeight: 600, color: '#1a1a1a' }}>Megan Reeves</div>
              <div style={{ fontSize: 10, color: '#888' }}>Content Marketing Manager</div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Metric Strip ──────────────────────────────────────────────────── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 1, padding: '12px 24px', background: '#FAFAF8', flexShrink: 0 }}>
        {[
          { label: 'Signals This Week', value: '34', ctx: 'From calls, tickets, win/loss, competitor' },
          { label: 'Content Briefs', value: '12', ctx: 'AI-drafted prompts ready for review' },
          { label: 'In Production', value: '8', ctx: 'Across blog, social, sales enablement' },
          { label: 'Published This Month', value: '18', ctx: 'Blog (6), Social (8), Sales (4)' },
          { label: 'Top Signal Theme', value: 'Reporting', ctx: 'Mentioned in 14 signals this week' },
          { label: 'Competitor Mentions', value: '9', ctx: 'Monday.com (5), Asana (3), ClickUp (1)' }
        ].map((m, i) => (
          <div key={i} style={{ background: '#fff', border: '1px solid #eee', borderRadius: 8, padding: '10px 14px' }}>
            <div style={{ fontSize: 10, color: '#888', textTransform: 'uppercase', letterSpacing: '.5px', marginBottom: 2 }}>{m.label}</div>
            <div style={{ fontSize: 20, fontWeight: 700, color: '#1a1a1a' }}>{m.value}</div>
            <div style={{ fontSize: 10, color: '#888', marginTop: 2 }}>{m.ctx}</div>
          </div>
        ))}
      </div>

      {/* ── Tab Pills ─────────────────────────────────────────────────────── */}
      <div style={{ display: 'flex', gap: 6, padding: '8px 24px 12px', flexShrink: 0 }}>
        {[['signals', 'Signal Feed'], ['briefs', 'Content Briefs'], ['calendar', 'Content Calendar'], ['competitor', 'Competitor Watch']].map(([key, label]) =>
          pill(label, activeTab === key && !showAnalytics, () => { setActiveTab(key); clearDetail(); setShowAnalytics(false); })
        )}
      </div>

      {/* ── Body: List + Detail ───────────────────────────────────────────── */}
      <div style={{ flex: 1, overflow: 'hidden', padding: '0 24px 16px', display: 'grid', gridTemplateColumns: sl ? '1fr 1.1fr' : '1fr', gap: 16 }}>

        {/* ── Left: List panel ────────────────────────────────────────────── */}
        <div style={{ overflow: 'auto', paddingRight: 4 }}>

          {showAnalytics ? (
            /* ── Analytics View ──────────────────────────────────────────── */
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <div style={{ background: '#fff', border: '1px solid #eee', borderRadius: 10, padding: 16 }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: '#888', marginBottom: 12 }}>Signals by Source</div>
                <ResponsiveContainer width="100%" height={220}>
                  <PieChart>
                    <Pie data={signalsBySource} cx="50%" cy="50%" innerRadius={50} outerRadius={80} dataKey="value" nameKey="name" label={({ name, value }) => `${name}: ${value}`} labelLine={false}>
                      {signalsBySource.map((d, i) => <Cell key={i} fill={d.color} />)}
                    </Pie>
                    <Tooltip contentStyle={{ background: '#fff', border: '1px solid #eee', borderRadius: 8, fontSize: 12, color: '#1a1a1a' }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div style={{ background: '#fff', border: '1px solid #eee', borderRadius: 10, padding: 16 }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: '#888', marginBottom: 12 }}>Content by Channel (Published This Month)</div>
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={contentByChannel}>
                    <XAxis dataKey="name" tick={{ fill: '#666', fontSize: 11 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: '#666', fontSize: 11 }} axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={{ background: '#fff', border: '1px solid #eee', borderRadius: 8, fontSize: 12, color: '#1a1a1a' }} />
                    <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                      {contentByChannel.map((d, i) => <Cell key={i} fill={d.color} />)}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div style={{ background: '#fff', border: '1px solid #eee', borderRadius: 10, padding: 16 }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: '#888', marginBottom: 12 }}>Top Themes Trending</div>
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={topThemes} layout="vertical">
                    <XAxis type="number" tick={{ fill: '#666', fontSize: 11 }} axisLine={false} tickLine={false} />
                    <YAxis type="category" dataKey="theme" tick={{ fill: '#666', fontSize: 11 }} axisLine={false} tickLine={false} width={80} />
                    <Tooltip contentStyle={{ background: '#fff', border: '1px solid #eee', borderRadius: 8, fontSize: 12, color: '#1a1a1a' }} />
                    <Bar dataKey="count" fill="#6366f1" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div style={{ background: '#fff', border: '1px solid #eee', borderRadius: 10, padding: 16 }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: '#888', marginBottom: 12 }}>Content Velocity (Briefs \u2192 Published)</div>
                <ResponsiveContainer width="100%" height={220}>
                  <LineChart data={contentVelocity}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#eee" />
                    <XAxis dataKey="week" tick={{ fill: '#666', fontSize: 11 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: '#666', fontSize: 11 }} axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={{ background: '#fff', border: '1px solid #eee', borderRadius: 8, fontSize: 12, color: '#1a1a1a' }} />
                    <Line type="monotone" dataKey="briefed" stroke="#888" strokeWidth={2} dot={{ r: 4 }} name="Briefed" />
                    <Line type="monotone" dataKey="writing" stroke="#185FA5" strokeWidth={2} dot={{ r: 4 }} name="Writing" />
                    <Line type="monotone" dataKey="review" stroke="#534AB7" strokeWidth={2} dot={{ r: 4 }} name="Review" />
                    <Line type="monotone" dataKey="published" stroke="#0F6E56" strokeWidth={2} dot={{ r: 4 }} name="Published" />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

          ) : activeTab === 'signals' ? (
            /* ── Signal Feed ─────────────────────────────────────────────── */
            <>
              <div style={{ display: 'flex', gap: 6, marginBottom: 12, flexWrap: 'wrap' }}>
                {['All', 'Call Recording', 'Support Ticket', 'Win/Loss', 'Competitor Intel'].map(f =>
                  pill(f, signalFilter === f, () => setSignalFilter(f))
                )}
              </div>
              {filteredSignals.map(s => {
                const sb = sourceBadge(s.source);
                const sel = selectedSignal?.id === s.id;
                return (
                  <div key={s.id} onClick={() => selectSignal(s)} style={{
                    background: sel ? '#f7f6f3' : '#fff', border: sel ? '1px solid #ccc' : '1px solid #eee', borderRadius: 10, padding: 14, marginBottom: 10, cursor: 'pointer', transition: 'all .15s',
                    borderLeft: `3px solid ${priorityBorder(s.strength)}`
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        {badge(`${sourceIcon(s.source)} ${s.source}`, sb)}
                        <span style={{ display: 'inline-block', fontSize: 10, padding: '2px 8px', borderRadius: 4, background: '#f5f5f4', color: '#666' }}>{s.theme}</span>
                      </div>
                      <span style={{ fontSize: 10, color: '#888' }}>{s.date}</span>
                    </div>
                    <div style={{ fontSize: 13, color: '#1a1a1a', margin: '8px 0', lineHeight: 1.6 }}>{s.summary}</div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: 11, color: '#888' }}>Strength: {strengthBar(s.strength)}</span>
                    </div>
                  </div>
                );
              })}
            </>

          ) : activeTab === 'briefs' ? (
            /* ── Content Briefs ──────────────────────────────────────────── */
            <>
              <div style={{ display: 'flex', gap: 6, marginBottom: 8, flexWrap: 'wrap' }}>
                {['All', 'Blog Post', 'Social Post', 'Sales One-Pager', 'Website Page', 'Email Nurture', 'Video Script', 'Case Study Pitch'].map(f =>
                  pill(f, briefTypeFilter === f, () => setBriefTypeFilter(f))
                )}
              </div>
              <div style={{ display: 'flex', gap: 6, marginBottom: 12, flexWrap: 'wrap' }}>
                {['All', 'Draft', 'In Review', 'Approved', 'In Production'].map(f =>
                  pill(f, briefStatusFilter === f, () => setBriefStatusFilter(f))
                )}
              </div>
              {filteredBriefs.map(b => {
                const sel = selectedBrief?.id === b.id;
                const tb = typeBadge(b.type);
                const stb = statusBadge(b.status);
                return (
                  <div key={b.id} onClick={() => selectBrief(b)} style={{
                    background: sel ? '#f7f6f3' : '#fff', border: sel ? '1px solid #ccc' : '1px solid #eee', borderRadius: 10, padding: 14, marginBottom: 10, cursor: 'pointer', transition: 'all .15s'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 6, marginBottom: 6 }}>
                      {badge(b.type, tb)}
                      {badge(b.status, stb)}
                      <span style={{ fontSize: 10, color: '#888', marginLeft: 'auto' }}>{b.channel}</span>
                    </div>
                    <div style={{ fontSize: 14, fontWeight: 600, color: '#1a1a1a', marginBottom: 4 }}>{b.title}</div>
                    <div style={{ fontSize: 12, color: '#666' }}>{b.audience}</div>
                  </div>
                );
              })}
            </>

          ) : activeTab === 'calendar' ? (
            /* ── Content Calendar Kanban ──────────────────────────────────── */
            <div style={{ display: 'flex', gap: 16, overflowX: 'auto', paddingBottom: 16 }}>
              {kanbanStatuses.map(status => {
                const items = CALENDAR_ITEMS.filter(c => c.status === status);
                return (
                  <div key={status} style={{ minWidth: 240, flex: 1 }}>
                    <div style={{ fontSize: 12, fontWeight: 700, color: kanbanColors[status], padding: '8px 12px', background: '#fff', borderRadius: '8px 8px 0 0', border: '1px solid #eee', borderBottom: 'none', display: 'flex', justifyContent: 'space-between' }}>
                      <span>{status}</span>
                      <span style={{ fontSize: 11, fontWeight: 400, color: '#888' }}>{items.length}</span>
                    </div>
                    <div style={{ background: '#FAFAF8', border: '1px solid #eee', borderRadius: '0 0 8px 8px', padding: 8, minHeight: 120 }}>
                      {items.map(c => {
                        const sel = selectedCalItem?.id === c.id;
                        return (
                          <div key={c.id} onClick={() => selectCalItem(c)} style={{
                            background: sel ? '#f7f6f3' : '#fff', border: sel ? '1px solid #ccc' : '1px solid #eee', borderRadius: 8, padding: 10, marginBottom: 8, cursor: 'pointer', fontSize: 12
                          }}>
                            <div style={{ fontWeight: 600, color: '#1a1a1a', marginBottom: 4 }}>{c.title}</div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                              {badge(c.type, typeBadge(c.type))}
                              <span style={{ fontSize: 10, color: '#888' }}>{c.dueDate}</span>
                            </div>
                            <div style={{ fontSize: 10, color: '#888', marginTop: 4 }}>Signal: {c.signalTheme}</div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>

          ) : activeTab === 'competitor' ? (
            /* ── Competitor Watch ─────────────────────────────────────────── */
            <>
              <div style={{ display: 'flex', gap: 6, marginBottom: 12, flexWrap: 'wrap' }}>
                {['All', 'Monday.com', 'Asana', 'ClickUp'].map(f =>
                  pill(f, competitorFilter === f, () => setCompetitorFilter(f))
                )}
              </div>
              {(competitorFilter === 'All' ? COMPETITOR_MOVES : COMPETITOR_MOVES.filter(c => c.competitor === competitorFilter)).map(c => {
                const sel = selectedCompetitor?.id === c.id;
                const ib = impactBadge(c.impact);
                const compColors = { 'Monday.com': { bg: '#E6F1FB', color: '#185FA5' }, 'Asana': { bg: '#FCEBEB', color: '#A32D2D' }, 'ClickUp': { bg: '#EEEDFE', color: '#534AB7' } };
                const cc = compColors[c.competitor] || { bg: '#f5f5f4', color: '#666' };
                return (
                  <div key={c.id} onClick={() => selectCompetitorMove(c)} style={{
                    background: sel ? '#f7f6f3' : '#fff', border: sel ? '1px solid #ccc' : '1px solid #eee', borderRadius: 10, padding: 14, marginBottom: 10, cursor: 'pointer', transition: 'all .15s',
                    borderLeft: `3px solid ${c.impact === 'High' ? '#E24B4A' : c.impact === 'Medium' ? '#EF9F27' : '#85B7EB'}`
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        {badge(c.competitor, cc)}
                        {badge(`${c.impact} Impact`, ib)}
                        <span style={{ display: 'inline-block', fontSize: 10, padding: '2px 8px', borderRadius: 4, background: '#f5f5f4', color: '#666' }}>{c.category}</span>
                      </div>
                      <span style={{ fontSize: 10, color: '#888' }}>{c.date}</span>
                    </div>
                    <div style={{ fontSize: 14, fontWeight: 600, color: '#1a1a1a', marginBottom: 4 }}>{c.title}</div>
                    <div style={{ fontSize: 12, color: '#666', marginBottom: 8 }}>{c.detail.slice(0, 150)}...</div>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      {c.responseContent.map((r, i) => (
                        <span key={i} style={{ fontSize: 10, padding: '3px 8px', borderRadius: 4, background: r.status === 'In Production' ? '#E6F1FB' : '#f5f5f4', color: r.status === 'In Production' ? '#185FA5' : '#666', border: '1px solid #eee' }}>
                          {r.type}: {r.title.slice(0, 40)}{r.title.length > 40 ? '...' : ''}
                        </span>
                      ))}
                    </div>
                  </div>
                );
              })}
            </>
          ) : null}
        </div>

        {/* ── Right: Detail panel + Chat ──────────────────────────────────── */}
        {sl && (
          <div style={{ background: '#fff', border: '1px solid #eee', borderRadius: 10, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
            {/* Detail header */}
            <div style={{ padding: '12px 20px', borderBottom: '1px solid #eee', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexShrink: 0 }}>
              <span style={{ fontSize: 14, fontWeight: 700, color: '#1a1a1a' }}>
                {selectedSignal ? 'Signal Detail' : selectedBrief ? 'Content Brief' : selectedCalItem ? 'Calendar Item' : 'Competitor Move'}
              </span>
              <button onClick={clearDetail} style={{ background: 'none', border: 'none', color: '#888', cursor: 'pointer', fontSize: 18, lineHeight: 1 }}>\u00d7</button>
            </div>

            {/* Detail body */}
            <div style={{ flex: 1, overflow: 'auto', padding: 20 }}>
              {selectedSignal && <SignalDetail signal={selectedSignal} doneItems={doneItems} skippedItems={skippedItems} onDone={(id) => setDoneItems(prev => new Set(prev).add(id))} onSkip={(id) => setSkippedItems(prev => new Set(prev).add(id))} onBriefClick={(b) => { clearDetail(); setSelectedBrief(b); setActiveTab('briefs'); }} />}
              {selectedBrief && <BriefDetail brief={selectedBrief} doneItems={doneItems} skippedItems={skippedItems} onDone={(id) => setDoneItems(prev => new Set(prev).add(id))} onSkip={(id) => setSkippedItems(prev => new Set(prev).add(id))} />}
              {selectedCalItem && <CalendarDetail item={selectedCalItem} />}
              {selectedCompetitor && <CompetitorDetail move={selectedCompetitor} />}
            </div>

            {/* Chat embedded at bottom */}
            <div style={{ borderTop: '1px solid #eee', flexShrink: 0 }}>
              <div style={{ padding: '8px 16px', fontSize: 11, fontWeight: 700, color: '#6366f1', borderBottom: '1px solid #f5f5f4' }}>Content Strategist AI</div>
              <div style={{ maxHeight: 160, overflow: 'auto', padding: '8px 16px' }}>
                {chatMessages.map((m, i) => (
                  <div key={i} style={{
                    maxWidth: '88%', padding: '8px 12px', borderRadius: 10, fontSize: 12, lineHeight: 1.6, marginBottom: 6,
                    marginLeft: m.role === 'user' ? 'auto' : 0,
                    background: m.role === 'user' ? '#f0f0ee' : '#FAFAF8',
                    color: '#1a1a1a', border: '1px solid #eee'
                  }}>
                    <div dangerouslySetInnerHTML={{ __html: simpleMarkdown(m.text) }} />
                  </div>
                ))}
                <div ref={chatEndRef} />
              </div>
              <div style={{ display: 'flex', gap: 8, padding: '8px 16px 12px' }}>
                <input
                  style={{ flex: 1, padding: '7px 12px', borderRadius: 6, border: '1px solid #e0e0e0', background: '#fff', color: '#1a1a1a', fontSize: 12, outline: 'none' }}
                  placeholder="Ask about signals, briefs, competitors..."
                  value={chatInput}
                  onChange={e => setChatInput(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleChat()}
                />
                <button onClick={handleChat} style={{ padding: '7px 16px', borderRadius: 6, border: 'none', background: '#1a1a1a', color: '#fff', fontSize: 12, fontWeight: 600, cursor: 'pointer' }}>Send</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Sub-components ──────────────────────────────────────────────────────────

function SignalDetail({ signal, doneItems, skippedItems, onDone, onSkip, onBriefClick }) {
  const relatedBriefs = CONTENT_BRIEFS.filter(b => b.signalId === signal.id);
  const sb = sourceBadge(signal.source);

  const sectionHead = (text) => (
    <div style={{ fontSize: 11, fontWeight: 700, color: '#888', textTransform: 'uppercase', letterSpacing: '.5px', marginTop: 20, marginBottom: 8 }}>{text}</div>
  );

  return (
    <>
      <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 12, flexWrap: 'wrap' }}>
        <span style={{ display: 'inline-block', fontSize: 10, fontWeight: 600, padding: '3px 8px', borderRadius: 4, background: sb.bg, color: sb.color }}>{sourceIcon(signal.source)} {signal.source}</span>
        <span style={{ display: 'inline-block', fontSize: 10, padding: '2px 8px', borderRadius: 4, background: '#f5f5f4', color: '#666' }}>{signal.theme}</span>
        <span style={{ fontSize: 10, color: '#888' }}>{signal.date}</span>
      </div>
      <div style={{ fontSize: 15, fontWeight: 600, color: '#1a1a1a', marginBottom: 12, lineHeight: 1.5 }}>{signal.summary}</div>

      {sectionHead('Full Context')}
      <div style={{ fontSize: 13, color: '#444', lineHeight: 1.7, whiteSpace: 'pre-wrap' }}>{signal.detail}</div>

      {sectionHead('Signal Strength')}
      <div style={{ fontSize: 13, color: '#1a1a1a', marginBottom: 4 }}>{strengthBar(signal.strength)} occurrences</div>

      {sectionHead('Suggested Content Types')}
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
        {signal.suggestedContent.map((t, i) => {
          const tb = typeBadge(t);
          return <span key={i} style={{ display: 'inline-block', fontSize: 10, fontWeight: 600, padding: '3px 8px', borderRadius: 4, background: tb.bg, color: tb.color }}>{t}</span>;
        })}
      </div>

      {relatedBriefs.length > 0 && (
        <>
          {sectionHead('Generated Content Briefs')}
          {relatedBriefs.map(b => {
            const tb = typeBadge(b.type);
            const stb = statusBadge(b.status);
            const isDone = doneItems.has(`brief-${b.id}`);
            const isSkipped = skippedItems.has(`brief-${b.id}`);
            return (
              <div key={b.id} style={{ background: '#FAFAF8', border: '1px solid #eee', borderRadius: 8, padding: 12, marginBottom: 10 }}>
                <div style={{ display: 'flex', gap: 6, alignItems: 'center', marginBottom: 6, flexWrap: 'wrap' }}>
                  <span style={{ display: 'inline-block', fontSize: 10, fontWeight: 600, padding: '3px 8px', borderRadius: 4, background: tb.bg, color: tb.color }}>{b.type}</span>
                  <span style={{ display: 'inline-block', fontSize: 10, fontWeight: 600, padding: '3px 8px', borderRadius: 4, background: stb.bg, color: stb.color }}>{b.status}</span>
                </div>
                <div style={{ fontSize: 13, fontWeight: 600, color: '#1a1a1a', marginBottom: 4 }}>{b.title}</div>
                <div style={{ fontSize: 12, color: '#666', marginBottom: 4 }}>{b.audience}</div>
                <div style={{ fontSize: 11, color: '#888', marginBottom: 4 }}>Key: {b.keyPoints.join(' \u00b7 ')}</div>
                {b.seoKeywords.length > 0 && (
                  <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', marginBottom: 6 }}>
                    {b.seoKeywords.map((k, i) => <span key={i} style={{ fontSize: 9, padding: '2px 6px', borderRadius: 3, background: '#E6F1FB', color: '#185FA5' }}>{k}</span>)}
                  </div>
                )}
                <div style={{ fontSize: 12, color: '#444', lineHeight: 1.6, padding: 10, background: '#fff', borderRadius: 6, border: '1px solid #eee', marginBottom: 8, whiteSpace: 'pre-wrap' }}>{b.brief}</div>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  <button onClick={(e) => { e.stopPropagation(); navigator.clipboard?.writeText(b.brief); }} style={{ padding: '5px 12px', fontSize: 11, fontWeight: 600, background: '#1a1a1a', color: '#fff', border: 'none', borderRadius: 5, cursor: 'pointer' }}>Copy Brief</button>
                  <button onClick={(e) => { e.stopPropagation(); }} style={{ padding: '5px 12px', fontSize: 11, fontWeight: 600, background: '#fff', color: '#1a1a1a', border: '1px solid #e0e0e0', borderRadius: 5, cursor: 'pointer' }}>Send to Calendar</button>
                  {isDone ? (
                    <span style={{ padding: '5px 12px', fontSize: 11, fontWeight: 600, color: '#0F6E56' }}>Done</span>
                  ) : isSkipped ? (
                    <span style={{ padding: '5px 12px', fontSize: 11, fontWeight: 600, color: '#888' }}>Skipped</span>
                  ) : (
                    <>
                      <button onClick={(e) => { e.stopPropagation(); onDone(`brief-${b.id}`); }} style={{ padding: '5px 12px', fontSize: 11, fontWeight: 600, background: '#E1F5EE', color: '#0F6E56', border: 'none', borderRadius: 5, cursor: 'pointer' }}>Done</button>
                      <button onClick={(e) => { e.stopPropagation(); onSkip(`brief-${b.id}`); }} style={{ padding: '5px 12px', fontSize: 11, fontWeight: 600, background: '#f5f5f4', color: '#888', border: 'none', borderRadius: 5, cursor: 'pointer' }}>Skip</button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </>
      )}

      {signal.relatedSignals.length > 0 && (
        <>
          {sectionHead('Related Signals')}
          {signal.relatedSignals.map(id => {
            const rs = SIGNALS.find(s => s.id === id);
            if (!rs) return null;
            const rsb = sourceBadge(rs.source);
            return (
              <div key={id} style={{ fontSize: 12, color: '#666', padding: 10, background: '#FAFAF8', borderRadius: 6, marginBottom: 6, border: '1px solid #eee' }}>
                <span style={{ display: 'inline-block', fontSize: 10, fontWeight: 600, padding: '2px 6px', borderRadius: 4, background: rsb.bg, color: rsb.color, marginRight: 6 }}>{rs.source}</span>
                {rs.summary.slice(0, 100)}...
              </div>
            );
          })}
        </>
      )}
    </>
  );
}

function BriefDetail({ brief, doneItems, skippedItems, onDone, onSkip }) {
  const signal = SIGNALS.find(s => s.id === brief.signalId);
  const tb = typeBadge(brief.type);
  const stb = statusBadge(brief.status);
  const isDone = doneItems.has(`brief-${brief.id}`);
  const isSkipped = skippedItems.has(`brief-${brief.id}`);

  const sectionHead = (text) => (
    <div style={{ fontSize: 11, fontWeight: 700, color: '#888', textTransform: 'uppercase', letterSpacing: '.5px', marginTop: 20, marginBottom: 8 }}>{text}</div>
  );

  return (
    <>
      <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 12, flexWrap: 'wrap' }}>
        <span style={{ display: 'inline-block', fontSize: 10, fontWeight: 600, padding: '3px 8px', borderRadius: 4, background: tb.bg, color: tb.color }}>{brief.type}</span>
        <span style={{ display: 'inline-block', fontSize: 10, fontWeight: 600, padding: '3px 8px', borderRadius: 4, background: stb.bg, color: stb.color }}>{brief.status}</span>
        <span style={{ display: 'inline-block', fontSize: 10, padding: '2px 8px', borderRadius: 4, background: '#f5f5f4', color: '#666' }}>{brief.channel}</span>
      </div>
      <div style={{ fontSize: 16, fontWeight: 700, color: '#1a1a1a', marginBottom: 12, lineHeight: 1.4 }}>{brief.title}</div>

      {sectionHead('Target Audience')}
      <div style={{ fontSize: 13, color: '#444', lineHeight: 1.7 }}>{brief.audience}</div>

      {sectionHead('Key Points')}
      <ul style={{ paddingLeft: 16, margin: 0 }}>
        {brief.keyPoints.map((p, i) => <li key={i} style={{ fontSize: 13, color: '#444', marginBottom: 4 }}>{p}</li>)}
      </ul>

      {brief.seoKeywords.length > 0 && (
        <>
          {sectionHead('SEO Keywords')}
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {brief.seoKeywords.map((k, i) => <span key={i} style={{ display: 'inline-block', fontSize: 10, padding: '2px 8px', borderRadius: 4, background: '#E6F1FB', color: '#185FA5' }}>{k}</span>)}
          </div>
        </>
      )}

      {sectionHead('CTA')}
      <div style={{ fontSize: 13, color: '#444', lineHeight: 1.7 }}>{brief.cta}</div>

      {sectionHead('Content Brief / Prompt')}
      <div style={{ fontSize: 13, color: '#1a1a1a', lineHeight: 1.7, padding: 12, background: '#FAFAF8', borderRadius: 8, border: '1px solid #eee', whiteSpace: 'pre-wrap' }}>{brief.brief}</div>

      {/* Action buttons */}
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 16 }}>
        <button onClick={() => navigator.clipboard?.writeText(brief.brief)} style={{ padding: '6px 14px', fontSize: 11, fontWeight: 600, background: '#1a1a1a', color: '#fff', border: 'none', borderRadius: 5, cursor: 'pointer' }}>Copy Brief</button>
        <button style={{ padding: '6px 14px', fontSize: 11, fontWeight: 600, background: '#fff', color: '#1a1a1a', border: '1px solid #e0e0e0', borderRadius: 5, cursor: 'pointer' }}>Send to Calendar</button>
        {isDone ? (
          <span style={{ padding: '6px 14px', fontSize: 11, fontWeight: 600, color: '#0F6E56' }}>Done</span>
        ) : isSkipped ? (
          <span style={{ padding: '6px 14px', fontSize: 11, fontWeight: 600, color: '#888' }}>Skipped</span>
        ) : (
          <>
            <button onClick={() => onDone(`brief-${brief.id}`)} style={{ padding: '6px 14px', fontSize: 11, fontWeight: 600, background: '#E1F5EE', color: '#0F6E56', border: 'none', borderRadius: 5, cursor: 'pointer' }}>Done</button>
            <button onClick={() => onSkip(`brief-${brief.id}`)} style={{ padding: '6px 14px', fontSize: 11, fontWeight: 600, background: '#f5f5f4', color: '#888', border: 'none', borderRadius: 5, cursor: 'pointer' }}>Skip</button>
          </>
        )}
      </div>

      {signal && (
        <>
          {sectionHead('Source Signal')}
          <div style={{ fontSize: 12, color: '#666', padding: 10, background: '#FAFAF8', borderRadius: 6, border: '1px solid #eee' }}>
            <span style={{ display: 'inline-block', fontSize: 10, fontWeight: 600, padding: '2px 6px', borderRadius: 4, background: sourceBadge(signal.source).bg, color: sourceBadge(signal.source).color, marginRight: 6 }}>{signal.source}</span>
            <div style={{ marginTop: 6 }}>{signal.summary}</div>
          </div>
        </>
      )}
    </>
  );
}

function CalendarDetail({ item }) {
  const brief = CONTENT_BRIEFS.find(b => b.id === item.briefId);
  const tb = typeBadge(item.type);
  const calStatusMap = { Published: 'Approved', Writing: 'In Production', Review: 'In Review', Briefed: 'Draft' };
  const stb = statusBadge(calStatusMap[item.status] || 'Draft');

  const sectionHead = (text) => (
    <div style={{ fontSize: 11, fontWeight: 700, color: '#888', textTransform: 'uppercase', letterSpacing: '.5px', marginTop: 20, marginBottom: 8 }}>{text}</div>
  );

  return (
    <>
      <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 12, flexWrap: 'wrap' }}>
        <span style={{ display: 'inline-block', fontSize: 10, fontWeight: 600, padding: '3px 8px', borderRadius: 4, background: tb.bg, color: tb.color }}>{item.type}</span>
        <span style={{ display: 'inline-block', fontSize: 10, fontWeight: 600, padding: '3px 8px', borderRadius: 4, background: stb.bg, color: stb.color }}>{item.status}</span>
        <span style={{ display: 'inline-block', fontSize: 10, padding: '2px 8px', borderRadius: 4, background: '#f5f5f4', color: '#666' }}>{item.channel}</span>
      </div>
      <div style={{ fontSize: 16, fontWeight: 700, color: '#1a1a1a', marginBottom: 12, lineHeight: 1.4 }}>{item.title}</div>

      {sectionHead('Schedule')}
      <div style={{ fontSize: 13, color: '#444', lineHeight: 1.7, whiteSpace: 'pre-wrap' }}>
        Due: {item.dueDate}
        {item.publishedDate && `\nPublished: ${item.publishedDate}`}
      </div>

      {sectionHead('Signal Theme')}
      <div style={{ fontSize: 13, color: '#444' }}>{item.signalTheme}</div>

      {brief && (
        <>
          {sectionHead('Linked Brief')}
          <div style={{ padding: 12, background: '#FAFAF8', borderRadius: 8, border: '1px solid #eee' }}>
            <div style={{ display: 'flex', gap: 6, marginBottom: 6 }}>
              <span style={{ display: 'inline-block', fontSize: 10, fontWeight: 600, padding: '3px 8px', borderRadius: 4, background: typeBadge(brief.type).bg, color: typeBadge(brief.type).color }}>{brief.type}</span>
              <span style={{ display: 'inline-block', fontSize: 10, fontWeight: 600, padding: '3px 8px', borderRadius: 4, background: statusBadge(brief.status).bg, color: statusBadge(brief.status).color }}>{brief.status}</span>
            </div>
            <div style={{ fontSize: 13, fontWeight: 600, color: '#1a1a1a', marginTop: 4 }}>{brief.title}</div>
            <div style={{ fontSize: 12, color: '#666', marginTop: 4 }}>{brief.audience}</div>
          </div>
        </>
      )}
    </>
  );
}

function CompetitorDetail({ move }) {
  const compColors = { 'Monday.com': { bg: '#E6F1FB', color: '#185FA5' }, 'Asana': { bg: '#FCEBEB', color: '#A32D2D' }, 'ClickUp': { bg: '#EEEDFE', color: '#534AB7' } };
  const cc = compColors[move.competitor] || { bg: '#f5f5f4', color: '#666' };
  const ib = impactBadge(move.impact);

  const sectionHead = (text) => (
    <div style={{ fontSize: 11, fontWeight: 700, color: '#888', textTransform: 'uppercase', letterSpacing: '.5px', marginTop: 20, marginBottom: 8 }}>{text}</div>
  );

  return (
    <>
      <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 12, flexWrap: 'wrap' }}>
        <span style={{ display: 'inline-block', fontSize: 10, fontWeight: 700, padding: '3px 8px', borderRadius: 4, background: cc.bg, color: cc.color }}>{move.competitor}</span>
        <span style={{ display: 'inline-block', fontSize: 10, fontWeight: 600, padding: '3px 8px', borderRadius: 4, background: ib.bg, color: ib.color }}>{move.impact} Impact</span>
        <span style={{ display: 'inline-block', fontSize: 10, padding: '2px 8px', borderRadius: 4, background: '#f5f5f4', color: '#666' }}>{move.category}</span>
        <span style={{ fontSize: 10, color: '#888' }}>{move.date}</span>
      </div>
      <div style={{ fontSize: 16, fontWeight: 700, color: '#1a1a1a', marginBottom: 12, lineHeight: 1.4 }}>{move.title}</div>

      {sectionHead('Details')}
      <div style={{ fontSize: 13, color: '#444', lineHeight: 1.7, whiteSpace: 'pre-wrap' }}>{move.detail}</div>

      {sectionHead('Suggested Content Responses')}
      {move.responseContent.map((r, i) => {
        const rtb = typeBadge(r.type);
        return (
          <div key={i} style={{ padding: 12, background: '#FAFAF8', borderRadius: 8, border: '1px solid #eee', marginBottom: 8 }}>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 6 }}>
              <span style={{ display: 'inline-block', fontSize: 10, fontWeight: 600, padding: '3px 8px', borderRadius: 4, background: rtb.bg, color: rtb.color }}>{r.type}</span>
              <span style={{ fontSize: 10, fontWeight: 600, color: r.status === 'In Production' ? '#185FA5' : r.status === 'Suggested' ? '#854F0B' : '#666' }}>{r.status}</span>
            </div>
            <div style={{ fontSize: 13, fontWeight: 600, color: '#1a1a1a' }}>{r.title}</div>
          </div>
        );
      })}
    </>
  );
}
