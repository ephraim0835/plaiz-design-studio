import { WORKING_STANDARDS } from '../data/studioData';

const WorkingStandardsSection = () => {
    return (
        <section className="py-16 lg:py-24 bg-[#050505] border-t border-white/[0.08]" id="standards">
            <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
                    <div className="lg:col-span-4">
                        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#087BFF] mb-3">
                            Studio Standards
                        </p>
                        <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight uppercase leading-tight mb-4">
                            BUILT FOR SERIOUS CHANNELS.
                        </h2>
                        <p className="text-sm sm:text-base text-[#8FA3BF] leading-relaxed">
                            Our work speaks first. Behind every deliverable is a straightforward, dependable studio workflow built around creators.
                        </p>
                    </div>

                    <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-x-10 gap-y-8">
                        {WORKING_STANDARDS.map((item) => (
                            <div key={item.label} className="pt-4 border-t border-white/[0.08]">
                                <h3 className="text-base font-bold text-white mb-1.5">
                                    {item.label}
                                </h3>
                                <p className="text-sm text-[#8FA3BF] leading-relaxed">
                                    {item.detail}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
};

export default WorkingStandardsSection;
