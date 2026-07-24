import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ZoomIn, ChevronLeft, ChevronRight } from 'lucide-react';
import { supabase } from '../lib/supabase';

// ─── Supabase transform: serve fast thumbnails for the grid ─────────────────
const thumbUrl = (url, width = 600, quality = 75) => {
    if (!url || !url.includes('supabase.co')) return url; // passthrough for non-supabase URLs
    try {
        const u = new URL(url);
        // Supabase image transformation endpoint
        const base = u.origin + u.pathname.replace('/object/public/', '/render/image/public/');
        return `${base}?width=${width}&quality=${quality}&resize=contain&format=webp`;
    } catch {
        return url;
    }
};

// ─── Skeleton shimmer card ────────────────────────────────────────────────────
const SkeletonCard = () => (
    <div className="rounded-xl overflow-hidden bg-[#0F172A] border border-white/5 animate-pulse">
        <div className="w-full aspect-[4/3] bg-slate-800/60" />
        <div className="p-4 space-y-2">
            <div className="h-3 bg-slate-700/60 rounded w-1/3" />
            <div className="h-4 bg-slate-700/40 rounded w-2/3" />
        </div>
    </div>
);

// ─── Lazy image with blur-up reveal + fallback chain ────────────────────────
const LazyImage = ({ src, originalSrc, alt, className, onError }) => {
    const [loaded, setLoaded] = useState(false);
    const [activeSrc, setActiveSrc] = useState(src);
    const [triedOriginal, setTriedOriginal] = useState(false);

    const handleError = (e) => {
        // Step 1: If transform URL failed, try the original Supabase URL
        if (!triedOriginal && originalSrc && activeSrc !== originalSrc) {
            setTriedOriginal(true);
            setActiveSrc(originalSrc);
            return;
        }
        // Step 2: If original also fails, show placeholder
        setLoaded(true);
        if (onError) onError(e);
    };

    return (
        <div className="relative w-full overflow-hidden">
            {!loaded && (
                <div className="absolute inset-0 bg-slate-800/60 animate-pulse" />
            )}
            <img
                src={activeSrc}
                alt={alt}
                loading="lazy"
                decoding="async"
                className={`${className} transition-opacity duration-500 ${loaded ? 'opacity-100' : 'opacity-0'}`}
                onLoad={() => setLoaded(true)}
                onError={handleError}
            />
        </div>
    );
};

// ─── Main component ───────────────────────────────────────────────────────────
const PortfolioGrid = () => {
    const [activeFilter, setActiveFilter] = useState('All');
    const [selectedImage, setSelectedImage] = useState(null);
    const [currentImageIndex, setCurrentImageIndex] = useState(0);
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filters, setFilters] = useState(['All']);

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            const [{ data: projects, error }, { data: cats }] = await Promise.all([
                supabase.from('portfolio').select('*').order('id', { ascending: false }),
                supabase.from('categories').select('name').order('id', { ascending: true })
            ]);

            if (error) {
                console.error('Supabase error:', error);
            } else {
                setProjects(projects || []);
            }
            if (cats && cats.length > 0) {
                setFilters(['All', ...cats.map(c => c.name)]);
            }
            setLoading(false);
        };
        fetchData();
    }, []);

    useEffect(() => {
        if (selectedImage) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = '';
        }
        return () => { document.body.style.overflow = ''; };
    }, [selectedImage]);

    // Keyboard navigation in lightbox
    const handleKey = useCallback((e) => {
        if (!selectedImage) return;
        const imageList = getImageList(selectedImage);
        if (e.key === 'Escape') setSelectedImage(null);
        if (e.key === 'ArrowRight') setCurrentImageIndex(i => (i + 1) % imageList.length);
        if (e.key === 'ArrowLeft') setCurrentImageIndex(i => (i === 0 ? imageList.length - 1 : i - 1));
    }, [selectedImage]);

    useEffect(() => {
        window.addEventListener('keydown', handleKey);
        return () => window.removeEventListener('keydown', handleKey);
    }, [handleKey]);

    const getImageList = (project) =>
        project.images && project.images.length > 0
            ? project.images
            : (project.image ? [project.image] : []);

    const filteredProjects = activeFilter === 'All' ? projects : projects.filter(p => p.category === activeFilter);

    return (
        <section className="py-24" id="portfolio">
            <div className="max-w-7xl mx-auto px-6 md:px-12">

                {/* Header & Filters */}
                <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-8">
                    <div>
                        <h2 className="text-4xl md:text-5xl font-extrabold text-white mb-4">Our Work</h2>
                        <p className="text-slate-400 text-lg max-w-lg">A diverse collection of purposeful visual design created for different communication needs. From brand identities and promotional graphics to social media content and YouTube thumbnails.</p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        {filters.map(filter => (
                            <button
                                key={filter}
                                onClick={() => setActiveFilter(filter)}
                                className={`px-6 py-2 rounded-full text-sm font-medium transition-all duration-300 ${activeFilter === filter
                                    ? 'bg-plaiz text-white shadow-lg shadow-plaiz/30'
                                    : 'bg-[#0F172A]/80 border border-white/5 text-slate-300 hover:text-white hover:bg-[#0F172A] hover:border-white/20'
                                    }`}
                            >
                                {filter}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Skeleton Grid */}
                {loading && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                        {Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)}
                    </div>
                )}

                {/* Portfolio Grid */}
                {!loading && (
                    <motion.div layout className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                        <AnimatePresence>
                            {filteredProjects.map((project) => (
                                <motion.div
                                    layout
                                    initial={{ opacity: 0, scale: 0.9 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    exit={{ opacity: 0, scale: 0.9 }}
                                    transition={{ duration: 0.3 }}
                                    key={project.id}
                                    className="group relative rounded-xl overflow-hidden cursor-pointer bg-[#0F172A] border border-white/5 hover:border-white/20 hover:-translate-y-2 hover:shadow-2xl hover:shadow-black/50 transition-all duration-300"
                                    onClick={() => { setSelectedImage(project); setCurrentImageIndex(0); }}
                                >
                                    <div className="w-full overflow-hidden bg-slate-800/20">
                                        {/* Serve a compressed thumbnail (600px wide WebP) for the grid, with fallback to original */}
                                        <LazyImage
                                            src={thumbUrl(project.image, 600, 75)}
                                            originalSrc={project.image}
                                            alt={project.title}
                                            className="w-full h-auto block transition-transform duration-700 group-hover:scale-105"
                                            onError={(e) => {
                                                e.target.src = 'https://via.placeholder.com/600x450?text=IMAGE+PENDING';
                                                e.target.className = 'w-full h-auto block opacity-10';
                                            }}
                                        />
                                    </div>
                                    <div className="absolute inset-0 bg-gradient-to-t from-slate-900/90 via-slate-900/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                                    <div className="absolute bottom-0 left-0 w-full p-8 translate-y-8 group-hover:translate-y-0 opacity-0 group-hover:opacity-100 transition-all duration-300">
                                        <span className="text-plaiz text-sm font-bold uppercase tracking-wider mb-2 block">{project.category}</span>
                                        <h3 className="text-2xl font-bold text-white mb-2">{project.title}</h3>
                                        {project.description && (
                                            <p className="text-slate-300 text-sm mb-4 line-clamp-2 leading-relaxed">{project.description}</p>
                                        )}
                                        <div className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center text-white">
                                            <ZoomIn size={18} />
                                        </div>
                                    </div>
                                </motion.div>
                            ))}
                        </AnimatePresence>
                    </motion.div>
                )}

                {/* Empty state */}
                {!loading && filteredProjects.length === 0 && (
                    <div className="text-center py-24 text-slate-500">
                        <p className="text-lg">No projects in this category yet.</p>
                    </div>
                )}

                {/* Lightbox Modal */}
                <AnimatePresence>
                    {selectedImage && (() => {
                        const imageList = getImageList(selectedImage);
                        const hasMultiple = imageList.length > 1;
                        return (
                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                className="fixed inset-0 z-[100] flex items-center justify-center bg-[#020617]/95 backdrop-blur-2xl p-4 md:p-12"
                                onClick={() => setSelectedImage(null)}
                            >
                                <button
                                    className="fixed z-[9999] top-6 right-6 md:top-10 md:right-10 text-white/70 hover:text-white bg-white/10 hover:bg-white/20 p-3 rounded-full transition-colors cursor-pointer shadow-xl backdrop-blur-md"
                                    onClick={() => setSelectedImage(null)}
                                >
                                    <X size={24} />
                                </button>

                                <motion.div
                                    initial={{ scale: 0.9, y: 20 }}
                                    animate={{ scale: 1, y: 0 }}
                                    exit={{ scale: 0.9, y: 20 }}
                                    className="relative max-w-6xl w-full max-h-[90vh] overflow-y-auto flex flex-col items-center bg-[#0F172A]/50 p-6 md:p-10 rounded-2xl border border-white/10 custom-scrollbar"
                                    onClick={e => e.stopPropagation()}
                                >
                                    <div className="relative w-full mb-8">
                                        {hasMultiple ? (
                                            <div className="flex items-center gap-4">
                                                <button
                                                    onClick={(e) => { e.stopPropagation(); setCurrentImageIndex(i => i === 0 ? imageList.length - 1 : i - 1); }}
                                                    className="flex-shrink-0 bg-black/50 hover:bg-black p-3 rounded-full text-white backdrop-blur-md transition-all flex items-center shadow-lg"
                                                >
                                                    <ChevronLeft size={24} />
                                                </button>
                                                {/* Full-res in lightbox, no transform */}
                                                <img
                                                    key={currentImageIndex}
                                                    src={imageList[currentImageIndex]}
                                                    alt={`${selectedImage.title} - image ${currentImageIndex + 1}`}
                                                    className="flex-1 min-w-0 max-h-[60vh] w-full object-contain rounded-xl shadow-2xl"
                                                    onError={(e) => {
                                                        e.target.src = 'https://via.placeholder.com/1200x800?text=IMAGE+PENDING';
                                                        e.target.className = 'flex-1 min-w-0 max-h-[60vh] w-full object-contain rounded-xl opacity-20';
                                                    }}
                                                />
                                                <button
                                                    onClick={(e) => { e.stopPropagation(); setCurrentImageIndex(i => i === imageList.length - 1 ? 0 : i + 1); }}
                                                    className="flex-shrink-0 bg-black/50 hover:bg-black p-3 rounded-full text-white backdrop-blur-md transition-all flex items-center shadow-lg"
                                                >
                                                    <ChevronRight size={24} />
                                                </button>
                                            </div>
                                        ) : (
                                            <img
                                                src={imageList[0]}
                                                alt={selectedImage.title}
                                                className="max-h-[60vh] w-full object-contain rounded-xl shadow-2xl mx-auto block"
                                                onError={(e) => {
                                                    e.target.src = 'https://via.placeholder.com/1200x800?text=IMAGE+PENDING';
                                                    e.target.className = 'max-h-[60vh] w-full object-contain rounded-xl opacity-20 mx-auto block';
                                                }}
                                            />
                                        )}
                                    </div>

                                    {hasMultiple && (
                                        <div className="flex gap-2 mb-8">
                                            {imageList.map((_, idx) => (
                                                <button
                                                    key={idx}
                                                    onClick={(e) => { e.stopPropagation(); setCurrentImageIndex(idx); }}
                                                    className={`h-2 rounded-full transition-all ${currentImageIndex === idx ? 'bg-plaiz w-6' : 'w-2 bg-white/30 hover:bg-white/60'}`}
                                                />
                                            ))}
                                        </div>
                                    )}

                                    <div className="text-center">
                                        <h3 className="text-3xl font-bold text-white mb-2">{selectedImage.title}</h3>
                                        <p className="text-plaiz font-medium uppercase tracking-widest mb-4">{selectedImage.category}</p>
                                        <p className="text-slate-300 max-w-2xl mx-auto text-lg leading-relaxed">{selectedImage.description}</p>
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
