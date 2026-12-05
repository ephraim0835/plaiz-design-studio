import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Instagram, Mail, MessageCircle, ArrowUpRight } from 'lucide-react';
import { STUDIO_INFO } from '../data/studioData';
import { PORTFOLIO_CATEGORIES } from '../data/portfolioData';

const TikTokIcon = ({ size = 18 }) => (
    <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
    >
        <path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5" />
    </svg>
);

const Footer = () => {
    const currentYear = new Date().getFullYear();
    const location = useLocation();
    const navigate = useNavigate();

    const handleSectionLink = (sectionId) => {
        if (sectionId === 'top') {
            if (location.pathname !== '/') {
                navigate('/');
            } else {
                window.scrollTo({ top: 0, behavior: 'smooth' });
            }
            return;
        }
        if (location.pathname === '/') {
            document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        } else {
            navigate(`/#${sectionId}`);
        }
    };

    return (
        <footer className="bg-[#050505] border-t border-white/[0.08] pt-16 pb-10">
            <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8 pb-14 border-b border-white/[0.08]">
                    {/* Brand Column */}
                    <div className="lg:col-span-3">
                        <Link
                            to="/"
                            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                            className="inline-flex items-center gap-3 mb-4"
                        >
                            <img src="/logo.png" alt="Plaiz Design Studio" className="w-7 h-7 object-contain" />
                            <span className="text-base font-bold tracking-[0.08em] text-white uppercase">
                                PLAIZ DESIGN STUDIO
                            </span>
                        </Link>
                        <p className="text-sm text-[#8FA3BF] leading-relaxed max-w-sm mb-4">
                            {STUDIO_INFO.positioning}
                        </p>
                        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#087BFF]">
                            {STUDIO_INFO.tagline}
                        </p>
                    </div>

                    {/* Navigation Links */}
                    <div className="lg:col-span-2">
                        <h4 className="text-xs font-semibold uppercase tracking-[0.16em] text-white mb-5">
                            Navigation
                        </h4>
                        <ul className="space-y-3 text-sm">
                            {[
                                { label: 'Home', id: 'top' },
                                { label: 'Portfolio', id: 'portfolio' },
                                { label: 'Services', id: 'services' },
                                { label: 'Process', id: 'process' },
                                { label: 'Contact', id: 'contact' },
                            ].map((item) => (
                                <li key={item.label}>
                                    <button
                                        type="button"
                                        onClick={() => handleSectionLink(item.id)}
                                        className="text-[#8FA3BF] hover:text-white transition-colors cursor-pointer"
                                    >
                                        {item.label}
                                    </button>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Portfolio Links */}
                    <div className="lg:col-span-4">
                        <h4 className="text-xs font-semibold uppercase tracking-[0.16em] text-white mb-5">
                            Portfolio
                        </h4>
                        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2.5 text-sm">
                            {PORTFOLIO_CATEGORIES.map((category) => (
                                <li key={category}>
                                    <Link
                                        to={`/portfolio?category=${encodeURIComponent(category)}`}
                                        className="text-[#8FA3BF] hover:text-white transition-colors inline-flex items-center gap-1 group"
                                    >
                                        {category}
                                        <ArrowUpRight
                                            size={13}
                                            className="opacity-0 group-hover:opacity-100 transition-opacity text-[#087BFF]"
                                        />
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Contact & Socials */}
                    <div className="lg:col-span-3">
                        <h4 className="text-xs font-semibold uppercase tracking-[0.16em] text-white mb-5">
                            Contact &amp; Social
                        </h4>
                        <ul className="space-y-3 text-sm mb-6">
                            <li>
                                <a
                                    href={`mailto:${STUDIO_INFO.contact.email}`}
                                    className="text-[#8FA3BF] hover:text-white transition-colors inline-flex items-center gap-2"
                                >
                                    <Mail size={15} className="text-[#087BFF] shrink-0" />
                                    {STUDIO_INFO.contact.email}
                                </a>
                            </li>
                            <li>
                                <a
                                    href={STUDIO_INFO.contact.whatsappBaseUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-[#8FA3BF] hover:text-white transition-colors inline-flex items-center gap-2"
                                >
                                    <MessageCircle size={15} className="text-[#087BFF] shrink-0" />
                                    {STUDIO_INFO.contact.whatsappDisplay}
                                </a>
                            </li>
                        </ul>

                        <div className="flex items-center gap-3">
                            <a
                                href={STUDIO_INFO.socials.instagram}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label="Plaiz Design Studio on Instagram"
                                className="w-9 h-9 rounded-md border border-white/10 flex items-center justify-center text-[#C8D5E6] hover:text-white hover:border-[#087BFF]/60 transition-colors"
                            >
                                <Instagram size={17} />
                            </a>
                            <a
                                href={STUDIO_INFO.socials.tiktok}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label="Plaiz Design Studio on TikTok"
                                className="w-9 h-9 rounded-md border border-white/10 flex items-center justify-center text-[#C8D5E6] hover:text-white hover:border-[#087BFF]/60 transition-colors"
                            >
                                <TikTokIcon size={17} />
                            </a>
                        </div>
                    </div>
                </div>

                {/* Bottom Bar */}
                <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#8FA3BF]">
                    <p>© {currentYear} PLAIZ DESIGN STUDIO. All rights reserved.</p>
                    <div className="flex items-center gap-6">
                        <Link to="/privacy" className="hover:text-white transition-colors">
                            Privacy Policy
                        </Link>
                        <Link to="/terms" className="hover:text-white transition-colors">
                            Terms of Service
                        </Link>
                    </div>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
