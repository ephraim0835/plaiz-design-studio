import { ArrowUpRight } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { STUDIO_INFO } from '../data/studioData';

const ContactSection = () => {
    const location = useLocation();
    const isHome = location.pathname === '/';

    const mailtoHref = `mailto:${STUDIO_INFO.contact.email}?subject=${encodeURIComponent(
        'YouTube Thumbnail Design Enquiry — Plaiz Design Studio'
    )}`;

    const handlePortfolioClick = (e) => {
        if (isHome) {
            e.preventDefault();
            document.getElementById('portfolio')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    };

    return (
        <section className="py-24 lg:py-36 bg-[#071426] border-t border-white/[0.08]" id="contact">
            <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12">
                <div className="max-w-3xl">
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#087BFF] mb-4">
                        Start a Conversation
                    </p>

                    <h2 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold text-white tracking-tight uppercase leading-[1.04] mb-6">
                        LET’S MAKE YOUR NEXT VIDEO STAND OUT.
                    </h2>

                    <p className="text-base sm:text-xl text-[#8FA3BF] leading-relaxed max-w-xl mb-10">
                        Have a video coming up? Let’s create a thumbnail that gives it the attention it deserves.
                    </p>

                    <div className="flex flex-col sm:flex-row sm:items-center gap-5">
                        <a
                            href={mailtoHref}
                            className="min-h-[52px] inline-flex items-center justify-center gap-2 bg-[#087BFF] hover:bg-[#0062D1] text-white px-8 py-4 rounded-md font-bold text-sm sm:text-base tracking-wide uppercase transition-colors"
                        >
                            EMAIL THE STUDIO
                            <ArrowUpRight size={18} />
                        </a>

                        <Link
                            to="/portfolio"
                            onClick={handlePortfolioClick}
                            className="min-h-[44px] inline-flex items-center justify-center gap-1.5 text-sm sm:text-base font-semibold text-[#C8D5E6] hover:text-white transition-colors px-2 py-2"
                        >
                            Explore Our Work
                            <ArrowUpRight size={16} className="text-[#087BFF]" />
                        </Link>
                    </div>

                    <div className="mt-10 pt-6 border-t border-white/[0.08] flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[#8FA3BF]">
                        <a href={mailtoHref} className="hover:text-white transition-colors">
                            {STUDIO_INFO.contact.email}
                        </a>
                        <span aria-hidden="true">·</span>
                        <a
                            href={STUDIO_INFO.contact.whatsappBaseUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="hover:text-white transition-colors"
                        >
                            WhatsApp: {STUDIO_INFO.contact.whatsappDisplay}
                        </a>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default ContactSection;
