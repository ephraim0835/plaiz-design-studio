import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';
import { supabase } from '../lib/supabase';
import {
    STUDIO_CATEGORIES,
    PORTFOLIO_CATEGORIES,
    CATEGORY_DESCRIPTIONS,
    CONCEPT_PORTFOLIO,
} from '../data/portfolioData';

const normalizeCategory = (category) =>
    category === 'Business' ? 'Business & Entrepreneurship' : category;

const thumbUrl = (url) => url;

const parseProjectRow = (row) => {
    const rawDesc = row.description || '';
    const isConcept = rawDesc.startsWith('Concept Study');
    let cleanDesc = rawDesc;
    let creativeDirection = '';
    let hookText = '';

    const hookMatch = rawDesc.match(/\[Hook:\s*"([^"]+)"\]\s*$/);
    if (hookMatch) {
        hookText = hookMatch[1];
        cleanDesc = cleanDesc.replace(hookMatch[0], '').trim();
    }

    const dirMatch = cleanDesc.match(/^Concept Study \(([^)]+)\)\s*—\s*/);
    if (dirMatch) {
        creativeDirection = dirMatch[1];
        cleanDesc = cleanDesc.replace(dirMatch[0], '').trim();
    }

    return {
        ...row,
        category: normalizeCategory(row.category),
        image: row.image || row.images?.[0] || '',
        description: cleanDesc,
        creativeDirection,
        hookText,
        isConcept,
    };
};

const PortfolioGrid = ({ initialFilter = 'All Work', controlledCategory, onCategoryChange }) => {
    const [categories, setCategories] = useState(PORTFOLIO_CATEGORIES);
    const [internalFilter, setInternalFilter] = useState(
        PORTFOLIO_CATEGORIES.includes(initialFilter) ? initialFilter : 'All Work'
    );
    const activeFilter =
        controlledCategory && categories.includes(controlledCategory)
            ? controlledCategory
            : internalFilter;

    const setActiveFilter = (category) => {
        setInternalFilter(category);
        if (onCategoryChange) {
            onCategoryChange(category);
        }
    };

    const [selectedProject, setSelectedProject] = useState(null);
    const [currentImageIndex, setCurrentImageIndex] = useState(0);
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchSupabaseThumbnails = async () => {
            try {
                const [{ data: portRows, error: portErr }, { data: catRows, error: catErr }] =
                    await Promise.all([
                        supabase.from('portfolio').select('*').order('id', { ascending: true }),
                        supabase.from('categories').select('name').order('id', { ascending: true }),
                    ]);

                const dbCatNames =
                    !catErr && Array.isArray(catRows)
                        ? catRows.map((c) => normalizeCategory(c.name)).filter(Boolean)
                        : [];

                const orderedCats = Array.from(
                    new Set(['All Work', ...STUDIO_CATEGORIES, ...dbCatNames])
                );
                setCategories(orderedCats);

                const allowedNiches = new Set([
                    ...STUDIO_CATEGORIES,
                    'Business',
                    ...dbCatNames,
                ]);

                if (!portErr && Array.isArray(portRows)) {
                    const matched = portRows
                        .filter((item) => allowedNiches.has(item.category))
                        .map(parseProjectRow);

                    const newlyAdded = matched
                        .filter((p) => !p.isConcept || Number(p.id) > 112)
                        .sort((a, b) => Number(b.id) - Number(a.id));
                    const baseConcept = matched
                        .filter((p) => p.isConcept && Number(p.id) <= 112)
                        .sort((a, b) => Number(a.id) - Number(b.id));
                    setProjects([...newlyAdded, ...baseConcept]);
                } else {
                    setProjects(CONCEPT_PORTFOLIO);
                }
            } catch (err) {
                console.warn('Could not load remote portfolio entries:', err);
                setProjects(CONCEPT_PORTFOLIO);
            } finally {
                setLoading(false);
            }
        };

        fetchSupabaseThumbnails();
    }, []);

    useEffect(() => {
        document.body.style.overflow = selectedProject ? 'hidden' : '';
        return () => {
            document.body.style.overflow = '';
        };
    }, [selectedProject]);

    const getImageList = (project) => {
        if (project.images && project.images.length > 0) return project.images;
        return project.image ? [project.image] : [];
    };

    const handleKey = useCallback(
        (e) => {
            if (!selectedProject) return;
            const imageList = getImageList(selectedProject);
            if (e.key === 'Escape') setSelectedProject(null);
            if (e.key === 'ArrowRight' && imageList.length > 1) {
                setCurrentImageIndex((i) => (i + 1) % imageList.length);
            }
            if (e.key === 'ArrowLeft' && imageList.length > 1) {
                setCurrentImageIndex((i) => (i === 0 ? imageList.length - 1 : i - 1));
            }
        },
        [selectedProject]
    );

    useEffect(() => {
        window.addEventListener('keydown', handleKey);
        return () => window.removeEventListener('keydown', handleKey);
    }, [handleKey]);

    const filteredProjects =
        activeFilter === 'All Work'
            ? projects
            : projects.filter((p) => p.category === activeFilter);

    const activeDescription =
        activeFilter !== 'All Work' ? CATEGORY_DESCRIPTIONS[activeFilter] : '';

    return (
        <section className="py-20 lg:py-28 bg-[#050505]" id="portfolio">
            <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12">
                {/* Editorial Header & Filters */}
                <div className="pb-10 mb-12 border-b border-white/[0.08] space-y-8">
                    <div className="max-w-2xl">
                        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#087BFF] mb-3">
                            Selected Work
                        </p>
                        <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight uppercase mb-4">
                            DESIGN THAT DEMANDS ATTENTION.
                        </h2>
                        <p className="text-base sm:text-lg text-[#8FA3BF] leading-relaxed">
                            {activeDescription ||
                                'Every creator has a different audience. Every thumbnail deserves a different creative direction.'}
                        </p>
                    </div>

                    {/* Clean Minimal Category Tabs (All 10 Filters) */}
                    <div
                        className="flex flex-wrap items-center gap-2 sm:gap-2.5"
                        role="tablist"
                        aria-label="Portfolio niche filters"
                    >
                        {categories.map((category) => {
                            const isSelected = activeFilter === category;
                            return (
                                <button
                                    key={category}
                                    type="button"
                                    role="tab"
                                    aria-selected={isSelected}
                                    onClick={() => setActiveFilter(category)}
                                    className={`min-h-[40px] px-3.5 sm:px-4 py-2 rounded-md text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                                        isSelected
                                            ? 'bg-[#087BFF] text-white'
                                            : 'text-[#8FA3BF] hover:text-white border border-white/[0.08] hover:border-white/20'
                                    }`}
                                >
                                    {category}
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* Large-Format 16:9 Portfolio Grid */}
                {loading ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-12">
                        {Array.from({ length: 4 }).map((_, idx) => (
                            <div key={idx} className="space-y-3.5 animate-pulse">
                                <div className="aspect-video w-full rounded-lg bg-[#071426]" />
                                <div className="h-4 w-1/2 rounded bg-[#071426]" />
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-12">
                        {filteredProjects.map((project) => (
                            <article key={project.id} className="group">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setSelectedProject(project);
                                        setCurrentImageIndex(0);
                                    }}
                                    className="block w-full text-left cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#087BFF] rounded-lg"
                                >
                                    <div className="aspect-video w-full overflow-hidden rounded-lg bg-[#071426]">
                                        <img
                                            src={thumbUrl(project.image)}
                                            alt={`${project.title} — ${project.category} YouTube thumbnail`}
                                            width={1280}
                                            height={720}
                                            loading="lazy"
                                            decoding="async"
                                            onError={(e) => {
                                                if (project.image && e.target.src !== project.image) {
                                                    e.target.src = project.image;
                                                }
                                            }}
                                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                                        />
                                    </div>
                                </button>

                                <div className="mt-3.5 flex items-baseline justify-between gap-4">
                                    <h3 className="text-base sm:text-lg font-bold text-white tracking-tight group-hover:text-[#087BFF] transition-colors">
                                        {project.title}
                                    </h3>
                                    <span className="text-xs text-[#8FA3BF] shrink-0">
                                        {project.category}
                                        {project.isConcept ? ' · Concept Study' : ''}
                                    </span>
                                </div>
                            </article>
                        ))}
                    </div>
                )}

                {!loading && filteredProjects.length === 0 && (
                    <div className="py-16 text-center text-[#8FA3BF] border-t border-white/[0.08]">
                        <p className="text-base text-white font-semibold mb-2">
                            No {activeFilter} thumbnails published yet.
                        </p>
                        {activeDescription && (
                            <p className="text-sm text-[#8FA3BF] max-w-xl mx-auto">
                                {activeDescription}
                            </p>
                        )}
                    </div>
                )}

                {/* Lightbox Modal */}
                <AnimatePresence>
                    {selectedProject && (() => {
                        const imageList = getImageList(selectedProject);
                        const hasMultiple = imageList.length > 1;
                        return (
                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                className="fixed inset-0 z-[100] flex items-center justify-center bg-[#050505]/95 backdrop-blur-md p-4 sm:p-8"
                                onClick={() => setSelectedProject(null)}
                            >
                                <button
                                    type="button"
                                    aria-label="Close preview"
                                    className="fixed z-[110] top-5 right-5 sm:top-8 sm:right-8 text-[#C8D5E6] hover:text-white bg-[#071426] border border-white/15 p-2.5 rounded-full transition-colors cursor-pointer"
                                    onClick={() => setSelectedProject(null)}
                                >
                                    <X size={22} />
                                </button>

                                <motion.div
                                    initial={{ scale: 0.97, y: 10 }}
                                    animate={{ scale: 1, y: 0 }}
                                    exit={{ scale: 0.97, y: 10 }}
                                    transition={{ duration: 0.2 }}
                                    className="relative max-w-5xl w-full max-h-[92vh] overflow-y-auto custom-scrollbar"
                                    onClick={(e) => e.stopPropagation()}
                                >
                                    <div className="relative w-full mb-6">
                                        {hasMultiple ? (
                                            <div className="flex items-center gap-3">
                                                <button
                                                    type="button"
                                                    aria-label="Previous image"
                                                    onClick={() =>
                                                        setCurrentImageIndex((i) =>
                                                            i === 0 ? imageList.length - 1 : i - 1
                                                        )
                                                    }
                                                    className="shrink-0 bg-[#071426] hover:bg-[#0B1B32] border border-white/15 p-2.5 rounded-full text-white cursor-pointer"
                                                >
                                                    <ChevronLeft size={20} />
                                                </button>
                                                <div className="flex-1 aspect-video rounded-lg overflow-hidden bg-[#071426]">
                                                    <img
                                                        src={imageList[currentImageIndex]}
                                                        alt={`${selectedProject.title} — frame ${currentImageIndex + 1}`}
                                                        className="w-full h-full object-cover"
                                                    />
                                                </div>
                                                <button
                                                    type="button"
                                                    aria-label="Next image"
                                                    onClick={() =>
                                                        setCurrentImageIndex((i) =>
                                                            i === imageList.length - 1 ? 0 : i + 1
                                                        )
                                                    }
                                                    className="shrink-0 bg-[#071426] hover:bg-[#0B1B32] border border-white/15 p-2.5 rounded-full text-white cursor-pointer"
                                                >
                                                    <ChevronRight size={20} />
                                                </button>
                                            </div>
                                        ) : (
                                            <div className="aspect-video w-full rounded-lg overflow-hidden bg-[#071426]">
                                                <img
                                                    src={imageList[0]}
                                                    alt={selectedProject.title}
                                                    className="w-full h-full object-cover"
                                                />
                                            </div>
                                        )}
                                    </div>

                                    <div className="flex flex-col md:flex-row md:items-start justify-between gap-6 pt-2">
                                        <div className="max-w-2xl">
                                            <div className="flex flex-wrap items-center gap-3 mb-2 text-xs">
                                                <span className="font-semibold uppercase tracking-[0.14em] text-[#087BFF]">
                                                    {selectedProject.category}
                                                </span>
                                                {selectedProject.isConcept && (
                                                    <span className="uppercase tracking-[0.1em] text-[#C8D5E6]">
                                                        · Concept Study
                                                    </span>
                                                )}
                                                {selectedProject.creativeDirection && (
                                                    <span className="text-[#8FA3BF]">
                                                        · {selectedProject.creativeDirection}
                                                    </span>
                                                )}
                                            </div>
                                            <h3 className="text-2xl sm:text-3xl font-bold text-white mb-2">
                                                {selectedProject.title}
                                            </h3>
                                            {selectedProject.description && (
                                                <p className="text-[#8FA3BF] text-sm sm:text-base leading-relaxed">
                                                    {selectedProject.description}
                                                </p>
                                            )}
                                        </div>

                                        {selectedProject.hookText && (
                                            <div className="shrink-0 border-l-2 border-[#087BFF] pl-4">
                                                <span className="block text-[11px] uppercase tracking-[0.14em] text-[#8FA3BF] mb-1">
                                                    Thumbnail Hook Copy
                                                </span>
                                                <span className="font-mono text-sm font-bold text-white">
                                                    “{selectedProject.hookText}”
                                                </span>
                                            </div>
                                        )}
                                    </div>
                                </motion.div>
                            </motion.div>
                        );
                    })()}
                </AnimatePresence>
            </div>
        </section>
    );
};

export default PortfolioGrid;
