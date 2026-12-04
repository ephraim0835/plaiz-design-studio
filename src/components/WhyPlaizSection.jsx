import { WHY_PLAIZ } from '../data/studioData';

const WhyPlaizSection = () => {
    return (
        <section className="py-20 lg:py-28 bg-[#050505]" id="why-plaiz">
            <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
                    {/* Left Editorial Positioning */}
                    <div className="lg:col-span-5">
                        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#087BFF] mb-3">
                            Why Plaiz
                        </p>
                        <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight uppercase leading-[1.06] mb-6">
                            MORE THAN JUST A GOOD-LOOKING THUMBNAIL.
                        </h2>
                        <p className="text-base sm:text-lg text-[#8FA3BF] leading-relaxed mb-8">
                            Plaiz Design Studio creates high-impact YouTube thumbnails tailored to each creator’s niche, audience and content strategy — helping videos stand out and earn attention.
                        </p>
                        <p className="text-xs uppercase tracking-[0.14em] text-[#C8D5E6] pt-6 border-t border-white/[0.08]">
                            Serving creators in the US, UK, Canada, Australia &amp; worldwide
                        </p>
                    </div>

                    {/* Right Open Typographic Index */}
                    <div className="lg:col-span-7 divide-y divide-white/[0.08] border-y border-white/[0.08]">
                        {WHY_PLAIZ.map((item) => (
                            <div
                                key={item.number}
                                className="py-6 grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-6 items-baseline"
                            >
                                <div className="sm:col-span-5 flex items-baseline gap-3">
                                    <span className="font-mono text-xs font-bold text-[#087BFF]">
                                        {item.number}
                                    </span>
                                    <h3 className="text-base font-bold text-white leading-snug">
                                        {item.title}
                                    </h3>
                                </div>
                                <p className="sm:col-span-7 text-sm text-[#8FA3BF] leading-relaxed">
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
