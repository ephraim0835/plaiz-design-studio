import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import WhyPlaizSection from '../components/WhyPlaizSection';
import SpecialtiesSection from '../components/SpecialtiesSection';
import ProcessSection from '../components/ProcessSection';
import TestimonialsSection from '../components/TestimonialsSection';
import { STUDIO_INFO } from '../data/studioData';

const About = () => {
    return (
        <div className="pt-28 min-h-screen bg-[#050505]">
            <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 pt-8 pb-16 border-b border-white/[0.08]">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#087BFF] mb-3">
                    About Plaiz Design Studio
                </p>
                <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-white tracking-tight uppercase max-w-4xl mb-6">
                    SPECIALIST YOUTUBE THUMBNAIL DESIGN STUDIO.
                </h1>
                <p className="text-base sm:text-xl text-[#8FA3BF] max-w-3xl leading-relaxed">
                    {STUDIO_INFO.positioning}
                </p>
            </div>

            <WhyPlaizSection />
            <SpecialtiesSection />
            <ProcessSection />
            <TestimonialsSection />

            <section className="py-20 px-5 sm:px-8 lg:px-12">
                <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-6 border-t border-white/[0.08] pt-12">
                    <div>
                        <h2 className="text-2xl sm:text-3xl font-extrabold text-white uppercase mb-2">
                            LET’S CREATE SOMETHING THAT STANDS OUT.
                        </h2>
                        <p className="text-[#8FA3BF]">
                            Looking for a thumbnail designer for your YouTube channel? Let’s talk.
                        </p>
                    </div>
                    <a
                        href={`mailto:${STUDIO_INFO.contact.email}?subject=${encodeURIComponent(
                            'YouTube Thumbnail Project Enquiry — Plaiz Design Studio'
                        )}`}
                        className="shrink-0 inline-flex items-center justify-center gap-2 bg-[#087BFF] hover:bg-[#0062D1] text-white px-7 py-3.5 rounded-md font-semibold transition-colors"
                    >
                        Email the Studio
                        <ArrowUpRight size={18} />
                    </a>
                </div>
            </section>
        </div>
    );
};

export default About;
