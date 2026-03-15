import React, { useContext, useEffect, useState } from 'react';
import { ShopContext } from '../context/ShopContext';
import { useTranslation } from 'react-i18next';
import axios from 'axios';
import { toast } from 'react-toastify';
import Title from '../components/Title';
import { assets } from '../assets/frontend_assets/assets';

const Profile = () => {
    const { t } = useTranslation();
    const { token, backendUrl, userData } = useContext(ShopContext);
    const [loading, setLoading] = useState(true);
    const [profileData, setProfileData] = useState(null);
    const [isEditing, setIsEditing] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        address: '',
        city: '',
        state: '',
        zipCode: '',
        country: ''
    });

    // Fetch user profile data
    useEffect(() => {
        const fetchProfile = async () => {
            try {
                if (!token) {
                    toast.error(t('login_required'));
                    setLoading(false);
                    return;
                }

                const response = await axios.post(
                    `${backendUrl}/api/user/profile`,
                    {},
                    { headers: { token } }
                );

                if (response.data.success) {
                    setProfileData(response.data.user);
                    setFormData({
                        name: response.data.user.name || '',
                        email: response.data.user.email || '',
                        phone: response.data.user.phone || '',
                        address: response.data.user.address || '',
                        city: response.data.user.city || '',
                        state: response.data.user.state || '',
                        zipCode: response.data.user.zipCode || '',
                        country: response.data.user.country || ''
                    });
                } else {
                    toast.error(response.data.message);
                }
            } catch (error) {
                console.error('Profile fetch error:', error);
                toast.error(t('failed_fetch_product'));
            } finally {
                setLoading(false);
            }
        };

        fetchProfile();
    }, [token, backendUrl, t]);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleUpdateProfile = async (e) => {
        e.preventDefault();

        try {
            const response = await axios.post(
                `${backendUrl}/api/user/update-profile`,
                formData,
                { headers: { token } }
            );

            if (response.data.success) {
                setProfileData(response.data.user);
                setIsEditing(false);
                toast.success('Profile updated successfully!');
            } else {
                toast.error(response.data.message);
            }
        } catch (error) {
            console.error('Profile update error:', error);
            toast.error('Failed to update profile');
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <h1 className="text-4xl font-bold text-blue-500">{t('loading')}</h1>
            </div>
        );
    }

    return (
        <div className="px-4 sm:px-8 lg:px-16 py-10 min-h-screen bg-white">
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-12">
                <div>
                    <Title text1={t('my_profile')} text2="" />
                    <p className='text-gray-500 text-sm mt-2'>{t('manage_account_info')}</p>
                </div>
                {!isEditing && (
                    <button
                        onClick={() => setIsEditing(true)}
                        className='bg-black text-white px-8 py-3 rounded-xl font-medium shadow-md hover:bg-gray-800 transition'
                    >
                        {t('edit_profile')}
                    </button>
                )}
            </div>

            {/* Profile Info */}
            <div className="max-w-4xl mx-auto">
                {isEditing ? (
                    // Edit Form
                    <form onSubmit={handleUpdateProfile} className='bg-gray-50 p-8 rounded-2xl shadow-lg border border-gray-200'>
                        <div className='grid grid-cols-1 md:grid-cols-2 gap-6 mb-6'>
                            {/* Name */}
                            <div>
                                <label className='text-sm font-bold text-gray-700 mb-2 block'>{t('name_placeholder')}</label>
                                <input
                                    type="text"
                                    name="name"
                                    value={formData.name}
                                    onChange={handleInputChange}
                                    className='w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-black'
                                />
                            </div>

                            {/* Email */}
                            <div>
                                <label className='text-sm font-bold text-gray-700 mb-2 block'>{t('email_label')}</label>
                                <input
                                    type="email"
                                    name="email"
                                    value={formData.email}
                                    disabled
                                    className='w-full px-4 py-3 border border-gray-300 rounded-lg bg-gray-100'
                                />
                            </div>

                            {/* Phone */}
                            <div>
                                <label className='text-sm font-bold text-gray-700 mb-2 block'>{t('phone_placeholder')}</label>
                                <input
                                    type="tel"
                                    name="phone"
                                    value={formData.phone}
                                    onChange={handleInputChange}
                                    className='w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-black'
                                />
                            </div>

                            {/* City */}
                            <div>
                                <label className='text-sm font-bold text-gray-700 mb-2 block'>{t('city_placeholder')}</label>
                                <input
                                    type="text"
                                    name="city"
                                    value={formData.city}
                                    onChange={handleInputChange}
                                    className='w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-black'
                                />
                            </div>

                            {/* State */}
                            <div>
                                <label className='text-sm font-bold text-gray-700 mb-2 block'>{t('state_placeholder')}</label>
                                <input
                                    type="text"
                                    name="state"
                                    value={formData.state}
                                    onChange={handleInputChange}
                                    className='w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-black'
                                />
                            </div>

                            {/* Zip */}
                            <div>
                                <label className='text-sm font-bold text-gray-700 mb-2 block'>{t('zip_placeholder')}</label>
                                <input
                                    type="text"
                                    name="zipCode"
                                    value={formData.zipCode}
                                    onChange={handleInputChange}
                                    className='w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-black'
                                />
                            </div>

                            {/* Country */}
                            <div>
                                <label className='text-sm font-bold text-gray-700 mb-2 block'>{t('country_placeholder')}</label>
                                <input
                                    type="text"
                                    name="country"
                                    value={formData.country}
                                    onChange={handleInputChange}
                                    className='w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-black'
                                />
                            </div>
                        </div>

                        {/* Address - Full Width */}
                        <div className='mb-6'>
                            <label className='text-sm font-bold text-gray-700 mb-2 block'>{t('street_placeholder')}</label>
                            <textarea
                                name="address"
                                value={formData.address}
                                onChange={handleInputChange}
                                rows="3"
                                className='w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-black'
                            />
                        </div>

                        {/* Action Buttons */}
                        <div className='flex gap-4'>
                            <button
                                type="submit"
                                className='flex-1 bg-black text-white px-6 py-3 rounded-lg font-medium hover:bg-gray-800 transition'
                            >
                                {t('save')}
                            </button>
                            <button
                                type="button"
                                onClick={() => {
                                    setIsEditing(false);
                                    setFormData(profileData);
                                }}
                                className='flex-1 bg-gray-300 text-black px-6 py-3 rounded-lg font-medium hover:bg-gray-400 transition'
                            >
                                {t('cancel')}
                            </button>
                        </div>
                    </form>
                ) : (
                    // View Mode
                    <div className='grid grid-cols-1 md:grid-cols-2 gap-8'>
                        {/* Personal Info */}
                        <div className='bg-gray-50 p-6 rounded-2xl border border-gray-200'>
                            <h3 className='text-lg font-bold text-gray-800 mb-6'>{t('personal_info')}</h3>
                            <div className='space-y-4'>
                                <div>
                                    <p className='text-xs uppercase font-bold text-gray-500 mb-1'>{t('name_placeholder')}</p>
                                    <p className='text-base text-gray-900'>{profileData?.name || '-'}</p>
                                </div>
                                <div>
                                    <p className='text-xs uppercase font-bold text-gray-500 mb-1'>{t('email_label')}</p>
                                    <p className='text-base text-gray-900'>{profileData?.email || '-'}</p>
                                </div>
                                <div>
                                    <p className='text-xs uppercase font-bold text-gray-500 mb-1'>{t('phone_placeholder')}</p>
                                    <p className='text-base text-gray-900'>{profileData?.phone || '-'}</p>
                                </div>
                            </div>
                        </div>

                        {/* Address */}
                        <div className='bg-gray-50 p-6 rounded-2xl border border-gray-200'>
                            <h3 className='text-lg font-bold text-gray-800 mb-6'>{t('delivery')}</h3>
                            <div className='space-y-4'>
                                <div>
                                    <p className='text-xs uppercase font-bold text-gray-500 mb-1'>{t('street_placeholder')}</p>
                                    <p className='text-base text-gray-900'>{profileData?.address || '-'}</p>
                                </div>
                                <div className='grid grid-cols-2 gap-4'>
                                    <div>
                                        <p className='text-xs uppercase font-bold text-gray-500 mb-1'>{t('city_placeholder')}</p>
                                        <p className='text-base text-gray-900'>{profileData?.city || '-'}</p>
                                    </div>
                                    <div>
                                        <p className='text-xs uppercase font-bold text-gray-500 mb-1'>{t('state_placeholder')}</p>
                                        <p className='text-base text-gray-900'>{profileData?.state || '-'}</p>
                                    </div>
                                </div>
                                <div className='grid grid-cols-2 gap-4'>
                                    <div>
                                        <p className='text-xs uppercase font-bold text-gray-500 mb-1'>{t('zip_placeholder')}</p>
                                        <p className='text-base text-gray-900'>{profileData?.zipCode || '-'}</p>
                                    </div>
                                    <div>
                                        <p className='text-xs uppercase font-bold text-gray-500 mb-1'>{t('country_placeholder')}</p>
                                        <p className='text-base text-gray-900'>{profileData?.country || '-'}</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* Quick Actions */}
            <div className='mt-12 max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-4'>
                <button className='p-6 border border-gray-200 rounded-xl hover:shadow-lg hover:border-black transition text-center'>
                    <p className='text-2xl mb-2'>📦</p>
                    <p className='font-bold text-gray-800'>{t('orders_title')}</p>
                    <p className='text-sm text-gray-500 mt-1'>View your orders</p>
                </button>
                <button className='p-6 border border-gray-200 rounded-xl hover:shadow-lg hover:border-black transition text-center'>
                    <p className='text-2xl mb-2'>❤️</p>
                    <p className='font-bold text-gray-800'>{t('wishlists')}</p>
                    <p className='text-sm text-gray-500 mt-1'>Saved items</p>
                </button>
                <button className='p-6 border border-gray-200 rounded-xl hover:shadow-lg hover:border-black transition text-center'>
                    <p className='text-2xl mb-2'>⚙️</p>
                    <p className='font-bold text-gray-800'>{t('settings')}</p>
                    <p className='text-sm text-gray-500 mt-1'>Account settings</p>
                </button>
            </div>
        </div>
    );
};

export default Profile;
