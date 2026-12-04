import { PROCESS_STEPS } from '../data/studioData';

const ProcessSection = () => {
    return (
        <section className="py-20 lg:py-28 bg-[#071426] border-y border-white/[0.08]" id="process">
            <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12">
                <div className="max-w-2xl mb-14">
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#087BFF] mb-3">
                        Process
                    </p>
                    <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight uppercase">
                        FROM VIDEO IDEA TO FINAL THUMBNAIL.
                    </h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-10">
                    {PROCESS_STEPS.map((step) => (
                        <div
                            key={step.number}
                            className="pt-6 border-t border-white/15"
                        >
                            <span className="block font-mono text-xs font-bold tracking-[0.16em] text-[#087BFF] mb-4">
                                {step.number}
                            </span>
                            <h3 className="text-xl font-extrabold text-white tracking-tight uppercase mb-3">
                                {step.title}
                            </h3>
                            <p className="text-sm sm:text-base text-[#8FA3BF] leading-relaxed">
                                {step.description}
                            </p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default ProcessSection;
