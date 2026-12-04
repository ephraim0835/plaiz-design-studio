import { useState, useEffect } from 'react';
import { Menu, X, ArrowUpRight } from 'lucide-react';
import { useLocation, useNavigate, Link } from 'react-router-dom';

const NAV_ITEMS = [
    { label: 'Home', sectionId: 'top' },
    { label: 'Portfolio', sectionId: 'portfolio' },
    { label: 'Services', sectionId: 'services' },
    { label: 'Process', sectionId: 'process' },
    { label: 'Contact', sectionId: 'contact' },
];

const Navbar = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);
    const location = useLocation();
    const navigate = useNavigate();

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 20);
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
    }, []);

    const handleNavClick = (sectionId) => {
        setIsOpen(false);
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
        <>
            <header
                className={`fixed top-0 left-0 right-0 z-50 transition-colors duration-200 ${
                    scrolled
                        ? 'bg-[#050505]/95 backdrop-blur-md border-b border-white/[0.08]'
                        : 'bg-[#050505]/80 backdrop-blur-sm border-b border-white/[0.05]'
                }`}
            >
                <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 h-20 flex items-center justify-between gap-6">
                    <Link
                        to="/"
                        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                        className="flex items-center gap-3 shrink-0"
                    >
                        <img
                            src="/logo.png"
                            alt="Plaiz Design Studio logo"
                            className="w-7 h-7 object-contain"
                        />
                        <span className="text-sm sm:text-base font-bold tracking-[0.08em] text-white uppercase whitespace-nowrap">
                            PLAIZ DESIGN STUDIO
                        </span>
                    </Link>

                    {/* Desktop Navigation */}
                    <nav className="hidden md:flex items-center gap-8" aria-label="Main navigation">
                        {NAV_ITEMS.map((item) => {
                            const isActive =
                                (item.sectionId === 'top' && location.pathname === '/' && !location.hash) ||
                                location.hash === `#${item.sectionId}` ||
                                (item.sectionId === 'portfolio' && location.pathname === '/portfolio') ||
                                (item.sectionId === 'contact' && location.pathname === '/contact');

                            return (
                                <button
                                    key={item.label}
                                    type="button"
                                    onClick={() => handleNavClick(item.sectionId)}
                                    className={`text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                                        isActive ? 'text-white' : 'text-[#8FA3BF] hover:text-white'
                                    }`}
                                >
                                    {item.label}
                                </button>
                            );
                        })}
                    </nav>

                    {/* Primary CTA */}
                    <div className="hidden md:flex items-center shrink-0">
                        <button
                            type="button"
                            onClick={() => handleNavClick('contact')}
                            className="inline-flex items-center gap-1.5 bg-[#087BFF] hover:bg-[#0062D1] text-white px-5 py-2.5 rounded-md text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
                        >
                            Work With Us
                            <ArrowUpRight size={15} />
                        </button>
                    </div>

                    {/* Mobile Menu Toggle */}
                    <button
                        type="button"
                        aria-label={isOpen ? 'Close navigation menu' : 'Open navigation menu'}
                        aria-expanded={isOpen}
                        className="md:hidden p-2 text-[#C8D5E6] hover:text-white transition-colors cursor-pointer"
                        onClick={() => setIsOpen((prev) => !prev)}
                    >
                        {isOpen ? <X size={24} /> : <Menu size={24} />}
                    </button>
                </div>
            </header>

            {/* Mobile Drawer */}
            {isOpen && (
                <div className="fixed inset-0 top-20 z-40 md:hidden bg-[#050505] border-t border-white/10 px-6 py-8 flex flex-col justify-between overflow-y-auto">
                    <div className="flex flex-col divide-y divide-white/[0.08]">
                        {NAV_ITEMS.map((item) => (
                            <button
                                key={item.label}
                                type="button"
                                onClick={() => handleNavClick(item.sectionId)}
                                className="w-full text-left py-5 text-2xl font-bold tracking-tight text-white hover:text-[#087BFF] transition-colors cursor-pointer"
                            >
                                {item.label}
                            </button>
                        ))}
                    </div>

                    <div className="pt-8 border-t border-white/10 space-y-4">
                        <p className="text-xs uppercase tracking-[0.16em] text-[#8FA3BF]">
                            Make Every Click Count.
                        </p>
                        <button
                            type="button"
                            onClick={() => handleNavClick('contact')}
                            className="w-full inline-flex items-center justify-center gap-2 bg-[#087BFF] hover:bg-[#0062D1] text-white px-6 py-4 rounded-md text-base font-semibold transition-colors cursor-pointer"
                        >
                            Work With Us
                            <ArrowUpRight size={18} />
                        </button>
                    </div>
                </div>
            )}
        </>
    );
};

export default Navbar;
