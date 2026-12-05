import { WHY_PLAIZ } from '../data/studioData';

const WhyPlaizSection = () => {
    return (
        <section className="py-20 lg:py-28 bg-[#071426] border-y border-white/[0.08]" id="why-plaiz">
            <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
                    {/* Left Editorial Positioning */}
                    <div className="lg:col-span-5">
                        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#087BFF] mb-3">
                            Why Choose Plaiz
                        </p>
                        <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight uppercase leading-[1.06] mb-6">
                            MORE THAN JUST A THUMBNAIL.
                        </h2>
                        <p className="text-base sm:text-lg text-[#8FA3BF] leading-relaxed">
                            Strong thumbnails are built on editorial judgment—knowing what to leave out, how to frame tension, and how to pair visuals with the title.
                        </p>
                    </div>

                    {/* Right Open Typographic List (4 Pillars) */}
                    <div className="lg:col-span-7 divide-y divide-white/[0.08] border-y border-white/[0.08]">
                        {WHY_PLAIZ.map((item) => (
                            <div
                                key={item.number}
                                className="py-7 grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-6 items-baseline"
                            >
                                <div className="sm:col-span-5 flex items-baseline gap-3">
                                    <span className="font-mono text-xs font-bold text-[#087BFF]">
                                        {item.number}
                                    </span>
                                    <h3 className="text-base font-extrabold text-white tracking-tight uppercase leading-snug">
                                        {item.title}
                                    </h3>
                                </div>
                                <p className="sm:col-span-7 text-sm sm:text-base text-[#C8D5E6] leading-relaxed">
                                    {item.description}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
};

export default WhyPlaizSection;
