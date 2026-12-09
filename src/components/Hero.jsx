import { useState, useEffect } from 'react';
import { ArrowRight } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { CONCEPT_PORTFOLIO, STUDIO_CATEGORIES } from '../data/portfolioData';

const FALLBACK_HERO_THUMBNAILS = CONCEPT_PORTFOLIO.filter((item) => item.featuredInHero).slice(0, 3);

const Hero = () => {
    const [heroThumbnails, setHeroThumbnails] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadSpotlight = async () => {
            try {
                const { data: logs, error: logErr } = await supabase
                    .from('security_logs')
                    .select('details')
                    .eq('type', 'hero_spotlight_config')
                    .order('id', { ascending: false })
                    .limit(1);

                const spotlightIds = !logErr ? logs?.[0]?.details?.spotlightIds : null;

                if (Array.isArray(spotlightIds) && spotlightIds.length > 0) {
                    const { data: rows, error } = await supabase
                        .from('portfolio')
                        .select('id, title, category, image, images')
                        .in('id', spotlightIds);

                    if (!error && Array.isArray(rows) && rows.length > 0) {
                        const byId = new Map(rows.map((r) => [Number(r.id), r]));
                        const ordered = spotlightIds
                            .map((id) => byId.get(Number(id)))
                            .filter((item) => item && (item.image || item.images?.[0]))
                            .map((item) => ({
                                ...item,
                                image: item.image || item.images?.[0],
                            }));

                        if (ordered.length > 0) {
                            setHeroThumbnails(ordered.slice(0, 3));
                            setLoading(false);
                            return;
                        }
                    }
                }

                // Fallback to latest 3 active studio thumbnails from Supabase if spotlightIds missing
                const { data: latestRows, error: latestErr } = await supabase
                    .from('portfolio')
                    .select('id, title, category, image, images')
                    .in('category', [...STUDIO_CATEGORIES, 'Business'])
                    .order('id', { ascending: false })
                    .limit(3);

                if (!latestErr && Array.isArray(latestRows) && latestRows.length > 0) {
                    setHeroThumbnails(
                        latestRows
                            .filter((item) => item.image || item.images?.[0])
                            .map((item) => ({ ...item, image: item.image || item.images?.[0] }))
                    );
                } else if (latestErr) {
                    setHeroThumbnails(FALLBACK_HERO_THUMBNAILS);
                }
            } catch (err) {
                console.warn('Could not load hero spotlight from Supabase:', err);
                setHeroThumbnails(FALLBACK_HERO_THUMBNAILS);
            } finally {
                setLoading(false);
            }
        };

        loadSpotlight();
    }, []);

    const primaryThumb = heroThumbnails[0];
    const secondaryThumbs = heroThumbnails.slice(1, 3);

    const scrollToSection = (id) => {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };

    return (
        <section className="bg-[#050505] pt-28 pb-16 lg:pt-36 lg:pb-24 border-b border-white/[0.08]">
            <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-12 items-center">
                    {/* Left: Editorial Copy & CTAs */}
                    <div className="lg:col-span-5">
                        <p className="text-xs font-semibold tracking-[0.18em] text-[#087BFF] uppercase mb-5">
                            YouTube Thumbnail Design Studio
                        </p>

                        <h1 className="text-4xl sm:text-5xl xl:text-[3.6rem] font-extrabold tracking-tight text-white leading-[1.03] mb-6 uppercase">
                            THUMBNAILS THAT MAKE PEOPLE{' '}
                            <span className="text-[#087BFF]">STOP.</span>
                        </h1>

                        <p className="text-base sm:text-lg text-[#8FA3BF] leading-relaxed max-w-lg mb-8">
                            High-impact YouTube thumbnail design tailored to your content, your audience and your channel’s identity.
                        </p>

                        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 mb-10">
                            <button
                                type="button"
                                onClick={() => scrollToSection('portfolio')}
                                className="min-h-[48px] inline-flex items-center justify-center gap-2.5 bg-[#087BFF] hover:bg-[#0062D1] text-white px-7 py-3.5 rounded-md font-semibold text-sm sm:text-base transition-colors cursor-pointer"
                            >
                                Explore Our Work
                                <ArrowRight size={17} />
                            </button>

                            <button
                                type="button"
                                onClick={() => scrollToSection('contact')}
                                className="min-h-[48px] inline-flex items-center justify-center gap-2 text-white hover:text-[#087BFF] border border-white/15 hover:border-white/35 px-7 py-3.5 rounded-md font-semibold text-sm sm:text-base transition-colors cursor-pointer"
                            >
                                Work With Us
                            </button>
                        </div>

                        <div className="pt-6 border-t border-white/[0.08] flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#8FA3BF]">
                            <span className="uppercase tracking-[0.14em] font-semibold text-[#C8D5E6]">
                                Focus Niches
                            </span>
                            <span>Finance &amp; Trading</span>
                            <span aria-hidden="true">·</span>
                            <span>Business &amp; Entrepreneurship</span>
                            <span aria-hidden="true">·</span>
                            <span>Technology &amp; AI</span>
                        </div>
                    </div>

                    {/* Right: Large Borderless 16:9 Artwork Showcase */}
                    <div className="lg:col-span-7 space-y-4">
                        {loading ? (
                            <>
                                <div className="aspect-video w-full rounded-lg bg-[#071426] animate-pulse" />
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div className="aspect-video w-full rounded-lg bg-[#071426] animate-pulse" />
                                    <div className="aspect-video w-full rounded-lg bg-[#071426] animate-pulse" />
                                </div>
                            </>
                        ) : (
                            <>
                                {primaryThumb && (
                                    <button
                                        type="button"
                                        onClick={() => scrollToSection('portfolio')}
                                        className="group block w-full text-left cursor-pointer focus:outline-none"
                                    >
                                        <div className="aspect-video w-full overflow-hidden rounded-lg bg-[#071426]">
                                            <img
                                                src={primaryThumb.image}
                                                alt={`${primaryThumb.title} — ${primaryThumb.category} thumbnail`}
                                                width={1280}
                                                height={720}
                                                loading="eager"
                                                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                                            />
                                        </div>
                                    </button>
                                )}

                                {secondaryThumbs.length > 0 && (
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        {secondaryThumbs.map((item) => (
                                            <button
                                                key={item.id}
                                                type="button"
                                                onClick={() => scrollToSection('portfolio')}
                                                className="group block w-full text-left cursor-pointer focus:outline-none"
                                            >
                                                <div className="aspect-video w-full overflow-hidden rounded-lg bg-[#071426]">
                                                    <img
                                                        src={item.image}
                                                        alt={`${item.title} — ${item.category} thumbnail`}
                                                        width={1280}
                                                        height={720}
                                                        loading="eager"
                                                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                                                    />
                                                </div>
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </>
                        )}
                    </div>
                </div>
            </div>
        </section>
    );
};

export default Hero;
