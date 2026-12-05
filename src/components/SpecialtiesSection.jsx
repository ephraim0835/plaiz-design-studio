import { ArrowUpRight } from 'lucide-react';
import { SPECIALTIES } from '../data/studioData';

const SpecialtiesSection = ({ onSelectNiche }) => {
    const handleExploreNiche = (category) => {
        if (onSelectNiche) {
            onSelectNiche(category);
        }
        document.getElementById('portfolio')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };

    return (
        <section className="py-20 lg:py-28 bg-[#050505] border-t border-white/[0.08]" id="services">
            <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12">
                <div className="max-w-3xl mb-16">
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#087BFF] mb-3">
                        Our Specialisation
                    </p>
                    <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight uppercase mb-4">
                        CREATIVE DIRECTION BUILT AROUND YOUR NICHE.
                    </h2>
                    <p className="text-base sm:text-lg text-[#8FA3BF] leading-relaxed">
                        Different audiences respond to different visual signals. We focus on three creator categories where clarity, contrast, and positioning matter most.
                    </p>
                </div>

                {/* Open Editorial Rows */}
                <div className="divide-y divide-white/[0.08] border-y border-white/[0.08]">
                    {SPECIALTIES.map((item) => (
                        <div
                            key={item.id}
                            className="py-10 lg:py-12 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center"
                        >
                            <div className="lg:col-span-7 space-y-4">
                                <span className="block font-mono text-xs font-bold tracking-[0.16em] text-[#087BFF]">
                                    {item.index}
                                </span>

                                <h3 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight uppercase">
                                    {item.title}
                                </h3>

                                <p className="text-base sm:text-lg text-[#C8D5E6] leading-relaxed max-w-xl">
                                    {item.description}
                                </p>

                                <div className="pt-2">
                                    <button
                                        type="button"
                                        onClick={() => handleExploreNiche(item.category)}
                                        className="min-h-[40px] inline-flex items-center gap-1.5 text-sm font-semibold text-white hover:text-[#087BFF] transition-colors cursor-pointer"
                                    >
                                        View {item.category} Work
                                        <ArrowUpRight size={16} />
                                    </button>
                                </div>
                            </div>

                            <div className="lg:col-span-5">
                                <button
                                    type="button"
                                    onClick={() => handleExploreNiche(item.category)}
                                    className="group block w-full overflow-hidden rounded-lg bg-[#071426] cursor-pointer focus:outline-none"
                                >
                                    <div className="aspect-video w-full overflow-hidden">
                                        <img
                                            src={item.sampleImage}
                                            alt={`${item.title} YouTube thumbnail creative direction`}
                                            width={1280}
                                            height={720}
                                            loading="lazy"
                                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                                        />
                                    </div>
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default SpecialtiesSection;
