import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

const TestimonialsSection = () => {
    const [testimonials, setTestimonials] = useState([]);

    useEffect(() => {
        const fetchTestimonials = async () => {
            try {
                const { data, error } = await supabase
                    .from('testimonials')
                    .select('*')
                    .eq('published', true)
                    .order('order', { ascending: true });

                if (error) {
                    console.error('Supabase error:', error);
                    setTestimonials([]);
                } else if (Array.isArray(data)) {
                    setTestimonials(data.slice(0, 6));
                }
            } catch (err) {
                console.warn('Could not load testimonials:', err);
            }
        };

        fetchTestimonials();
    }, []);

    if (testimonials.length === 0) return null;

    const isSingle = testimonials.length === 1;

    return (
        <section
            className="py-20 lg:py-28 bg-[#050505] border-t border-white/[0.08]"
            id="testimonials"
        >
            <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12">
                <div className="max-w-2xl mb-14">
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#087BFF] mb-3">
                        Client Feedback
                    </p>
                    <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight uppercase">
                        WHAT CLIENTS SAY.
                    </h2>
                </div>

                <div
                    className={
                        isSingle
                            ? 'max-w-3xl'
                            : 'grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-10'
                    }
                >
                    {testimonials.map((t) => (
                        <article
                            key={t.id}
                            className="pt-6 border-t border-white/[0.1] flex flex-col justify-between gap-6"
                        >
                            <div>
                                {t.stars > 0 && (
                                    <div
                                        className="text-xs tracking-[0.22em] text-[#087BFF] mb-4"
                                        aria-label={`${Math.min(t.stars, 5)} out of 5 stars`}
                                    >
                                        {'★'.repeat(Math.min(t.stars, 5))}
                                    </div>
                                )}

                                <p
                                    className={`text-[#C8D5E6] leading-relaxed ${
                                        isSingle ? 'text-lg sm:text-xl' : 'text-base sm:text-lg'
                                    }`}
                                >
                                    “{t.review}”
                                </p>
                            </div>

                            <div className="flex items-center gap-3.5">
                                <div className="w-9 h-9 rounded-full bg-[#071426] border border-white/15 flex items-center justify-center text-xs font-bold text-white shrink-0">
                                    {t.name?.charAt(0).toUpperCase()}
                                </div>
                                <div>
                                    <h3 className="text-sm font-bold text-white leading-tight">
                                        {t.name}
                                    </h3>
                                    {t.role && (
                                        <span className="text-xs text-[#8FA3BF]">{t.role}</span>
                                    )}
                                </div>
                            </div>
                        </article>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default TestimonialsSection;
