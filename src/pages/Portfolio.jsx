import { useSearchParams, Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import PortfolioGrid from '../components/PortfolioGrid';
import { PORTFOLIO_CATEGORIES } from '../data/portfolioData';

const Portfolio = () => {
    const [searchParams] = useSearchParams();
    const rawCategory = searchParams.get('category') || 'All Work';
    const initialFilter = PORTFOLIO_CATEGORIES.includes(rawCategory) ? rawCategory : 'All Work';

    return (
        <div className="pt-28 min-h-screen bg-[#050505]">
            <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 pt-8 pb-2">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#087BFF] mb-3">
                    Studio Archive
                </p>
                <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-white tracking-tight uppercase mb-4">
                    THUMBNAIL PORTFOLIO
                </h1>
                <p className="text-base sm:text-lg text-[#8FA3BF] max-w-2xl leading-relaxed">
                    Concept studies engineered for Finance &amp; Trading, Business &amp; Entrepreneurship, and Technology &amp; AI YouTube creators.
                </p>
            </div>

            <PortfolioGrid key={initialFilter} initialFilter={initialFilter} />

            <section className="py-16 px-5 sm:px-8 lg:px-12">
                <div className="max-w-4xl mx-auto rounded-2xl bg-[#071426] border border-white/10 p-8 sm:p-12 text-center">
                    <h2 className="text-2xl sm:text-3xl font-extrabold text-white uppercase mb-3">
                        Ready for Custom Thumbnails?
                    </h2>
                    <p className="text-[#8FA3BF] mb-7 max-w-xl mx-auto">
                        Share your channel, niche, and upcoming upload schedule to get started.
                    </p>
                    <Link
                        to="/#contact"
                        className="inline-flex items-center gap-2 bg-[#087BFF] hover:bg-[#0062D1] text-white px-7 py-3.5 rounded-xl font-semibold transition-colors"
                    >
                        Start a Project
                        <ArrowRight size={18} />
                    </Link>
                </div>
            </section>
        </div>
    );
};

export default Portfolio;
