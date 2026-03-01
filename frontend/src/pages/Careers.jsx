import React from 'react';
import Title from '../components/Title';
import { useTranslation } from 'react-i18next';
import { assets } from '../assets/frontend_assets/assets';

const Careers = () => {
    const { t } = useTranslation();

    const jobOpenings = [
        { title: t('stylist_title'), type: 'Full-time', dept: t('stylist_dept') },
        { title: t('manager_title'), type: 'Hybrid', dept: t('manager_dept') },
        { title: t('visual_title'), type: 'On-site', dept: t('visual_dept') },
        { title: t('inventory_title'), type: 'Warehouse/Store', dept: t('inventory_dept') }
    ];

    const values = [
        { icon: "✨", title: t('growth_mindset'), desc: t('growth_mindset_desc') },
        { icon: "📍", title: t('work_anywhere'), desc: t('work_anywhere_desc') },
        { icon: "🛍️", title: "Customer Obsessed", desc: "We put the client at the heart of everything we do." },
        { icon: "🎨", title: "Design Excellence", desc: "Committed to high-quality craftsmanship and aesthetics." }
    ];

    return (
        <div className="px-4 sm:px-8 lg:px-16 py-16 space-y-24 animate-fadeIn bg-white" id="careers-top">
            {/* Hero Section */}
            <div className="text-center space-y-8">
                <Title text1={t('careers')} text2={t('at_forever')} />
                <p className='max-w-2xl mx-auto text-gray-500 text-sm md:text-base leading-relaxed'>
                    {t('why_join_us_desc')}
                </p>

                <div className="relative h-[400px] md:h-[500px] rounded-[3rem] overflow-hidden shadow-2xl group">
                    <img
                        src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?q=80&w=2070&auto=format&fit=crop"
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                        alt="Fashion Store"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent flex flex-col justify-end p-8 md:p-16">
                        <h2 className='text-white text-3xl md:text-5xl font-black italic tracking-tighter mb-4'>WORK IN STYLE.</h2>
                        <p className="text-gray-300 text-lg md:text-xl font-light max-w-xl">"Join a team where passion for fashion meets the thrill of the retail floor."</p>
                    </div>
                </div>
            </div>

            {/* Why Join Us / Values Section */}
            <div className="space-y-12">
                <div className='flex flex-col md:flex-row justify-between items-end gap-6 border-b border-gray-100 pb-10'>
                    <div className='max-w-xl'>
                        <Title text1={t('why')} text2={t('join_us')} />
                        <p className='text-gray-400 font-medium text-sm mt-4'>{t('why_join_us_desc')}</p>
                    </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                    {values.map((v, i) => (
                        <div key={i} className="bg-gray-50/50 p-8 rounded-[2rem] border border-gray-100/50 hover:bg-white hover:shadow-xl hover:border-rose-100 transition-all duration-500 group">
                            <span className="text-4xl mb-6 block group-hover:scale-110 transition-transform">{v.icon}</span>
                            <h4 className="font-bold text-gray-900 mb-3 tracking-tight">{v.title}</h4>
                            <p className="text-xs text-gray-500 leading-relaxed font-medium">{v.desc}</p>
                        </div>
                    ))}
                </div>
            </div>

            {/* Job Openings Section */}
            <div className="grid grid-cols-1 lg:grid-cols-[1fr_2fr] gap-20" id="openings">
                <div className='space-y-6'>
                    <div className="text-left">
                        <Title text1={"CURRENT"} text2={"OPENINGS"} />
                    </div>
                    <p className='text-gray-500 text-sm leading-relaxed'>
                        We are looking for motivated individuals to join our growing store presence. Find a role that fits your aesthetic.
                    </p>
                    <div className='bg-rose-600 text-white p-6 rounded-3xl space-y-4 shadow-xl shadow-rose-600/20'>
                        <p className='font-bold text-sm uppercase tracking-widest'>Can't find a role?</p>
                        <p className='text-[10px] opacity-80'>Send your portfolio to careers@forever.com and we'll keep you on file!</p>
                    </div>
                </div>

                <div className="space-y-4">
                    {jobOpenings.map((job, i) => (
                        <div key={i} className="p-8 border border-gray-100 rounded-[2rem] hover:border-black hover:bg-black hover:text-white transition-all duration-300 cursor-pointer group flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
                            <div className='space-y-2'>
                                <h4 className="text-xl font-bold tracking-tight">{job.title}</h4>
                                <p className="text-xs text-gray-400 group-hover:text-gray-500 font-medium">{job.dept} • {job.type}</p>
                            </div>
                            <span className="bg-rose-600 text-white px-6 py-3 rounded-full text-[10px] font-black uppercase tracking-widest group-hover:bg-white group-hover:text-rose-600 transition-colors shadow-lg shadow-rose-600/10">
                                {t('apply_now')} →
                            </span>
                        </div>
                    ))}
                </div>
            </div>

            {/* Bottom CTA */}
            <div className='bg-black rounded-[3rem] p-12 md:p-24 text-center space-y-8 text-white relative overflow-hidden'>
                <div className='absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none'>
                    <div className='absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-rose-600 rounded-full blur-[120px]'></div>
                </div>
                <h3 className='text-3xl md:text-5xl font-light italic relative z-10'>Step into your <span className='font-bold'>dream career</span>.</h3>
                <button className='bg-white text-black px-12 py-5 rounded-full font-black text-xs uppercase tracking-widest hover:scale-105 active:scale-95 transition-all relative z-10 shadow-2xl'>
                    Join Global Staff
                </button>
            </div>
        </div>
    );
};

export default Careers;
