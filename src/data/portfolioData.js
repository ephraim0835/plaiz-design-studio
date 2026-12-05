// Portfolio Categories & Concept Portfolio Data for PLAIZ DESIGN STUDIO
// ---------------------------------------------------------------------------
// Replace any image in `/public/portfolio/` with your own 1280x720 (16:9)
// asset or manage projects directly through `/admin` (Supabase).

export const STUDIO_CATEGORIES = [
    'Finance & Trading',
    'Business & Entrepreneurship',
    'Technology & AI',
    'Gaming',
    'Education & Self-Improvement',
    'Podcasts & Commentary',
    'Lifestyle & Travel',
    'Fitness & Health',
    'Entertainment',
];

export const PORTFOLIO_CATEGORIES = ['All Work', ...STUDIO_CATEGORIES];

export const CATEGORY_DESCRIPTIONS = {
    Entertainment:
        'YouTube thumbnails for celebrity news, pop culture, movies, TV commentary, reactions, internet trends, comedy and entertainment creators.',
};

export const CONCEPT_PORTFOLIO = [
    // ─── FINANCE & TRADING ────────────────────────────────────────────────
    {
        id: 'concept-finance-1',
        title: 'Why Most Traders Lose Money',
        hookText: 'WHY YOU LOSE',
        category: 'Finance & Trading',
        creativeDirection: 'Editorial Documentary',
        description:
            'Side-lit psychological framing paired with a downward market chart and high-contrast condensed typography over deep negative space.',
        image: '/portfolio/finance-why-you-lose.jpg',
        isConcept: true,
        featuredInHero: true,
    },
    {
        id: 'concept-finance-2',
        title: 'I Turned $100 Into $10,000',
        hookText: '$100 → $10K',
        category: 'Finance & Trading',
        creativeDirection: 'Emerald Equity Progression',
        description:
            'Upward emerald equity curve sweeping across a dark grid, anchoring the eye from $100 to $10K with crisp contrast.',
        image: '/portfolio/finance-100-to-10k.jpg',
        isConcept: true,
        featuredInHero: false,
    },
    {
        id: 'concept-finance-3',
        title: 'The Truth About Prop Firms',
        hookText: 'THE TRUTH',
        category: 'Finance & Trading',
        creativeDirection: 'Investigative Paper Dossier',
        description:
            'Warm editorial contract dossier with a highlighted clause and crimson stamp paired with stark headline contrast.',
        image: '/portfolio/finance-prop-firms.jpg',
        isConcept: true,
        featuredInHero: false,
    },
    {
        id: 'concept-finance-4',
        title: 'My Biggest Trading Mistake',
        hookText: 'BIGGEST MISTAKE',
        category: 'Finance & Trading',
        creativeDirection: 'Crimson Drawdown Study',
        description:
            'High-contrast crimson equity plunge and unhedged position ticket balanced against heavy right-aligned typography.',
        image: '/portfolio/finance-biggest-mistake.jpg',
        isConcept: true,
        featuredInHero: false,
    },

    // ─── BUSINESS & ENTREPRENEURSHIP ──────────────────────────────────────
    {
        id: 'concept-business-1',
        title: 'How I Built a $1M Business',
        hookText: 'FROM ZERO',
        category: 'Business & Entrepreneurship',
        creativeDirection: 'Architectural Case Study',
        description:
            'Executive portrait framed against twilight architecture with a clean stepped growth line and structured pill badge.',
        image: '/portfolio/business-from-zero.jpg',
        isConcept: true,
        featuredInHero: true,
    },
    {
        id: 'concept-business-2',
        title: 'The Business Nobody Talks About',
        hookText: 'HIDDEN BUSINESS',
        category: 'Business & Entrepreneurship',
        creativeDirection: 'Industrial Amber Schematic',
        description:
            'Isometric B2B supply-network schematic in warm amber and slate balanced with bold left-aligned editorial typography.',
        image: '/portfolio/business-hidden-business.jpg',
        isConcept: true,
        featuredInHero: false,
    },
    {
        id: 'concept-business-3',
        title: 'Why Most Startups Fail',
        hookText: 'WHY THEY FAIL',
        category: 'Business & Entrepreneurship',
        creativeDirection: 'Swiss Paper Editorial',
        description:
            'Cream-paper editorial composition featuring a tipping vermilion bar structure and disciplined negative space.',
        image: '/portfolio/business-why-they-fail.jpg',
        isConcept: true,
        featuredInHero: false,
    },
    {
        id: 'concept-business-4',
        title: 'I Quit My 9–5',
        hookText: 'I QUIT',
        category: 'Business & Entrepreneurship',
        creativeDirection: 'Split Daylight Narrative',
        description:
            'Struck-through dark corporate calendar blocks separated by a warm orange divider from daylight white space.',
        image: '/portfolio/business-i-quit.jpg',
        isConcept: true,
        featuredInHero: false,
    },

    // ─── TECHNOLOGY & AI ──────────────────────────────────────────────────
    {
        id: 'concept-tech-1',
        title: 'AI Is Changing Everything',
        hookText: 'AI CHANGED IT',
        category: 'Technology & AI',
        creativeDirection: 'Studio Hardware & Creator',
        description:
            'Studio-lit creator portrait paired with a clean matte monitor waveform and disciplined upper-right typography.',
        image: '/portfolio/tech-ai-changed-it.jpg',
        isConcept: true,
        featuredInHero: true,
    },
    {
        id: 'concept-tech-2',
        title: 'I Tested 10 AI Tools',
        hookText: '10 AI TOOLS',
        category: 'Technology & AI',
        creativeDirection: 'Light Porcelain Bento',
        description:
            'Bright silver-slate comparison matrix highlighting only two selected keepers in dark ink alongside bold typography.',
        image: '/portfolio/tech-10-ai-tools.jpg',
        isConcept: true,
        featuredInHero: false,
    },
    {
        id: 'concept-tech-3',
        title: 'The Laptop That Replaced My PC',
        hookText: 'GAME CHANGER',
        category: 'Technology & AI',
        creativeDirection: 'Titanium & Copper Hardware',
        description:
            'Graphite hardware comparison transitioning from a crossed-out desktop tower into a warm copper-accented ultrabook.',
        image: '/portfolio/tech-game-changer.jpg',
        isConcept: true,
        featuredInHero: false,
    },
    {
        id: 'concept-tech-4',
        title: 'I Built an App in 24 Hours',
        hookText: '24 HOURS',
        category: 'Technology & AI',
        creativeDirection: 'Carbon & Lime Sprint',
        description:
            'Live 24:00:00 sprint clock and floating mobile build screen in carbon black and high-visibility lime.',
        image: '/portfolio/tech-24-hours.jpg',
        isConcept: true,
        featuredInHero: false,
    },
];
