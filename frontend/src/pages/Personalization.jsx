// src/pages/Personalization.jsx
import React, { useState, useContext, useEffect, useRef } from 'react';
import { ShopContext } from '../context/ShopContext';
import { CartContext } from '../context/CartContext';
import Title from '../components/Title';
import axios from 'axios';
import { toast } from 'react-toastify';
import { assets } from '../assets/frontend_assets/assets';
import { useTranslation } from 'react-i18next';
import ProductItem from '../components/ProductItem';

const Personalization = () => {
    const { t, i18n } = useTranslation();
    const { backendUrl, token, currency } = useContext(ShopContext);
    const { addToCart } = useContext(CartContext);

    const [profiles, setProfiles] = useState([]);
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [loadingStep, setLoadingStep] = useState(0);
    const [selectedRecommendation, setSelectedRecommendation] = useState(null);

    // Form States
    const [profileName, setProfileName] = useState('');
    const [profileType, setProfileType] = useState('Me');
    const [gender, setGender] = useState('Male');
    const [ageGroup, setAgeGroup] = useState('18-25');
    const [height, setHeight] = useState('');
    const [weight, setWeight] = useState('');
    const [preferredSize, setPreferredSize] = useState('');
    const [stylePreference, setStylePreference] = useState('');
    const [occasion, setOccasion] = useState('');
    const [budgetRange, setBudgetRange] = useState('');
    const [image, setImage] = useState(null);
    const [imagePreview, setImagePreview] = useState(null);

    const fileInputRef = useRef(null);
    const recommendationRef = useRef(null);

    const loadingSteps = [
        "🔍 Scanning features...",
        "🎨 Matching skin palette...",
        "✨ AI Stylist is thinking...",
        "👗 Finalizing your picks..."
    ];

    const COLOR_MAP = {
        "white": "#FFFFFF", "beige": "#F5F5DC", "pastel pink": "#FFD1DC",
        "sky blue": "#87CEEB", "mint green": "#98FF98", "olive": "#808000",
        "mustard": "#FFDB58", "teal": "#008080", "peach": "#FFDAB9",
        "navy blue": "#000080", "navy": "#000080", "black": "#000000",
        "dark brown": "#654321", "deep red": "#850101", "charcoal": "#36454F",
        "forest green": "#228B22", "yellow": "#FFFF00", "maroon": "#800000"
    };

    useEffect(() => {
        let interval;
        if (isLoading) {
            setLoadingStep(0);
            interval = setInterval(() => {
                setLoadingStep(prev => (prev < loadingSteps.length - 1 ? prev + 1 : prev));
            }, 1000);
        }
        return () => clearInterval(interval);
    }, [isLoading]);

    const fetchProfiles = async () => {
        try {
            const userId = token ? 'me' : 'guest';
            const response = await axios.post(`${backendUrl}/api/profile/list`, { userId }, { headers: { token } });
            if (response.data.success) {
                setProfiles(response.data.profiles);
            }
        } catch (error) {
            console.error("Fetch Profiles Error:", error);
        }
    };

    useEffect(() => {
        fetchProfiles();
    }, [token, backendUrl]);

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setImage(file);
            const reader = new FileReader();
            reader.onloadend = () => setImagePreview(reader.result);
            reader.readAsDataURL(file);
        }
    };

    const getRecommendations = async (profileData) => {
        setIsLoading(true);
        try {
            const res = await axios.post(`${backendUrl}/api/recommendation/personalized`, profileData, {
                headers: {
                    'Accept-Language': i18n.language,
                    token
                }
            });
            if (res.data.success) {
                const recommendationData = {
                    ...res.data.data,
                    profileName: profileData.name
                };
                setSelectedRecommendation(recommendationData);

                // Dispatch event for AI Assistant
                window.dispatchEvent(new CustomEvent('ai-style-update', {
                    detail: {
                        message: `I just updated my style profile for ${profileData.name}. Can you explain these suggestions?`,
                        recommendations: recommendationData
                    }
                }));

                setTimeout(() => recommendationRef.current?.scrollIntoView({ behavior: 'smooth' }), 300);
            } else {
                toast.error(res.data.message || "Failed to get suggestions");
            }
        } catch (error) {
            toast.error("Failed to get suggestions. Please try again.");
        } finally {
            setIsLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!image || !profileName) {
            toast.error("Profile name and photo are required");
            return;
        }

        setIsLoading(true);
        try {
            const formData = new FormData();
            formData.append('profileName', profileName);
            formData.append('height', height || "170");
            formData.append('weight', weight || "70");
            formData.append('image', image);
            formData.append('userId', 'me');

            // Set a timeout for the analyze call to prevent infinite hanging
            const analysisPromise = axios.post(`${backendUrl}/api/personalization/analyze`, formData, {
                headers: { 'Content-Type': 'multipart/form-data', token }
            });

            // If it takes more than 15 seconds, we might want to inform the user
            const response = await analysisPromise;

            if (response.data.success) {
                const analysis = response.data.analysis;

                const profilePayload = {
                    userId: 'me',
                    name: profileName,
                    profileType,
                    gender,
                    ageGroup,
                    height: height || "170",
                    weight: weight || "70",
                    bodyType: analysis.bodyType,
                    skinTone: analysis.skinTone,
                    preferredSize,
                    stylePreference,
                    occasion,
                    budgetRange,
                    image: analysis.imageUrl
                };

                const saveRes = await axios.post(`${backendUrl}/api/profile/add`, profilePayload, { headers: { token } });

                if (saveRes.data.success) {
                    toast.success("Vision Profile Activated! ✨");
                    setIsFormOpen(false);
                    fetchProfiles();
                    // Auto-load recommendations
                    await getRecommendations(profilePayload);
                }
            } else {
                toast.error(response.data.message || "Analysis failed");
            }
        } catch (error) {
            console.error("Submit error:", error);
            toast.error("Process failed. Ensure your photo is clear or try again.");
        } finally {
            setIsLoading(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Delete this profile?")) return;
        try {
            const res = await axios.post(`${backendUrl}/api/profile/delete`, { profileId: id }, { headers: { token } });
            if (res.data.success) {
                setProfiles(prev => prev.filter(p => p._id !== id));
                toast.success("Profile removed");
                if (selectedRecommendation?.profileName === profiles.find(p => p._id === id)?.name) {
                    setSelectedRecommendation(null);
                }
            }
        } catch (e) {
            toast.error("Delete failed");
        }
    };

    return (
        <div className="px-4 sm:px-[5vw] md:px-[7vw] py-10 min-h-screen bg-[#fafafa]">
            <div className="flex flex-col md:flex-row justify-between items-center mb-16 gap-6">
                <div>
                    <Title text1={"AI"} text2={"STYLING HUB"} />
                    <p className='text-gray-400 text-xs sm:text-sm mt-2 font-medium tracking-tight'>Hyper-personalized fashion mapping for your unique identity.</p>
                </div>
                <button
                    onClick={() => setIsFormOpen(!isFormOpen)}
                    className="bg-black text-white px-10 py-4 rounded-full font-bold shadow-2xl hover:scale-105 active:scale-95 transition-all text-[10px] uppercase tracking-widest whitespace-nowrap"
                >
                    {isFormOpen ? "Close Styling Form" : "Create New Profile"}
                </button>
            </div>

            {/* Smart Form */}
            {isFormOpen && (
                <div className="max-w-4xl mx-auto bg-white p-8 sm:p-12 rounded-[3.5rem] shadow-xl border border-gray-50 animate-fadeInUp mb-20 relative overflow-hidden group">
                    <div className='absolute top-0 right-0 p-12 opacity-5 pointer-events-none'>
                        <span className='text-8xl'>🧥</span>
                    </div>
                    <form onSubmit={handleSubmit} className="space-y-10 relative z-10">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                            {/* Profile Identity */}
                            <div className='space-y-4'>
                                <label className='text-[10px] font-black uppercase tracking-[0.2em] text-gray-400'>1. Identity mapping</label>
                                <div className='flex gap-2 p-1 bg-gray-50 rounded-2xl'>
                                    {['Me', 'Friend', 'Family'].map(type => (
                                        <button
                                            key={type} type="button"
                                            onClick={() => setProfileType(type)}
                                            className={`flex-1 py-3 rounded-xl transition-all font-black text-[10px] uppercase tracking-widest ${profileType === type ? 'bg-white text-black shadow-md' : 'text-gray-400 hover:text-gray-600'}`}
                                        >
                                            {type}
                                        </button>
                                    ))}
                                </div>
                                <input
                                    type="text" required placeholder="Who is this for? (e.g. My Style)"
                                    value={profileName} onChange={e => setProfileName(e.target.value)}
                                    className='w-full border-2 border-gray-50 p-4 rounded-2xl outline-none focus:border-black transition font-bold text-sm'
                                />
                            </div>

                            {/* Required Tags */}
                            <div className='space-y-4'>
                                <label className='text-[10px] font-black uppercase tracking-[0.2em] text-gray-400'>2. Core Metrics</label>
                                <div className='grid grid-cols-2 gap-4'>
                                    <select value={gender} onChange={e => setGender(e.target.value)} className='border-2 border-gray-50 p-4 rounded-2xl outline-none font-bold text-xs uppercase tracking-widest'>
                                        <option value="Male">Male</option>
                                        <option value="Female">Female</option>
                                        <option value="Unisex">Unisex</option>
                                    </select>
                                    <select value={ageGroup} onChange={e => setAgeGroup(e.target.value)} className='border-2 border-gray-50 p-4 rounded-2xl outline-none font-bold text-xs uppercase tracking-widest'>
                                        <option value="18-25">18 - 25</option>
                                        <option value="25-40">25 - 40</option>
                                        <option value="40-60">40+</option>
                                    </select>
                                </div>
                            </div>

                            {/* Optional Details */}
                            <div className='space-y-4'>
                                <label className='text-[10px] font-black uppercase tracking-[0.2em] text-gray-400'>3. Style DNA (Optional)</label>
                                <div className='grid grid-cols-2 gap-4'>
                                    <input type="text" placeholder="Size (e.g. XL)" value={preferredSize} onChange={e => setPreferredSize(e.target.value)} className='border-2 border-gray-50 p-4 rounded-2xl outline-none text-xs font-bold uppercase tracking-widest' />
                                    <select value={stylePreference} onChange={e => setStylePreference(e.target.value)} className='border-2 border-gray-50 p-4 rounded-2xl outline-none text-[10px] font-black uppercase tracking-widest'>
                                        <option value="">Style: Any</option>
                                        <option value="Casual">Casual</option>
                                        <option value="Formal">Formal</option>
                                        <option value="Streetwear">Streetwear</option>
                                        <option value="Ethnic">Ethnic</option>
                                    </select>
                                    <select value={occasion} onChange={e => setOccasion(e.target.value)} className='border-2 border-gray-50 p-4 rounded-2xl outline-none text-[10px] font-black uppercase tracking-widest'>
                                        <option value="">Occasion: Any</option>
                                        <option value="Office">Office</option>
                                        <option value="Party">Party</option>
                                        <option value="Daily">Daily Wear</option>
                                    </select>
                                    <select value={budgetRange} onChange={e => setBudgetRange(e.target.value)} className='border-2 border-gray-50 p-4 rounded-2xl outline-none text-[10px] font-black uppercase tracking-widest'>
                                        <option value="">Budget: Any</option>
                                        <option value="0-1000">Under ₹1000</option>
                                        <option value="1000-3000">₹1000 - ₹3000</option>
                                        <option value="3000-10000">Premium</option>
                                    </select>
                                </div>
                            </div>

                            {/* Image Upload */}
                            <div className='space-y-4'>
                                <label className='text-[10px] font-black uppercase tracking-[0.2em] text-gray-400'>4. Visual Analysis</label>
                                <div
                                    onClick={() => fileInputRef.current.click()}
                                    className='border-4 border-dashed border-gray-50 rounded-[2rem] h-44 flex flex-col items-center justify-center cursor-pointer hover:bg-gray-50 transition relative overflow-hidden'
                                >
                                    {imagePreview ? (
                                        <img src={imagePreview} className='w-full h-full object-cover' alt="" />
                                    ) : (
                                        <div className='text-center'>
                                            <span className='text-3xl mb-2 block'>📸</span>
                                            <p className='text-[10px] font-black text-gray-300 uppercase tracking-widest'>Upload Photo</p>
                                        </div>
                                    )}
                                    <input type="file" ref={fileInputRef} hidden onChange={handleImageChange} accept="image/*" />
                                </div>
                            </div>
                        </div>

                        <button
                            type="submit" disabled={isLoading}
                            className='w-full bg-black text-white py-6 rounded-[2rem] font-black text-xs uppercase tracking-[0.3em] hover:scale-[1.01] active:scale-95 transition-all shadow-2xl shadow-black/20 disabled:bg-gray-400'
                        >
                            {isLoading ? "Consulting AI Stylist..." : "Generate Intelligent Recommendations"}
                        </button>
                    </form>
                </div>
            )}

            {/* Recommendations Output */}
            {selectedRecommendation && (
                <div ref={recommendationRef} className='bg-white p-8 sm:p-12 md:p-16 rounded-[4rem] shadow-2xl border border-gray-50 mb-24 animate-fadeInUp relative overflow-hidden'>
                    <div className='absolute -top-10 -right-10 w-64 h-64 bg-rose-50 rounded-full blur-[100px] opacity-50'></div>

                    <div className='flex flex-col sm:flex-row justify-between items-start mb-16 border-b border-gray-50 pb-10 relative z-10'>
                        <div>
                            <p className='text-rose-500 font-black text-[10px] uppercase tracking-[0.2em] mb-3'>MAPPING FOR {selectedRecommendation.profileName}</p>
                            <h2 className='text-3xl md:text-5xl font-light text-gray-900 tracking-tighter'>Curated <span className='font-bold italic'>Style Vision</span></h2>
                        </div>
                        <button onClick={() => setSelectedRecommendation(null)} className='mt-4 sm:mt-0 p-4 bg-gray-50 rounded-full hover:bg-gray-100 text-gray-400 transition-colors'>
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M6 18L18 6M6 6l12 12"></path></svg>
                        </button>
                    </div>

                    <div className='grid grid-cols-1 lg:grid-cols-2 gap-16 mb-20 relative z-10'>
                        <div className='bg-rose-50/20 p-10 rounded-[2.5rem] border border-rose-100/50 flex flex-col justify-center'>
                            <p className='text-xl md:text-2xl text-gray-800 leading-relaxed font-light italic'>
                                "{selectedRecommendation.message}"
                            </p>
                        </div>
                        <div className='space-y-12'>
                            <div>
                                <p className='text-[10px] font-black text-gray-300 uppercase tracking-[0.2em] mb-6'>Tone Alignment</p>
                                <div className='flex flex-wrap gap-4'>
                                    {selectedRecommendation.colors.map(c => (
                                        <div key={c} className='flex items-center gap-3 bg-white py-3 px-5 rounded-full border border-gray-100 shadow-sm transition-all hover:scale-105'>
                                            <div className='w-4 h-4 rounded-full shadow-inner' style={{ backgroundColor: COLOR_MAP[c.toLowerCase()] || '#808080' }}></div>
                                            <span className='text-[10px] font-black uppercase tracking-widest text-gray-700'>{c}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                            <div className='grid grid-cols-2 gap-10'>
                                <div className='space-y-4'>
                                    <p className='text-[10px] font-black text-gray-300 uppercase tracking-[0.2em]'>Geometry</p>
                                    <div className='flex flex-wrap gap-2'>
                                        {selectedRecommendation.fits.map(f => (
                                            <span key={f} className='bg-gray-100 px-4 py-2 rounded-xl text-[10px] font-black uppercase text-gray-600 tracking-widest'>{f}</span>
                                        ))}
                                    </div>
                                </div>
                                <div className='space-y-4'>
                                    <p className='text-[10px] font-black text-gray-300 uppercase tracking-[0.2em]'>Aesthetic</p>
                                    <div className='flex flex-wrap gap-2'>
                                        {selectedRecommendation.styles.map(s => (
                                            <span key={s} className='bg-black text-white px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest'>#{s}</span>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* MAPPED PIECES GRID (Consistent with Home Page) */}
                    <div className='mt-20 pt-20 border-t border-gray-50 relative z-10'>
                        <div className='flex items-center gap-6 mb-16'>
                            <h3 className='text-3xl font-black tracking-tighter'>MAPPED PIECES</h3>
                            <div className='h-[2px] flex-1 bg-gray-50'></div>
                            <span className='text-[10px] font-black text-rose-500 uppercase tracking-[0.3em]'>AI Vision Selection</span>
                        </div>

                        {selectedRecommendation.suggestedProducts && selectedRecommendation.suggestedProducts.length > 0 ? (
                            <div className='grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-x-10 gap-y-16'>
                                {selectedRecommendation.suggestedProducts.map((item, index) => (
                                    <div key={index} className='group flex flex-col h-full'>
                                        <div className='relative flex-1'>
                                            <ProductItem
                                                name={item.name}
                                                id={item._id}
                                                price={item.price}
                                                image={item.images}
                                            />
                                            <div className='absolute top-4 right-4'>
                                                <span className='bg-white/90 backdrop-blur px-2 py-1 rounded text-[8px] font-black uppercase tracking-widest shadow-sm'>
                                                    {selectedRecommendation.fallback ? "Smart Pick" : "AI Match"}
                                                </span>
                                            </div>
                                        </div>
                                        <button
                                            onClick={() => addToCart(item._id, item.sizes?.[0] || 'M')}
                                            className='mt-6 w-full bg-black text-white py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-rose-600 transition-all shadow-xl shadow-black/5 flex items-center justify-center gap-2 group/btn translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 duration-300'
                                        >
                                            Quick Add
                                            <span className='bg-white/20 px-2 py-0.5 rounded'>{currency}{item.price}</span>
                                        </button>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className='py-20 text-center bg-gray-50 rounded-[3rem] border border-dashed border-gray-200'>
                                <p className='text-gray-400 font-bold text-xs uppercase tracking-widest'>We couldn’t find exact matches, but here are some great picks for you 👇</p>
                                <p className='text-gray-300 text-[10px] mt-2'>Try updating your style profile or occasion.</p>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* Profile List */}
            <div className='space-y-12'>
                <div className='flex items-center gap-6'>
                    <h1 className='text-3xl font-black tracking-tighter'>STYLE ARCHIVE</h1>
                    <div className='h-[2px] flex-1 bg-gray-50'></div>
                    <p className='text-[10px] font-black text-gray-300 uppercase tracking-[0.2em]'>{profiles.length} Profiles</p>
                </div>

                <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-10'>
                    {profiles.map(p => (
                        <div key={p._id} className='bg-white p-8 rounded-[3rem] shadow-sm hover:shadow-[0_20px_60px_-15px_rgba(0,0,0,0.1)] transition-all duration-500 border border-gray-50 flex flex-col gap-8 group relative overflow-hidden'>
                            <div className='flex gap-6 items-center'>
                                <div className='w-28 h-28 rounded-[2rem] overflow-hidden shadow-2xl ring-4 ring-gray-50 shrink-0 relative'>
                                    <img src={p.image} className='w-full h-full object-cover group-hover:scale-110 transition-transform duration-700' alt="" />
                                    <div className='absolute inset-0 bg-black/10 opacity-0 group-hover:opacity-100 transition-opacity'></div>
                                </div>
                                <div className='flex-1 py-2'>
                                    <div className='flex justify-between items-start'>
                                        <p className='text-[10px] font-black uppercase text-rose-500 tracking-widest mb-1'>{p.profileType}</p>
                                        <button onClick={() => handleDelete(p._id)} className='text-gray-200 hover:text-rose-500 transition-colors p-1'>
                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12"></path></svg>
                                        </button>
                                    </div>
                                    <h4 className='text-xl font-bold text-gray-900 tracking-tight mb-2'>{p.name}</h4>
                                    <div className='flex flex-wrap gap-2'>
                                        <span className='text-[9px] font-bold bg-gray-50 px-2 py-1 rounded text-gray-400 uppercase'>{p.gender}</span>
                                        <span className='text-[9px] font-bold bg-gray-50 px-2 py-1 rounded text-gray-400 uppercase'>{p.bodyType}</span>
                                    </div>
                                </div>
                            </div>

                            <button
                                onClick={() => getRecommendations({
                                    name: p.name, gender: p.gender, ageGroup: p.ageGroup,
                                    height: p.height, weight: p.weight, bodyType: p.bodyType,
                                    skinTone: p.skinTone, stylePreference: p.stylePreference,
                                    occasion: p.occasion, budgetRange: p.budgetRange
                                })}
                                className='w-full bg-gray-50 group-hover:bg-black group-hover:text-white py-4 rounded-[1.5rem] text-[10px] font-black uppercase tracking-[0.2em] transition-all duration-300 flex items-center justify-center gap-2'
                            >
                                Get AI Suggestions
                                <span className='group-hover:translate-x-1 transition-transform'>→</span>
                            </button>
                        </div>
                    ))}

                    <div
                        onClick={() => setIsFormOpen(true)}
                        className={`cursor-pointer bg-white border-4 border-dashed border-gray-50 rounded-[3rem] p-12 flex flex-col items-center justify-center gap-6 hover:border-black hover:bg-black group transition-all duration-500 min-h-[280px] ${isFormOpen ? 'opacity-50 pointer-events-none' : ''}`}
                    >
                        <div className='w-16 h-16 rounded-full border-4 border-gray-50 group-hover:border-white/20 flex items-center justify-center text-3xl transition-all'>
                            <span className='group-hover:text-white group-hover:scale-125 transition-all text-gray-100'>+</span>
                        </div>
                        <p className='text-[10px] font-black text-gray-200 group-hover:text-white/60 uppercase tracking-[0.3em] transition-all'>New Vision Map</p>
                    </div>
                </div>
            </div>

            {/* Loading Overlay */}
            {isLoading && (
                <div className='fixed inset-0 bg-white/95 backdrop-blur-xl z-[200] flex flex-col items-center justify-center p-10 animate-fadeIn'>
                    <div className='relative'>
                        <div className='w-24 h-24 border-4 border-gray-50 rounded-full'></div>
                        <div className='absolute top-0 left-0 w-24 h-24 border-t-4 border-rose-600 rounded-full animate-spin'></div>
                    </div>
                    <p className='mt-12 text-2xl font-black tracking-tighter text-gray-900 animate-pulse'>{loadingSteps[loadingStep]}</p>
                    <p className='mt-4 text-[10px] font-bold text-gray-400 uppercase tracking-widest'>Hold on, our stylist is matching your DNA.</p>
                </div>
            )}
        </div>
    );
};

export default Personalization;
