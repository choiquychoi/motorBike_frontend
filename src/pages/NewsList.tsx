import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { Helmet } from 'react-helmet-async';
import { Calendar, Eye, ArrowRight, BookOpen, ChevronRight, User, TrendingUp, Search } from 'lucide-react';

const NewsList: React.FC = () => {
    const [news, setNews] = useState<any[]>([]);
    const [featuredNews, setFeaturedNews] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            try {
                // Fetch main news feed
                const newsRes = await axios.get('http://localhost:5000/api/news?isPublished=true');
                setNews(newsRes.data.news);

                // Fetch featured news for sidebar
                const featuredRes = await axios.get('http://localhost:5000/api/news?isPublished=true&isFeatured=true&limit=5');
                setFeaturedNews(featuredRes.data.news);
                
            } catch (err) {
                console.error('Lỗi lấy dữ liệu:', err);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    // Filter news by search term
    const filteredNews = news.filter(item => 
        item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.excerpt?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="bg-[#F8F9FA] min-h-screen pb-20 font-sans">
            <Helmet>
                <title>Tin tức & Sự kiện | Motorbike Shop</title>
                <meta name="description" content="Cập nhật tin tức mới nhất về các dòng xe máy, hướng dẫn chăm sóc xe và xu hướng bonsai." />
            </Helmet>

            {/* Simple Breadcrumb */}
            <div className="bg-white border-b border-gray-100 py-4">
                <div className="container mx-auto px-4">
                    <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-gray-400">
                        <Link to="/" className="hover:text-primary transition-colors">Trang chủ</Link>
                        <ChevronRight size={14} />
                        <span className="text-secondary">Tin tức & Sự kiện</span>
                    </div>
                </div>
            </div>

            <div className="container mx-auto px-4 py-12">
                <div className="flex flex-col lg:flex-row gap-12">
                    
                    {/* Main Content: Left Column (75%) */}
                    <div className="lg:w-3/4">
                        <div className="mb-10">
                            <h1 className="text-4xl font-black italic uppercase text-secondary border-l-8 border-primary pl-6 mb-4">
                                Bản tin mới nhất
                            </h1>
                            <p className="text-gray-500 font-medium">Khám phá kiến thức, kinh nghiệm và những chuyển động mới nhất.</p>
                        </div>

                        {loading ? (
                            <div className="space-y-8">
                                {[1, 2, 3].map(i => (
                                    <div key={i} className="bg-white rounded-2xl h-64 animate-pulse shadow-sm border border-gray-100"></div>
                                ))}
                            </div>
                        ) : filteredNews.length === 0 ? (
                            <div className="bg-white p-20 rounded-2xl text-center shadow-sm border border-gray-100">
                                <BookOpen size={64} className="mx-auto text-gray-100 mb-6" />
                                <h3 className="text-xl font-bold uppercase text-gray-400">Không tìm thấy bài viết nào</h3>
                            </div>
                        ) : (
                            <div className="space-y-8">
                                {filteredNews.map((item) => (
                                    <Link 
                                        key={item._id} 
                                        to={`/news/${item.slug}`}
                                        className="group bg-white rounded-2xl overflow-hidden border border-gray-100 hover:border-primary/20 hover:shadow-xl transition-all duration-300 flex flex-col md:flex-row h-auto md:h-64"
                                    >
                                        {/* Image */}
                                        <div className="w-full md:w-2/5 h-48 md:h-full bg-gray-50 overflow-hidden relative">
                                            {item.thumbnail ? (
                                                <img 
                                                    src={item.thumbnail} 
                                                    alt={item.title} 
                                                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                                                />
                                            ) : (
                                                <div className="w-full h-full flex items-center justify-center text-gray-200 font-black italic text-sm">NO IMAGE</div>
                                            )}
                                        </div>

                                        {/* Content */}
                                        <div className="w-full md:w-3/5 p-8 flex flex-col overflow-hidden">
                                            <div className="flex items-center gap-4 text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-4">
                                                <span className="flex items-center gap-1.5"><Calendar size={12} className="text-primary" /> {new Date(item.createdAt).toLocaleDateString('vi-VN')}</span>
                                                <span className="flex items-center gap-1.5"><Eye size={12} /> {item.views} lượt xem</span>
                                            </div>
                                            
                                            <h3 className="text-2xl font-black text-secondary group-hover:text-primary transition-colors line-clamp-2 mb-4 leading-tight uppercase italic tracking-tight break-words">
                                                {item.title}
                                            </h3>
                                            
                                            <p className="text-gray-500 text-sm line-clamp-2 mb-6 font-medium leading-relaxed break-words">
                                                {item.excerpt}
                                            </p>

                                            <div className="mt-auto flex items-center justify-between border-t border-gray-50 pt-5">
                                                <div className="flex items-center gap-2">
                                                    <div className="w-6 h-6 rounded-full bg-gray-100 flex items-center justify-center">
                                                        <User size={12} className="text-gray-400" />
                                                    </div>
                                                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{item.author || 'Admin'}</span>
                                                </div>
                                                <div className="flex items-center gap-1 text-[10px] font-bold text-primary uppercase tracking-[0.2em] group-hover:translate-x-2 transition-transform">
                                                    Chi tiết <ArrowRight size={14} />
                                                </div>
                                            </div>
                                        </div>
                                    </Link>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Sidebar: Right Column (25%) */}
                    <div className="lg:w-1/4 space-y-10">
                        
                        {/* Search Box */}
                        <div className="bg-white p-8 rounded-[2rem] shadow-sm border border-gray-100">
                            <h4 className="text-xs font-black uppercase text-secondary mb-6 flex items-center gap-2 italic tracking-widest">
                                <Search size={16} className="text-primary" /> Tìm kiếm
                            </h4>
                            <div className="relative">
                                <input 
                                    type="text" 
                                    placeholder="Nhập từ khóa..." 
                                    className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-3 text-xs focus:outline-none focus:border-primary/30 transition-all font-bold uppercase tracking-tight"
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                />
                            </div>
                        </div>

                        {/* Featured News / Trending */}
                        <div className="bg-white p-8 rounded-[2rem] shadow-sm border border-gray-100">
                            <h4 className="text-xs font-black uppercase text-secondary mb-8 flex items-center gap-2 italic tracking-widest">
                                <TrendingUp size={16} className="text-primary" /> Tin nổi bật
                            </h4>
                            <div className="space-y-8">
                                {featuredNews.slice(0, 5).map((item) => (
                                    <Link key={item._id} to={`/news/${item.slug}`} className="flex gap-4 group">
                                        <div className="w-16 h-16 shrink-0 bg-gray-50 rounded-xl overflow-hidden">
                                            {item.thumbnail ? (
                                                <img src={item.thumbnail} alt={item.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform" />
                                            ) : (
                                                <div className="w-full h-full flex items-center justify-center text-[8px] text-gray-200 font-black italic">IMG</div>
                                            )}
                                        </div>
                                        <div className="flex flex-col justify-center">
                                            <h5 className="text-[10px] font-black text-secondary group-hover:text-primary transition-colors line-clamp-2 uppercase italic leading-tight mb-2 tracking-tight">
                                                {item.title}
                                            </h5>
                                            <span className="text-[8px] font-bold text-gray-400 uppercase tracking-widest">
                                                {new Date(item.createdAt).toLocaleDateString('vi-VN')}
                                            </span>
                                        </div>
                                    </Link>
                                ))}
                            </div>
                        </div>

                        {/* Ad Banner */}
                        <div className="bg-secondary rounded-[2rem] p-8 relative overflow-hidden group shadow-2xl shadow-gray-200">
                            <div className="absolute top-0 right-0 w-24 h-24 bg-primary/20 rounded-full -translate-y-12 translate-x-12 group-hover:scale-150 transition-transform duration-1000"></div>
                            <h4 className="text-white font-black italic uppercase text-lg relative z-10 leading-tight mb-6">Chăm sóc xe chuyên nghiệp <span className="text-primary">tại nhà!</span></h4>
                            <Link to="/contact" className="inline-flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-white bg-primary px-6 py-3 rounded-xl hover:bg-red-700 transition-colors relative z-10 shadow-lg shadow-red-500/20">
                                Liên hệ ngay <ArrowRight size={14} />
                            </Link>
                        </div>

                    </div>
                </div>
            </div>
        </div>
    );
};

export default NewsList;
