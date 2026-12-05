import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import Hero from '../components/Hero';
import PortfolioGrid from '../components/PortfolioGrid';
import SpecialtiesSection from '../components/SpecialtiesSection';
import WhyPlaizSection from '../components/WhyPlaizSection';
import ProcessSection from '../components/ProcessSection';
import WorkingStandardsSection from '../components/WorkingStandardsSection';
import TestimonialsSection from '../components/TestimonialsSection';
import ContactSection from '../components/ContactSection';

const Home = () => {
    const [portfolioFilter, setPortfolioFilter] = useState('All Work');
    const { hash } = useLocation();

    useEffect(() => {
        if (!hash) return;
        const targetId = hash.replace('#', '');
        const timer = setTimeout(() => {
            document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 80);
        return () => clearTimeout(timer);
    }, [hash]);

    return (
        <div className="flex flex-col min-h-screen bg-[#050505]">
            <Hero />
            <PortfolioGrid
                controlledCategory={portfolioFilter}
                onCategoryChange={(cat) => setPortfolioFilter(cat)}
            />
            <SpecialtiesSection onSelectNiche={(category) => setPortfolioFilter(category)} />
            <WhyPlaizSection />
            <ProcessSection />
            <WorkingStandardsSection />
            <TestimonialsSection />
            <ContactSection />
        </div>
    );
};

export default Home;
