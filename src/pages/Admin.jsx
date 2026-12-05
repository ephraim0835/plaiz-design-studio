import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Save, Plus, Trash2, Image as ImageIcon, AlertCircle, X, Eye, EyeOff, Star, MessageSquare, Tag, Edit2, Check } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { STUDIO_CATEGORIES } from '../data/portfolioData';

const Admin = () => {
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [statusText, setStatusText] = useState('');
    const [isAuthenticated, setIsAuthenticated] = useState(() => sessionStorage.getItem('plaiz_auth') === 'true');
    const [password, setPassword] = useState('');
    const [loginError, setLoginError] = useState('');
    const [activeTab, setActiveTab] = useState('portfolio'); // 'portfolio', 'testimonials', 'categories', 'security'
    const [securityData, setSecurityData] = useState({ failedLogins: 0, successLogins: 0, failedAPI: 0, uploads: [] });
    const [headerStatus, setHeaderStatus] = useState({ csp: "Checking...", xFrameOptions: "Checking...", xContentTypeOptions: "Checking..." });
    const [toast, setToast] = useState({ show: false, message: '', type: 'success' }); // { show, message, type: 'success' | 'error' }

    const ADMIN_TOKEN = import.meta.env.VITE_ADMIN_TOKEN || 'plaiz_dev_sec_2026';
    const TEST_ACCESS_PASS = import.meta.env.VITE_ADMIN_PASSWORD || 'plaiz_studio_2026';

    // Testimonials state
    const [testimonials, setTestimonials] = useState([]);
    const [tSaving, setTSaving] = useState(false);
    const [tStatus, setTStatus] = useState('');
    const [deletedTestimonialIds, setDeletedTestimonialIds] = useState([]);
    const [deletedProjectIds, setDeletedProjectIds] = useState([]);

    // Categories state
    const [categories, setCategories] = useState([]);
    const [newCategoryName, setNewCategoryName] = useState('');
    const [catSaving, setCatSaving] = useState(false);

    // Hero Spotlight state (3 slots: [Lead, Secondary Left, Secondary Right])
    const [spotlightIds, setSpotlightIds] = useState([101, 105, 109]);
    const [spotlightSaving, setSpotlightSaving] = useState(false);
    const [adminCategoryFilter, setAdminCategoryFilter] = useState('studio'); // 'studio' | 'all'

    useEffect(() => {
        const loadAllData = async () => {
            try {
                // Fetch from Supabase instead of local API
                const [portRes, testRes, catRes] = await Promise.all([
                    supabase.from('portfolio').select('*').order('id', { ascending: false }),
                    supabase.from('testimonials').select('*').order('id', { ascending: false }),
                    supabase.from('categories').select('*').order('id', { ascending: true })
                ]);

                if (portRes.error) throw portRes.error;
                if (testRes.error) throw testRes.error;

                setProjects(portRes.data || []);
                setTestimonials(testRes.data || []);
                const dbCats = (catRes.data || []).map(c => c.name);
                const mergedCats = Array.from(new Set([...STUDIO_CATEGORIES, ...dbCats]));
                setCategories(mergedCats);

                // Fetch security metrics & Hero Spotlight config from Supabase
                const { data: logs, error: logsError } = await supabase
                    .from('security_logs')
                    .select('*')
                    .order('id', { ascending: false });

                if (!logsError && logs) {
                    const spotlightLog = logs.find(l => l.type === 'hero_spotlight_config');
                    if (Array.isArray(spotlightLog?.details?.spotlightIds) && spotlightLog.details.spotlightIds.length > 0) {
                        setSpotlightIds(spotlightLog.details.spotlightIds.slice(0, 3));
                    }

                    const failedLogins = logs.filter(l => l.type === 'login_fail').length;
                    const successLogins = logs.filter(l => l.type === 'login_success').length;
                    const failedAPI = logs.filter(l => l.type === 'api_fail').length;
                    const uploads = logs.filter(l => l.type.startsWith('upload_') && !l.type.startsWith('hero_')).map(l => ({
                        ...l,
                        filename: l.details?.filename || l.details?.reason || 'unknown',
                        status: l.type === 'upload_accept' ? 'accepted' : 'rejected'
                    }));
                    setSecurityData({ failedLogins, successLogins, failedAPI, uploads });
                }

                // Header status check (simplified for cloud)
                // In production, we assume Vercel provides these if vercel.json is set correctly.
                // We'll try to fetch the headers of the current page as a proxy.
                try {
                    const response = await fetch(window.location.origin, { method: 'HEAD' });
                    setHeaderStatus({
                        csp: response.headers.get('content-security-policy') ? '✔️ OK' : '❌ Missing',
                        xFrameOptions: response.headers.get('x-frame-options') ? '✔️ OK' : '❌ Missing',
                        xContentTypeOptions: response.headers.get('x-content-type-options') ? '✔️ OK' : '❌ Missing'
                    });
                } catch (hErr) {
                    console.warn('Could not verify headers automatically');
                }

            } catch (err) {
                console.error('Error loading admin data:', err);
            } finally {
                setLoading(false);
            }
        };
        loadAllData();
    }, []);

    const handleAdd = () => {
        const newId = projects.length > 0 ? Math.max(...projects.map(p => p.id)) + 1 : 1;
        setProjects([{
            id: newId,
            title: 'New Thumbnail Project',
            category: 'Finance & Trading',
            description: '',
            image: '',
            images: []
        }, ...projects]);
    };

    const handleSetSpotlightSlot = (slotIndex, projectId) => {
        const numericId = Number(projectId);
        setSpotlightIds(prev => {
            const next = [...prev];
            while (next.length < 3) next.push(projects[0]?.id || 101);
            next[slotIndex] = numericId;
            return next;
        });
    };

    const handleSaveSpotlight = async () => {
        setSpotlightSaving(true);
        try {
            const { error } = await supabase.from('security_logs').insert([{
                type: 'hero_spotlight_config',
                details: { spotlightIds: spotlightIds.map(Number) }
            }]);
            if (error) throw error;
            setToast({ show: true, message: 'Hero Spotlight updated on homepage!', type: 'success' });
        } catch (err) {
            setToast({ show: true, message: 'Error saving spotlight: ' + err.message, type: 'error' });
        }
        setSpotlightSaving(false);
        setTimeout(() => setToast(prev => ({ ...prev, show: false })), 4500);
    };

    const handleRemove = (id) => {
        if (window.confirm("Are you sure you want to delete this project? This action cannot be undone.")) {
            setProjects(projects.filter(p => p.id !== id));
            // Track for deletion on save (only real DB rows have numeric IDs)
            if (typeof id === 'number') {
                setDeletedProjectIds(prev => [...prev, id]);
            }
        }
    };

    const handleChange = (id, field, value) => {
        setProjects(projects.map(p => p.id === id ? { ...p, [field]: value } : p));
    };

    const handleImageUpload = (id, files) => {
        if (!files || files.length === 0) return;

        const filesArray = Array.from(files).filter(file => file.type.startsWith('image/'));
        
        if (filesArray.length === 0) {
            setToast({ show: true, message: 'Please select valid image files.', type: 'error' });
            setTimeout(() => setToast(prev => ({ ...prev, show: false })), 4000);
            return;
        }

        let loadedCount = 0;
        const newPreviews = [];
        const newFileObjects = [];

        filesArray.forEach(file => {
            const reader = new FileReader();
            reader.onloadend = () => {
                newPreviews.push(reader.result);
                newFileObjects.push(file);
                loadedCount++;

                if (loadedCount === filesArray.length) {
                    setProjects(prevProjects => prevProjects.map(p => {
                        if (p.id === id) {
                            const updatedPreviews = [...(p.previewImages || []), ...newPreviews];
                            const updatedFiles = [...(p.newFiles || []), ...newFileObjects];

                            // Set cover if none exists
                            let coverImage = p.image;
                            if (!coverImage && updatedPreviews.length > 0) {
                                coverImage = updatedPreviews[0];
                            }

                            return { ...p, previewImages: updatedPreviews, newFiles: updatedFiles, image: coverImage };
                        }
                        return p;
                    }));
                }
            };
            reader.readAsDataURL(file);
        });
    };

    const handleRemoveImage = (id, indexToRemove, isPreview) => {
        setProjects(projects.map(p => {
            if (p.id === id) {
                if (isPreview) {
                    const newPreviews = p.previewImages.filter((_, idx) => idx !== indexToRemove);
                    const newFiles = p.newFiles?.filter((_, idx) => idx !== indexToRemove) || [];

                    // Update cover if the first preview was the cover and it's removed
                    let coverImage = p.image;
                    if (p.previewImages[indexToRemove] === coverImage) {
                        coverImage = p.images?.length > 0 ? p.images[0] : (newPreviews.length > 0 ? newPreviews[0] : '');
                    }

                    return { ...p, previewImages: newPreviews, newFiles: newFiles, image: coverImage };
                } else {
                    const newSavedImages = p.images.filter((_, idx) => idx !== indexToRemove);
                    // If we deleted the primary cover image, we should try to assign a new one
                    let coverImage = p.image;
                    if (p.images[indexToRemove] === coverImage) {
                        coverImage = newSavedImages.length > 0 ? newSavedImages[0] : (p.previewImages?.length > 0 ? p.previewImages[0] : '');
                    }
                    return { ...p, images: newSavedImages, image: coverImage };
                }
            }
            return p;
        }));
    };

    const handleSave = async () => {
        setSaving(true);
        const projectsWithFiles = projects.filter(p => p.newFiles && p.newFiles.length > 0);
        const totalUploads = projectsWithFiles.reduce((sum, p) => sum + (p.newFiles?.length || 0), 0);
        let uploadedCount = 0;

        // Helper: compress image file before upload
        const compressImage = (file) => new Promise((resolve) => {
            const reader = new FileReader();
            reader.onload = (e) => {
                const img = new Image();
                img.onload = () => {
                    const MAX = 1400;
                    let { width, height } = img;
                    if (width > MAX) { height = Math.round(height * MAX / width); width = MAX; }
                    if (height > MAX) { width = Math.round(width * MAX / height); height = MAX; }
                    const canvas = document.createElement('canvas');
                    canvas.width = width; canvas.height = height;
                    canvas.getContext('2d').drawImage(img, 0, 0, width, height);
                    canvas.toBlob((blob) => resolve(new File([blob], file.name, { type: 'image/jpeg' })), 'image/jpeg', 0.82);
                };
                img.onerror = () => resolve(file); // Fallback to original file if loading fails
                img.src = e.target.result;
            };
            reader.onerror = () => resolve(file); // Fallback on reader error
            reader.readAsDataURL(file);
        });

        try {
            const sanitize = (str) => typeof str === 'string' ? str.trim().replace(/[<>]/g, '') : str;

            // Process projects ONE AT A TIME to avoid network timeout
            const updatedProjects = [];
            for (const project of projects) {
                let currentImages = [...(project.images || [])];
                let currentCover = project.image;

                if (project.newFiles && project.newFiles.length > 0) {
                    for (const file of project.newFiles) {
                        uploadedCount++;
                        setStatusText(`Uploading ${uploadedCount}/${totalUploads}...`);

                        const compressed = await compressImage(file);
                        const fileExt = 'jpg';
                        const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`;
                        const filePath = `project-images/${fileName}`;

                        const { error: uploadError } = await supabase.storage
                            .from('portfolio-assets')
                            .upload(filePath, compressed, { cacheControl: '3600', upsert: false });

                        if (uploadError) {
                            console.error('Upload Error:', uploadError);
                            throw new Error(`Upload Failed for "${file.name}": ${uploadError.message}`);
                        }

                        const { data: { publicUrl } } = supabase.storage
                            .from('portfolio-assets')
                            .getPublicUrl(filePath);

                        currentImages.push(publicUrl);
                        if (!currentCover || currentCover.startsWith('data:')) {
                            currentCover = publicUrl;
                        }

                        // Fire-and-forget security log (don't await — keeps things fast)
                        supabase.from('security_logs').insert([{
                            type: 'upload_accept',
                            details: { filename: file.name, path: filePath }
                        }]).then(() => { });
                    }
                }

                if (!currentCover && currentImages.length > 0) currentCover = currentImages[0];

                const { previewImages, newFiles, newImages, ...cleanProject } = project;
                updatedProjects.push({
                    ...cleanProject,
                    title: sanitize(project.title),
                    description: sanitize(project.description),
                    images: currentImages,
                    image: currentCover
                });
            }

            // Delete any projects the user removed locally
            if (deletedProjectIds.length > 0) {
                const { error: delErr } = await supabase
                    .from('portfolio')
                    .delete()
                    .in('id', deletedProjectIds);
                if (delErr) console.error('Delete error:', delErr);
                else setDeletedProjectIds([]);
            }

            // Upsert all remaining projects to Supabase
            const { error } = await supabase.from('portfolio').upsert(updatedProjects);
            if (error) throw error;

            // Reload from source
            const { data } = await supabase.from('portfolio').select('*').order('id', { ascending: false });
            setProjects(data || []);
            setToast({ show: true, message: `Saved! ${totalUploads > 0 ? `${totalUploads} image(s) uploaded.` : 'All changes applied.'}`, type: 'success' });

        } catch (err) {
            console.error(err);
            setToast({ show: true, message: 'Error saving: ' + (err.message || 'Unknown error'), type: 'error' });
        }
        setSaving(false);
        setStatusText('');
        setTimeout(() => setToast(prev => ({ ...prev, show: false })), 6000);
    };

    const handleTSave = async () => {
        setTSaving(true);
        try {
            // Delete testimonials removed locally
            if (deletedTestimonialIds.length > 0) {
                const { error: delErr } = await supabase
                    .from('testimonials')
                    .delete()
                    .in('id', deletedTestimonialIds);
                if (delErr) console.error('Testimonial delete error:', delErr);
                else setDeletedTestimonialIds([]);
            }

            // Upsert remaining testimonials
            if (testimonials.length > 0) {
                const { error } = await supabase
                    .from('testimonials')
                    .upsert(testimonials);
                if (error) throw error;
            }

            const { data } = await supabase.from('testimonials').select('*').order('id', { ascending: false });
            setTestimonials(data || []);
            setDeletedTestimonialIds([]);
            setToast({ show: true, message: 'Testimonials saved successfully!', type: 'success' });
        } catch (err) {
            console.error(err);
            setToast({ show: true, message: 'Error saving testimonials: ' + err.message, type: 'error' });
        }
        setTSaving(false);
        setTimeout(() => setToast(prev => ({ ...prev, show: false })), 5000);
    };

    // Category inline edit state
    const [editingCategory, setEditingCategory] = useState(null); // old name string
    const [editingCategoryValue, setEditingCategoryValue] = useState('');

    const handleAddCategory = async () => {
        const name = newCategoryName.trim();
        if (!name) return;
        if (categories.includes(name)) {
            setToast({ show: true, message: 'That category already exists.', type: 'error' });
            setTimeout(() => setToast(prev => ({ ...prev, show: false })), 4000);
            return;
        }
        setCatSaving(true);
        try {
            const { error } = await supabase.from('categories').insert([{ name }]);
            if (error) throw error;
            setCategories(prev => [...prev, name]);
            setNewCategoryName('');
            setToast({ show: true, message: `Category "${name}" added!`, type: 'success' });
        } catch (err) {
            setToast({ show: true, message: 'Error adding category: ' + err.message, type: 'error' });
        }
        setCatSaving(false);
        setTimeout(() => setToast(prev => ({ ...prev, show: false })), 4000);
    };

    const handleEditCategory = (oldName) => {
        setEditingCategory(oldName);
        setEditingCategoryValue(oldName);
    };

    const handleSaveCategoryEdit = async (oldName) => {
        const newName = editingCategoryValue.trim();
        if (!newName || newName === oldName) {
            setEditingCategory(null);
            setEditingCategoryValue('');
            return;
        }
        if (categories.includes(newName)) {
            setToast({ show: true, message: 'A category with that name already exists.', type: 'error' });
            setTimeout(() => setToast(prev => ({ ...prev, show: false })), 4000);
            return;
        }
        setCatSaving(true);
        try {
            // Update categories table
            const { error: catErr } = await supabase
                .from('categories')
                .update({ name: newName })
                .eq('name', oldName);
            if (catErr) throw catErr;

            // Update portfolio table projects using this category
            const { error: portErr } = await supabase
                .from('portfolio')
                .update({ category: newName })
                .eq('category', oldName);
            if (portErr) console.warn('Could not update portfolio projects category:', portErr);

            // Update local state
            setCategories(prev => prev.map(c => c === oldName ? newName : c));
            setProjects(prev => prev.map(p => p.category === oldName ? { ...p, category: newName } : p));
            setEditingCategory(null);
            setEditingCategoryValue('');
            setToast({ show: true, message: `Category renamed to "${newName}"!`, type: 'success' });
        } catch (err) {
            setToast({ show: true, message: 'Error updating category: ' + err.message, type: 'error' });
        }
        setCatSaving(false);
        setTimeout(() => setToast(prev => ({ ...prev, show: false })), 4000);
    };

    const handleDeleteCategory = async (name) => {
        if (!window.confirm(`Delete category "${name}"? Projects using it will keep their current category value.`)) return;
        setCatSaving(true);
        try {
            const { error } = await supabase.from('categories').delete().eq('name', name);
            if (error) throw error;
            setCategories(prev => prev.filter(c => c !== name));
            setToast({ show: true, message: `Category "${name}" deleted.`, type: 'success' });
        } catch (err) {
            setToast({ show: true, message: 'Error deleting category: ' + err.message, type: 'error' });
        }
        setCatSaving(false);
        setTimeout(() => setToast(prev => ({ ...prev, show: false })), 4000);
    };


    if (loading) return <div className="min-h-screen pt-32 text-center text-white">Loading Dashboard...</div>;

    if (!isAuthenticated) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-[#020617] px-6">
                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="w-full max-w-md bg-[#0F172A] border border-white/10 p-8 rounded-3xl shadow-2xl"
                >
                    <div className="text-center mb-8">
                        <div className="w-16 h-16 bg-plaiz/10 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-plaiz/30">
                            <Save size={32} className="text-plaiz" />
                        </div>
                        <h2 className="text-2xl font-bold text-white">Admin Access</h2>
                        <p className="text-slate-400 mt-2">Enter your password to manage the studio.</p>
                    </div>

                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            if (password === TEST_ACCESS_PASS) {
                                setIsAuthenticated(true);
                                // Report successful login to Supabase
                                supabase.from('security_logs').insert([{
                                    type: 'login_success',
                                    details: { ip: 'authorized' }
                                }]).then(() => { });
                                sessionStorage.setItem('plaiz_auth', 'true');
                            } else {
                                setLoginError('Incorrect password. Please try again.');
                                // Report failed login to Supabase
                                supabase.from('security_logs').insert([{
                                    type: 'login_fail',
                                    details: { ip: 'client-side-vibe' }
                                }]).then(() => { });
                            }
                        }}
                        className="space-y-6"
                    >
                        <div>
                            <input
                                type="password"
                                value={password}
                                onChange={(e) => {
                                    setPassword(e.target.value);
                                    if (loginError) setLoginError('');
                                }}
                                className="w-full bg-[#020617] border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-plaiz transition-colors"
                                placeholder="Enter Access Password"
                                autoFocus
                            />
                            {loginError && <p className="text-red-400 text-xs mt-2">{loginError}</p>}
                        </div>
                        <button
                            type="submit"
                            className="w-full bg-plaiz hover:bg-plaiz-hover text-white py-3 rounded-xl font-bold transition-all shadow-lg shadow-plaiz/20"
                        >
                            Log In
                        </button>
                    </form>
                </motion.div>
            </div>
        );
    }

    return (
        <div className="pt-32 pb-24 min-h-screen bg-[#020617]">
            <div id="admin-panel" className="max-w-5xl mx-auto px-6">
                <div className="flex flex-col md:flex-row md:items-center justify-between mb-12 gap-6">
                    <div>
                        <h1 className="text-4xl font-bold text-white mb-2">Studio Dashboard</h1>
                        <p className="text-slate-400">Manage your portfolio, testimonials, and security.</p>
                    </div>
                </div>

                {/* Tab Navigation */}
                <div className="flex gap-4 mb-8 border-b border-white/10 pb-4 overflow-x-auto">
                    {['portfolio', 'testimonials', 'categories', 'security'].map((tab) => (
                        <button
                            key={tab}
                            onClick={() => setActiveTab(tab)}
                            className={`px-6 py-2 rounded-xl font-medium transition-all capitalize ${activeTab === tab
                                ? 'bg-plaiz text-white shadow-lg shadow-plaiz/20'
                                : 'text-slate-400 hover:text-white hover:bg-white/5'
                                }`}
                        >
                            {tab}
                        </button>
                    ))}
                </div>

                {activeTab === 'portfolio' && (() => {
                    const STUDIO_NICHES = new Set([...STUDIO_CATEGORIES, 'Business', ...categories]);
                    const visibleProjects = adminCategoryFilter === 'studio'
                        ? projects.filter(p => STUDIO_NICHES.has(p.category) || !p.image)
                        : projects;
                    const spotlightSlotLabels = ['Lead Hero (Large Top)', 'Spotlight #2 (Bottom Left)', 'Spotlight #3 (Bottom Right)'];

                    return (
                    <div className="space-y-10">
                        {/* Hero Spotlight Selector */}
                        <div className="bg-[#0F172A] border border-plaiz/30 rounded-2xl p-6">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                                <div>
                                    <h2 className="text-xl font-bold text-white flex items-center gap-2">
                                        <Star size={18} className="text-plaiz fill-plaiz" />
                                        Hero Spotlight Selector
                                    </h2>
                                    <p className="text-slate-400 text-sm mt-1">
                                        Choose which 3 thumbnail projects appear in the homepage hero section.
                                    </p>
                                </div>
                                <button
                                    onClick={handleSaveSpotlight}
                                    disabled={spotlightSaving}
                                    className="inline-flex items-center gap-2 bg-plaiz hover:bg-plaiz-hover text-white px-5 py-2.5 rounded-xl font-medium text-sm transition-all disabled:opacity-50 shrink-0 cursor-pointer"
                                >
                                    <Save size={16} />
                                    {spotlightSaving ? 'Saving...' : 'Save Spotlight'}
                                </button>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                {[0, 1, 2].map((slotIdx) => {
                                    const currentId = spotlightIds[slotIdx];
                                    const matched = projects.find(p => Number(p.id) === Number(currentId));
                                    return (
                                        <div key={slotIdx} className="bg-[#020617] border border-white/10 rounded-xl p-3 space-y-3">
                                            <div className="text-[11px] font-semibold uppercase tracking-wider text-plaiz">
                                                {spotlightSlotLabels[slotIdx]}
                                            </div>
                                            <div className="aspect-video w-full rounded-lg overflow-hidden bg-slate-900 border border-white/10">
                                                {matched?.image ? (
                                                    <img src={matched.image} alt={matched.title} className="w-full h-full object-cover" />
                                                ) : (
                                                    <div className="w-full h-full flex items-center justify-center text-xs text-slate-500">
                                                        No image selected
                                                    </div>
                                                )}
                                            </div>
                                            <select
                                                value={currentId || ''}
                                                onChange={(e) => handleSetSpotlightSlot(slotIdx, e.target.value)}
                                                className="w-full bg-[#0F172A] border border-white/10 rounded-lg px-3 py-2 text-xs text-white focus:border-plaiz outline-none"
                                            >
                                                {projects
                                                    .filter(p => p.image && new Set([...STUDIO_CATEGORIES, 'Business']).has(p.category))
                                                    .map(p => (
                                                        <option key={p.id} value={p.id}>
                                                            [{p.category}] {p.title}
                                                        </option>
                                                    ))}
                                            </select>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>

                        <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 gap-6">
                            <div>
                                <h2 className="text-2xl font-bold text-white mb-2">Portfolio Projects</h2>
                                <div className="flex items-center gap-2 mt-2">
                                    <button
                                        onClick={() => setAdminCategoryFilter('studio')}
                                        className={`px-3 py-1 rounded-lg text-xs font-medium cursor-pointer ${adminCategoryFilter === 'studio' ? 'bg-plaiz text-white' : 'bg-[#0F172A] text-slate-400 hover:text-white'}`}
                                    >
                                        Thumbnail Niches ({projects.filter(p => STUDIO_NICHES.has(p.category) || !p.image).length})
                                    </button>
                                    <button
                                        onClick={() => setAdminCategoryFilter('all')}
                                        className={`px-3 py-1 rounded-lg text-xs font-medium cursor-pointer ${adminCategoryFilter === 'all' ? 'bg-plaiz text-white' : 'bg-[#0F172A] text-slate-400 hover:text-white'}`}
                                    >
                                        All Archive ({projects.length})
                                    </button>
                                </div>
                            </div>
                            <div className="flex items-center gap-4">
                                <button
                                    onClick={handleAdd}
                                    className="flex items-center gap-2 bg-[#0F172A] border border-white/10 hover:border-white/30 text-white px-5 py-2.5 rounded-xl transition-all font-medium text-sm cursor-pointer"
                                >
                                    <Plus size={18} /> Add Project
                                </button>
                                <button
                                    onClick={handleSave}
                                    disabled={saving}
                                    className="flex items-center gap-2 bg-plaiz hover:bg-plaiz-hover text-white px-6 py-2.5 rounded-xl transition-all font-medium text-sm shadow-lg shadow-plaiz/20 disabled:opacity-50 cursor-pointer"
                                >
                                    <Save size={18} /> {saving ? (statusText || 'Saving...') : 'Save Changes'}
                                </button>
                            </div>
                        </div>

                        <div className="space-y-6">
                            {visibleProjects.map((project) => (
                                <motion.div
                                    key={project.id}
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="bg-[#0F172A] border border-white/10 rounded-2xl p-6 flex flex-col md:flex-row gap-8 relative group"
                                >
                                    <button
                                        onClick={() => handleRemove(project.id)}
                                        className="absolute top-4 right-4 text-slate-500 hover:text-red-400 bg-black/20 p-2 rounded-lg opacity-100 transition-all z-10 cursor-pointer"
                                    >
                                        <Trash2 size={18} />
                                    </button>

                                    {/* Image Uploader (16:9 Thumbnails) */}
                                    <div className="w-full md:w-1/3 shrink-0">
                                        <div className="grid grid-cols-1 gap-3 mb-3">
                                            {project.images && project.images.map((imgUrl, idx) => (
                                                <div key={`saved-${idx}`} className={`relative group/thumb border rounded-xl overflow-hidden aspect-video bg-[#020617] ${project.image === imgUrl ? 'border-plaiz ring-1 ring-plaiz' : 'border-white/10'}`}>
                                                    <img
                                                        src={imgUrl}
                                                        alt=""
                                                        className="w-full h-full object-cover"
                                                        onError={(e) => {
                                                            e.target.src = 'https://via.placeholder.com/640x360?text=MISSING+IMAGE';
                                                            e.target.className = 'w-full h-full object-cover opacity-20';
                                                        }}
                                                    />
                                                    <button
                                                        onClick={() => handleRemoveImage(project.id, idx, false)}
                                                        className="absolute top-2 right-2 bg-red-500/80 text-white w-6 h-6 rounded-md opacity-0 group-hover/thumb:opacity-100 transition-opacity flex items-center justify-center cursor-pointer"
                                                    >
                                                        <X size={14} />
                                                    </button>
                                                </div>
                                            ))}
                                            {project.previewImages && project.previewImages.map((imgUrl, idx) => (
                                                <div key={`preview-${idx}`} className={`relative group/thumb border-2 border-dashed border-plaiz/30 rounded-xl overflow-hidden aspect-video bg-[#020617] ${project.image === imgUrl ? 'ring-2 ring-plaiz' : ''}`}>
                                                    <img src={imgUrl} alt="" className="w-full h-full object-cover opacity-50" />
                                                    <div className="absolute inset-0 flex items-center justify-center">
                                                        <span className="text-[10px] bg-plaiz text-white px-2 py-0.5 rounded">PREVIEW</span>
                                                    </div>
                                                    <button
                                                        onClick={() => handleRemoveImage(project.id, idx, true)}
                                                        className="absolute top-2 right-2 bg-red-500/80 text-white w-6 h-6 rounded-md flex items-center justify-center cursor-pointer"
                                                    >
                                                        <X size={14} />
                                                    </button>
                                                </div>
                                            ))}
                                            <label className="relative aspect-video rounded-xl overflow-hidden bg-[#020617] border-2 border-dashed border-white/10 hover:border-plaiz/50 transition-colors cursor-pointer flex flex-col items-center justify-center text-slate-500 hover:text-plaiz gap-1">
                                                <Plus size={22} />
                                                <span className="text-xs">Upload 16:9 Thumbnail</span>
                                                <input type="file" accept="image/*" multiple className="hidden" onChange={(e) => handleImageUpload(project.id, e.target.files)} />
                                            </label>
                                        </div>
                                    </div>

                                    {/* Details */}
                                    <div className="w-full space-y-4">
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pr-8">
                                            <input
                                                value={project.title}
                                                onChange={(e) => handleChange(project.id, 'title', e.target.value)}
                                                className="w-full bg-[#020617] border border-white/10 rounded-xl px-4 py-3 text-white focus:border-plaiz outline-none"
                                                placeholder="Project Title"
                                            />
                                            <select
                                                value={project.category}
                                                onChange={(e) => handleChange(project.id, 'category', e.target.value)}
                                                className="w-full bg-[#020617] border border-white/10 rounded-xl px-4 py-3 text-white focus:border-plaiz outline-none"
                                            >
                                                {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                                            </select>
                                        </div>
                                        <textarea
                                            value={project.description || ''}
                                            onChange={(e) => handleChange(project.id, 'description', e.target.value)}
                                            className="w-full bg-[#020617] border border-white/10 rounded-xl px-4 py-3 text-white focus:border-plaiz outline-none h-24 resize-none"
                                            placeholder="Description"
                                        />

                                        {/* Quick Spotlight Assignment */}
                                        {project.image && (
                                            <div className="flex flex-wrap items-center gap-2 pt-1">
                                                <span className="text-xs text-slate-400 mr-1">Hero Spotlight:</span>
                                                {[0, 1, 2].map((slotIdx) => {
                                                    const isAssigned = Number(spotlightIds[slotIdx]) === Number(project.id);
                                                    const labels = ['Slot #1 (Lead)', 'Slot #2', 'Slot #3'];
                                                    return (
                                                        <button
                                                            key={slotIdx}
                                                            type="button"
                                                            onClick={() => handleSetSpotlightSlot(slotIdx, project.id)}
                                                            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                                                                isAssigned
                                                                    ? 'bg-plaiz text-white'
                                                                    : 'bg-[#020617] text-slate-300 border border-white/10 hover:border-plaiz/60'
                                                            }`}
                                                        >
                                                            {isAssigned ? `✓ ${labels[slotIdx]}` : `Set ${labels[slotIdx]}`}
                                                        </button>
                                                    );
                                                })}
                                            </div>
                                        )}
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    </div>
                    );
                })()}

                {activeTab === 'testimonials' && (
                    <div className="space-y-8">
                        <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-6">
                            <div>
                                <h2 className="text-2xl font-bold text-white mb-2">Client Testimonials</h2>
                                <p className="text-slate-400">Manage feedback from your clients.</p>
                            </div>
                            <div className="flex items-center gap-4">
                                <button
                                    onClick={() => {
                                        const newId = Date.now();
                                        setTestimonials([{ id: newId, name: '', role: '', review: '', stars: 5, published: true }, ...testimonials]);
                                    }}
                                    className="flex items-center gap-2 bg-[#0F172A] border border-white/10 hover:border-white/30 text-white px-5 py-2.5 rounded-xl transition-all font-medium text-sm"
                                >
                                    <Plus size={18} /> Add Testimonial
                                </button>
                                <button
                                    onClick={handleTSave}
                                    disabled={tSaving}
                                    className="flex items-center gap-2 bg-plaiz hover:bg-plaiz-hover text-white px-6 py-2.5 rounded-xl transition-all font-medium text-sm shadow-lg shadow-plaiz/20 disabled:opacity-50"
                                >
                                    <Save size={18} /> {tSaving ? 'Saving...' : 'Save Testimonials'}
                                </button>
                            </div>
                        </div>

                        <div className="space-y-4">
                            {testimonials.map((t) => (
                                <motion.div key={t.id} className="bg-[#0F172A] border border-white/10 rounded-2xl p-6 relative">
                                    <button
                                        onClick={() => {
                                            setTestimonials(testimonials.filter(x => x.id !== t.id));
                                            // Track for deletion on save
                                            if (t.id && typeof t.id === 'number') {
                                                setDeletedTestimonialIds(prev => [...prev, t.id]);
                                            }
                                        }}
                                        className="absolute top-4 right-4 text-slate-500 hover:text-red-400"
                                    >
                                        <Trash2 size={16} />
                                    </button>

                                    <div className="grid grid-cols-2 gap-4 mb-4">
                                        <input
                                            value={t.name}
                                            onChange={e => setTestimonials(testimonials.map(x => x.id === t.id ? { ...x, name: e.target.value } : x))}
                                            className="bg-[#020617] border border-white/10 rounded-xl px-4 py-3 text-white focus:border-plaiz outline-none"
                                            placeholder="Client Name"
                                        />
                                        <input
                                            value={t.role}
                                            onChange={e => setTestimonials(testimonials.map(x => x.id === t.id ? { ...x, role: e.target.value } : x))}
                                            className="bg-[#020617] border border-white/10 rounded-xl px-4 py-3 text-white focus:border-plaiz outline-none"
                                            placeholder="Client Role / Company"
                                        />
                                    </div>

                                    <div className="flex items-center gap-4 mb-4">
                                        <div className="flex-1 flex gap-2 items-center bg-[#020617] border border-white/10 rounded-xl px-4 py-2">
                                            <Star size={16} className="text-yellow-400" />
                                            <select
                                                value={t.stars || 5}
                                                onChange={e => setTestimonials(testimonials.map(x => x.id === t.id ? { ...x, stars: parseInt(e.target.value) } : x))}
                                                className="bg-transparent text-white outline-none w-full"
                                            >
                                                {[5, 4, 3, 2, 1].map(s => <option key={s} value={s}>{s} Stars</option>)}
                                            </select>
                                        </div>
                                        <div className="flex items-center gap-2 text-slate-400 text-sm">
                                            <input
                                                type="checkbox"
                                                checked={t.published !== false}
                                                onChange={e => setTestimonials(testimonials.map(x => x.id === t.id ? { ...x, published: e.target.checked } : x))}
                                                className="accent-plaiz"
                                            /> Public
                                        </div>
                                    </div>
                                    <textarea
                                        value={t.review}
                                        onChange={e => setTestimonials(testimonials.map(x => x.id === t.id ? { ...x, review: e.target.value } : x))}
                                        className="w-full bg-[#020617] border border-white/10 rounded-xl px-4 py-2 text-white h-24 resize-none"
                                        placeholder="Review"
                                    />
                                </motion.div>
                            ))}
                        </div>
                    </div>
                )}

                {activeTab === 'categories' && (
                    <div className="space-y-8">
                        <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-6">
                            <div>
                                <h2 className="text-2xl font-bold text-white mb-2">Portfolio Categories</h2>
                                <p className="text-slate-400">Manage the categories used to filter your work.</p>
                            </div>
                        </div>

                        {/* Add new category */}
                        <div className="bg-[#0F172A] border border-white/10 rounded-2xl p-6">
                            <h3 className="text-white font-semibold mb-4 flex items-center gap-2"><Tag size={16} className="text-plaiz" /> Add New Category</h3>
                            <div className="flex gap-3">
                                <input
                                    value={newCategoryName}
                                    onChange={e => setNewCategoryName(e.target.value)}
                                    onKeyDown={e => e.key === 'Enter' && handleAddCategory()}
                                    className="flex-1 bg-[#020617] border border-white/10 rounded-xl px-4 py-3 text-white focus:border-plaiz outline-none placeholder-slate-500"
                                    placeholder="e.g. Motion Graphics"
                                />
                                <button
                                    onClick={handleAddCategory}
                                    disabled={catSaving || !newCategoryName.trim()}
                                    className="flex items-center gap-2 bg-plaiz hover:bg-plaiz-hover disabled:opacity-50 text-white px-6 py-3 rounded-xl font-medium text-sm transition-all shadow-lg shadow-plaiz/20"
                                >
                                    <Plus size={18} /> Add
                                </button>
                            </div>
                        </div>

                        {/* Existing categories */}
                        <div className="bg-[#0F172A] border border-white/10 rounded-2xl p-6">
                            <h3 className="text-white font-semibold mb-4">Existing Categories <span className="text-slate-500 text-sm font-normal">({categories.length})</span></h3>
                            {categories.length === 0 ? (
                                <p className="text-slate-500 italic text-sm">No categories yet. Add one above.</p>
                            ) : (
                                <div className="space-y-3">
                                    {categories.map((cat) => (
                                        <motion.div
                                            key={cat}
                                            initial={{ opacity: 0, x: -10 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            exit={{ opacity: 0, x: 10 }}
                                            className="flex items-center justify-between bg-[#020617] border border-white/5 rounded-xl px-5 py-3.5 group"
                                        >
                                            {editingCategory === cat ? (
                                                <div className="flex items-center gap-2 flex-1 mr-3">
                                                    <div className="w-2 h-2 rounded-full bg-plaiz/60 shrink-0" />
                                                    <input
                                                        type="text"
                                                        value={editingCategoryValue}
                                                        onChange={(e) => setEditingCategoryValue(e.target.value)}
                                                        onKeyDown={(e) => {
                                                            if (e.key === 'Enter') handleSaveCategoryEdit(cat);
                                                            if (e.key === 'Escape') {
                                                                setEditingCategory(null);
                                                                setEditingCategoryValue('');
                                                            }
                                                        }}
                                                        autoFocus
                                                        className="flex-1 bg-[#0F172A] border border-plaiz rounded-lg px-3 py-1 text-white text-sm outline-none"
                                                    />
                                                </div>
                                            ) : (
                                                <div className="flex items-center gap-3">
                                                    <div className="w-2 h-2 rounded-full bg-plaiz/60" />
                                                    <span className="text-white font-medium">{cat}</span>
                                                </div>
                                            )}

                                            <div className="flex items-center gap-1">
                                                {editingCategory === cat ? (
                                                    <>
                                                        <button
                                                            onClick={() => handleSaveCategoryEdit(cat)}
                                                            disabled={catSaving}
                                                            className="text-green-400 hover:text-green-300 transition-colors p-1.5 rounded-lg hover:bg-green-400/10"
                                                            title="Save changes"
                                                        >
                                                            <Check size={16} />
                                                        </button>
                                                        <button
                                                            onClick={() => {
                                                                setEditingCategory(null);
                                                                setEditingCategoryValue('');
                                                            }}
                                                            className="text-slate-500 hover:text-white transition-colors p-1.5 rounded-lg hover:bg-white/10"
                                                            title="Cancel"
                                                        >
                                                            <X size={16} />
                                                        </button>
                                                    </>
                                                ) : (
                                                    <>
                                                        <button
                                                            onClick={() => handleEditCategory(cat)}
                                                            className="text-slate-600 hover:text-plaiz transition-colors p-1.5 rounded-lg hover:bg-plaiz/10 opacity-0 group-hover:opacity-100"
                                                            title="Edit category"
                                                        >
                                                            <Edit2 size={16} />
                                                        </button>
                                                        <button
                                                            onClick={() => handleDeleteCategory(cat)}
                                                            className="text-slate-600 hover:text-red-400 transition-colors p-1.5 rounded-lg hover:bg-red-400/10 opacity-0 group-hover:opacity-100"
                                                            title="Delete category"
                                                        >
                                                            <Trash2 size={16} />
                                                        </button>
                                                    </>
                                                )}
                                            </div>
                                        </motion.div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {activeTab === 'security' && (
                    <div className="space-y-8">
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                            <div className="bg-[#0F172A] border border-white/10 p-6 rounded-3xl">
                                <p className="text-slate-400 text-sm mb-1">Total Logins</p>
                                <p className="text-3xl font-bold text-green-400">{securityData.successLogins + securityData.failedLogins}</p>
                                <div className="flex gap-2 text-[10px] mt-2">
                                    <span className="text-green-400">Success: {securityData.successLogins}</span>
                                    <span className="text-red-400">Failed: {securityData.failedLogins}</span>
                                </div>
                            </div>
                            <div className="bg-[#0F172A] border border-white/10 p-6 rounded-3xl">
                                <p className="text-slate-400 text-sm mb-1">Unauthorized API</p>
                                <p className="text-3xl font-bold text-orange-400">{securityData.failedAPI}</p>
                            </div>
                            <div className="bg-[#0F172A] border border-white/10 p-6 rounded-3xl col-span-1 md:col-span-2">
                                <p className="text-slate-400 text-sm mb-2">Security Headers</p>
                                <div className="space-y-1">
                                    <div className="flex justify-between text-xs">
                                        <span className="text-slate-300">CSP:</span>
                                        <span className={`${headerStatus.csp?.includes('✔️') ? 'text-green-400' : 'text-red-400'} font-mono`}>{headerStatus.csp}</span>
                                    </div>
                                    <div className="flex justify-between text-xs">
                                        <span className="text-slate-300">Frame Protection:</span>
                                        <span className={`${headerStatus.xFrameOptions?.includes('✔️') ? 'text-green-400' : 'text-red-400'} font-mono`}>{headerStatus.xFrameOptions}</span>
                                    </div>
                                    <div className="flex justify-between text-xs">
                                        <span className="text-slate-300">MIME Sniffing:</span>
                                        <span className={`${headerStatus.xContentTypeOptions?.includes('✔️') ? 'text-green-400' : 'text-red-400'} font-mono`}>{headerStatus.xContentTypeOptions}</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="bg-[#0F172A] border border-white/10 rounded-3xl p-8">
                            <h2 className="text-2xl font-bold text-white mb-6">Recent Upload Activity</h2>
                            <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2">
                                {!securityData.uploads || securityData.uploads.length === 0 ? (
                                    <p className="text-slate-500 italic">No recent events logged.</p>
                                ) : (
                                    securityData.uploads.map((log, idx) => (
                                        <div key={idx} className="flex items-center justify-between p-4 bg-[#020617] border border-white/5 rounded-2xl">
                                            <div className="flex items-center gap-4">
                                                <div className={`w-2 h-2 rounded-full ${log.type === 'upload_accept' ? 'bg-green-400' : 'bg-red-400'}`} />
                                                <div>
                                                    <p className="text-white text-sm font-medium">{log.filename || 'Unknown Object'}</p>
                                                    <p className="text-slate-500 text-[10px]">{log.timestamp ? new Date(log.timestamp).toLocaleString() : 'Recent'} • {log.details?.size || 'N/A'}</p>
                                                </div>
                                            </div>
                                            <span className={`text-[10px] px-2 py-1 rounded-full ${log.type === 'upload_accept' ? 'bg-green-400/10 text-green-400' : 'bg-red-400/10 text-red-400'}`}>
                                                {log.type === 'upload_accept' ? 'Accepted' : 'Rejected'}
                                            </span>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* Toast Notification */}
            <AnimatePresence>
                {toast.show && (
                    <motion.div
                        initial={{ opacity: 0, y: 50, scale: 0.9 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 20, scale: 0.9 }}
                        className={`fixed bottom-8 left-1/2 -translate-x-1/2 z-[200] flex items-center gap-3 px-6 py-4 rounded-2xl shadow-2xl border backdrop-blur-xl ${toast.type === 'success'
                            ? 'bg-green-500/20 border-green-500/50 text-green-400'
                            : 'bg-red-500/20 border-red-500/50 text-red-100'
                            }`}
                    >
                        {toast.type === 'success' ? <Save size={20} /> : <AlertCircle size={20} />}
                        <span className="font-medium">{toast.message}</span>
                        <button onClick={() => setToast({ ...toast, show: false })} className="ml-2 hover:opacity-70">
                            <X size={16} />
                        </button>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default Admin;
