import { motion } from 'framer-motion';
import { Palette, Share2, Youtube, Megaphone, Image } from 'lucide-react';

const AboutSection = () => {
    const features = [
        {
            icon: <Palette className="w-8 h-8 text-plaiz" />,
            title: 'Brand Identity',
            description: 'Create a recognizable and professional visual presence.'
        },
        {
            icon: <Share2 className="w-8 h-8 text-blue-400" />,
            title: 'Social Media Design',
            description: 'Turn content, ideas, and messages into visuals that capture attention.'
        },
        {
            icon: <Youtube className="w-8 h-8 text-red-500" />,
            title: 'YouTube Thumbnail Design',
            description: 'Help creators make their videos stand out before viewers even press play.'
        },
        {
            icon: <Megaphone className="w-8 h-8 text-amber-500" />,
            title: 'Promotional Design',
            description: 'Help businesses present products, services, offers, and events in a way that gets noticed.'
        },
        {
            icon: <Image className="w-8 h-8 text-emerald-400" />,
            title: 'Posters & Digital Graphics',
            description: 'Turn information and ideas into clear, memorable visual communication.'
        }
    ];

    return (
        <section className="py-24 relative overflow-hidden" id="about">
            <div className="max-w-7xl mx-auto px-6 md:px-12 relative z-10">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">

                    {/* Story Side */}
                    <motion.div
                        initial={{ opacity: 0, x: -30 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true, margin: "-100px" }}
                        transition={{ duration: 0.8 }}
                    >
                        <h2 className="text-4xl md:text-5xl font-extrabold text-white mb-6">
                            More Than Just A <span className="text-transparent bg-clip-text bg-gradient-to-r from-plaiz to-blue-400">Design Studio</span>
                        </h2>
                        <p className="text-lg text-slate-300 mb-6 leading-relaxed">
                            Plaiz turns ideas into purposeful visual designs that help brands, businesses, creators, and organizations make stronger first impressions, communicate clearly, and get noticed.
                        </p>
                        <p className="text-lg text-slate-300 leading-relaxed mb-8">
                            When you hire Plaiz, you aren't simply paying for a graphic. You are investing in professional visual communication that helps you present your brand, business, content, or ideas more effectively.
                        </p>

                        <div className="flex items-center gap-4">
                            <div className="flex -space-x-4">
                                {['/clients/novelty.png', '/clients/zem.png', '/clients/hamdaway.png'].map((src, i) => (
                                    <div key={i} className="w-12 h-12 rounded-full border-2 border-[#020617] bg-white flex items-center justify-center relative overflow-hidden">
                                        <img src={src} alt="Client logo" className="w-full h-full object-contain p-1.5" />
                                    </div>
                                ))}
                            </div>
                            <div className="text-sm">
                                <p className="text-white font-semibold">Trusted by students, small businesses, and growing brands</p>
                                <div className="flex text-amber-400 text-xs">★★★★★</div>
                            </div>
                        </div>
                    </motion.div>

                    {/* Features Side */}
                    <div className="grid grid-cols-1 gap-6">
                        {features.map((feature, index) => (
                            <motion.div
                                key={feature.title}
                                initial={{ opacity: 0, y: 30 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true, margin: "-50px" }}
                                transition={{ duration: 0.6, delay: index * 0.2 }}
                                className="bg-[#0F172A]/80 p-8 rounded-xl hover:bg-[#0F172A] hover:-translate-y-1 hover:shadow-2xl hover:shadow-black/50 transition-all duration-300 border border-white/5 hover:border-white/20"
                            >
                                <div className="flex items-start gap-6">
                                    <div className="p-4 rounded-xl bg-white/5 border border-white/10 shrink-0">
                                        {feature.icon}
                                    </div>
                                    <div>
                                        <h3 className="text-xl font-bold text-white mb-2">{feature.title}</h3>
                                        <p className="text-slate-400 leading-relaxed">{feature.description}</p>
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </div>

                </div>
            </div>
        </section>
    );
};

export default AboutSection;
