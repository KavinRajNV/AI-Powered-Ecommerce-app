import React, { useState, useEffect, useContext, useRef } from 'react';
import { ShopContext } from '../context/ShopContext';
import { CartContext } from '../context/CartContext';
import Title from '../components/Title';
import axios from 'axios';
import { toast } from 'react-toastify';
import { useTranslation } from 'react-i18next';
import ProductItem from '../components/ProductItem';

const Personalized = () => {
    const { t, i18n } = useTranslation();
    const { backendUrl, token, currency } = useContext(ShopContext);
    const { addToCart } = useContext(CartContext);

    const [profiles, setProfiles] = useState([]);
    const [selectedProfile, setSelectedProfile] = useState(null);
    const [recommendation, setRecommendation] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const [showForm, setShowForm] = useState(false);

    // Form States
    const [name, setName] = useState('');
    const [gender, setGender] = useState('Male');
    const [ageGroup, setAgeGroup] = useState('18-25');
    const [height, setHeight] = useState('');
    const [weight, setWeight] = useState('');
    const [image, setImage] = useState(null);
    const [imagePreview, setImagePreview] = useState(null);

    const fileInputRef = useRef(null);
    const resultsRef = useRef(null);

    const COLOR_MAP = {
        "white": "#FFFFFF", "beige": "#F5F5DC", "pastel pink": "#FFD1DC",
        "sky blue": "#87CEEB", "mint green": "#98FF98", "olive": "#808000",
        "mustard": "#FFDB58", "teal": "#008080", "peach": "#FFDAB9",
        "navy blue": "#000080", "navy": "#000080", "black": "#000000",
        "dark brown": "#654321", "deep red": "#850101", "charcoal": "#36454F",
        "forest green": "#228B22", "yellow": "#FFFF00", "maroon": "#800000"
    };

    // Fetch Profiles
    const fetchProfiles = async () => {
        try {
            const response = await axios.post(`${backendUrl}/api/profile/list`, { userId: 'me' }, { headers: { token } });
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

    const getRecommendationData = async (profile) => {
        setIsLoading(true);
        try {
            const res = await axios.post(`${backendUrl}/api/recommendation/personalized`, profile, {
                headers: {
                    'Accept-Language': i18n.language,
                    token
                }
            });
            if (res.data.success) {
                setRecommendation(res.data.data);
                setTimeout(() => resultsRef.current?.scrollIntoView({ behavior: 'smooth' }), 300);
            }
        } catch (error) {
            toast.error("Failed to fetch AI suggestions");
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        if (selectedProfile) {
            getRecommendationData(selectedProfile);
        }
    }, [selectedProfile, i18n.language]);

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setImage(file);
            const reader = new FileReader();
            reader.onloadend = () => setImagePreview(reader.result);
            reader.readAsDataURL(file);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!image || !name) {
            toast.success("Please provide name and photo");
            return;
        }

        setIsLoading(true);
        try {
            const formData = new FormData();
            formData.append('profileName', name);
            formData.append('height', height);
            formData.append('weight', weight);
            formData.append('image', image);
            formData.append('userId', 'me');

            const analysisRes = await axios.post(`${backendUrl}/api/personalization/analyze`, formData, {
                headers: { 'Content-Type': 'multipart/form-data', token }
            });

            if (analysisRes.data.success) {
                const profilePayload = {
                    userId: 'me',
                    name,
                    gender,
                    ageGroup,
                    height,
                    weight,
                    bodyType: analysisRes.data.analysis.bodyType,
                    skinTone: analysisRes.data.analysis.skinTone,
                    image: analysisRes.data.analysis.imageUrl
                };

                const saveRes = await axios.post(`${backendUrl}/api/profile/add`, profilePayload, { headers: { token } });
                if (saveRes.data.success) {
                    toast.success("Vision Profile Activated!");
                    setShowForm(false);
                    fetchProfiles();
                    setSelectedProfile(profilePayload);
                }
            }
        } catch (error) {
            toast.error("Vision Analysis failed. Use a clearer portrait.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="py-10 px-4 sm:px-8 lg:px-16 min-h-screen bg-[#fafafa]">
            <div className="max-w-7xl mx-auto">
                <div className="flex flex-col md:flex-row justify-between items-center mb-16 gap-6">
                    <div>
                        <Title text1="SPECIFIC" text2="PROFILE STYLE" />
                        <p className="text-gray-400 text-sm mt-2">Personalized mapping for your saved identity profiles.</p>
                    </div>
                    <button
                        onClick={() => setShowForm(!showForm)}
                        className="bg-black text-white px-8 py-3 rounded-full font-bold shadow-xl hover:scale-105 transition"
                    >
                        {showForm ? "Close Form" : "+ Create New Profile"}
                    </button>
                </div>

                {showForm && (
                    <div className="bg-white p-8 rounded-[2rem] shadow-xl mb-16 border border-gray-50 animate-fadeInUp">
                        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-10">
                            <div className='space-y-6'>
                                <input required type="text" value={name} onChange={e => setName(e.target.value)} placeholder="Profile Name (e.g. My Style)" className="w-full border-2 border-gray-50 p-4 rounded-2xl outline-none focus:border-black" />
                                <div className='grid grid-cols-2 gap-4'>
                                    <select value={gender} onChange={e => setGender(e.target.value)} className='border-2 border-gray-50 p-4 rounded-2xl'>
                                        <option value="Male">Male</option>
                                        <option value="Female">Female</option>
                                    </select>
                                    <select value={ageGroup} onChange={e => setAgeGroup(e.target.value)} className='border-2 border-gray-50 p-4 rounded-2xl'>
                                        <option value="18-25">18-25</option>
                                        <option value="25-40">25-40</option>
                                        <option value="40+">40+</option>
                                    </select>
                                </div>
                                <div className='grid grid-cols-2 gap-4'>
                                    <input type="number" value={height} onChange={e => setHeight(e.target.value)} placeholder="Height (cm)" className='border-2 border-gray-50 p-4 rounded-2xl' />
                                    <input type="number" value={weight} onChange={e => setWeight(e.target.value)} placeholder="Weight (kg)" className='border-2 border-gray-50 p-4 rounded-2xl' />
                                </div>
                            </div>
                            <div className='space-y-6'>
                                <div
                                    onClick={() => fileInputRef.current.click()}
                                    className='border-4 border-dashed border-gray-50 h-56 rounded-[2rem] flex flex-col items-center justify-center cursor-pointer hover:bg-gray-50 overflow-hidden relative'
                                >
                                    {imagePreview ? <img src={imagePreview} className='w-full h-full object-cover' /> : <span className='text-gray-300 font-bold uppercase text-[10px] tracking-widest'>Tap to upload photo</span>}
                                    <input type="file" ref={fileInputRef} hidden onChange={handleImageChange} accept="image/*" />
                                </div>
                                <button type="submit" className='w-full bg-black text-white py-5 rounded-[2rem] font-bold text-lg shadow-2xl'>Analyze with AI Vision</button>
                            </div>
                        </form>
                    </div>
                )}

                <div className="grid grid-cols-1 lg:grid-cols-[1fr_2.5fr] gap-12">
                    {/* Left: Profile Sidebar */}
                    <div className="space-y-6">
                        <h3 className="text-xs font-black text-gray-400 uppercase tracking-[0.2em] mb-4">Saved Profiles</h3>
                        {profiles.length === 0 ? (
                            <div className="bg-white p-10 rounded-[2.5rem] border-2 border-dashed border-gray-100 text-center text-gray-300 font-bold text-xs uppercase">No Profiles Yet</div>
                        ) : (
                            <div className="flex flex-col gap-4">
                                {profiles.map((p, idx) => (
                                    <div
                                        key={idx}
                                        onClick={() => setSelectedProfile(p)}
                                        className={`p-5 rounded-[2rem] cursor-pointer transition-all border-2 flex items-center gap-4 group ${selectedProfile?.name === p.name ? 'bg-black text-white border-black shadow-2xl' : 'bg-white border-white hover:border-gray-100'}`}
                                    >
                                        <img src={p.image} className="w-14 h-14 rounded-2xl object-cover shadow-sm" alt="" />
                                        <div>
                                            <p className="font-bold text-sm tracking-tight">{p.name}</p>
                                            <p className={`text-[10px] font-bold uppercase tracking-widest ${selectedProfile?.name === p.name ? 'text-gray-400' : 'text-gray-300'}`}>{p.gender} • {p.ageGroup}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Right: Suggestion Details */}
                    <div className="space-y-12">
                        {selectedProfile && recommendation ? (
                            <div ref={resultsRef} className="animate-fadeInUp">
                                <div className="bg-white p-10 md:p-14 rounded-[3.5rem] shadow-2xl border border-gray-50">
                                    <div className="flex flex-col md:flex-row gap-10 items-start mb-12 border-b border-gray-50 pb-12">
                                        <img src={selectedProfile.image} className="w-40 h-40 rounded-[2.5rem] object-cover shadow-2xl ring-8 ring-gray-50" alt="" />
                                        <div className='space-y-4'>
                                            <span className="bg-rose-600 text-white px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest">Vision Profile</span>
                                            <h2 className="text-4xl font-light text-gray-900 tracking-tighter">Styling for <span className='font-bold italic'>{selectedProfile.name}</span></h2>
                                            <div className="flex flex-wrap gap-2">
                                                <span className="bg-gray-100 text-gray-600 px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest">{selectedProfile.bodyType}</span>
                                                <span className="bg-gray-100 text-gray-600 px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest">{selectedProfile.skinTone} Tone</span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className='grid grid-cols-1 md:grid-cols-2 gap-12'>
                                        <div className='bg-rose-50/30 p-8 rounded-[2rem] border border-rose-100/50 space-y-6'>
                                            <p className='text-rose-900 leading-relaxed font-light text-lg'>
                                                {recommendation.message}
                                            </p>
                                            <div className='flex flex-wrap gap-3 pt-4'>
                                                {recommendation.colors.map(c => (
                                                    <div key={c} className='flex items-center gap-2 bg-white px-3 py-1.5 rounded-full border border-rose-100 shadow-sm'>
                                                        <div className='w-3 h-3 rounded-full' style={{ backgroundColor: COLOR_MAP[c.toLowerCase()] || '#ccc' }}></div>
                                                        <span className='text-[10px] font-black uppercase tracking-widest text-gray-700'>{c}</span>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>

                                        <div className='space-y-8'>
                                            <div className='space-y-3'>
                                                <p className='text-[10px] font-black text-gray-300 uppercase tracking-[0.2em]'>Recommended Fit</p>
                                                <div className='flex flex-wrap gap-2'>
                                                    {recommendation.fits.map(f => <span key={f} className='bg-black text-white px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-widest'>{f}</span>)}
                                                </div>
                                            </div>
                                            <div className='space-y-3'>
                                                <p className='text-[10px] font-black text-gray-300 uppercase tracking-[0.2em]'>Style Vibes</p>
                                                <div className='flex flex-wrap gap-2'>
                                                    {recommendation.styles.map(s => <span key={s} className='bg-gray-100 text-gray-800 px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-widest italic tracking-tighter'>#{s}</span>)}
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* MAPPED PIECES GRID */}
                                    <div className="mt-20 pt-16 border-t border-gray-50">
                                        <div className="flex items-center gap-4 mb-10">
                                            <h3 className="text-2xl font-bold tracking-tighter">MAPPED PIECES</h3>
                                            <div className="h-px flex-1 bg-gray-100"></div>
                                            <p className="text-[10px] font-black text-rose-500 uppercase tracking-[0.2em]">Curated for {selectedProfile.name}</p>
                                        </div>

                                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-8 gap-y-12">
                                            {recommendation.suggestedProducts && recommendation.suggestedProducts.map((item, index) => (
                                                <div key={index} className='group'>
                                                    <ProductItem
                                                        name={item.name}
                                                        id={item._id}
                                                        price={item.price}
                                                        image={item.images}
                                                    />
                                                    <button
                                                        onClick={() => addToCart(item, item.sizes?.[0] || 'M')}
                                                        className='mt-4 w-full bg-black text-white py-3 rounded-xl text-[10px] font-black uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-all hover:bg-rose-600'
                                                    >
                                                        Quick Add • {currency}{item.price}
                                                    </button>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div className="bg-white h-[500px] flex flex-col items-center justify-center rounded-[3.5rem] border-4 border-dashed border-gray-50 text-gray-200">
                                <span className="text-8xl mb-6 opacity-10">🧥</span>
                                <p className="text-xl font-light tracking-tighter">Choose a profile to unlock AI intelligence</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {isLoading && (
                <div className='fixed inset-0 bg-white/60 backdrop-blur-md z-[100] flex flex-col items-center justify-center'>
                    <div className='w-16 h-16 border-t-4 border-black rounded-full animate-spin'></div>
                    <p className='mt-6 font-bold tracking-widest text-xs uppercase animate-pulse'>Consulting AI Stylist...</p>
                </div>
            )}
        </div>
    );
};

export default Personalized;
