import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { Helmet } from 'react-helmet-async';
import { 
    Calendar, Eye, User, ChevronRight, 
    Facebook, Twitter, Share2, ArrowLeft, Clock
} from 'lucide-react';

const NewsDetail: React.FC = () => {
    const { slug } = useParams<{ slug: string }>();
    const [article, setArticle] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchArticle = async () => {
            try {
                const res = await axios.get(`http://localhost:5000/api/news/${slug}`);
                setArticle(res.data);
            } catch (err) {
                console.error('Lỗi lấy chi tiết bài viết:', err);
            } finally {
                setLoading(false);
            }
        };
        fetchArticle();
        window.scrollTo(0, 0);
    }, [slug]);

    if (loading) return <div className="min-h-screen flex items-center justify-center font-black italic uppercase animate-pulse">Đang tải nội dung...</div>;
    if (!article) return <div className="min-h-screen flex items-center justify-center font-black italic uppercase">Bài viết không tồn tại</div>;

    return (
        <div className="bg-white min-h-screen font-sans pb-32">
            <Helmet>
                <title>{`${article.title} | Motorbike Shop`}</title>
                <meta name="description" content={article.excerpt} />
                <meta property="og:title" content={article.title} />
                <meta property="og:image" content={article.thumbnail} />
            </Helmet>

            {/* Breadcrumb & Navigation */}
            <div className="bg-gray-50 border-b border-gray-100 py-6">
                <div className="container mx-auto px-4 flex items-center gap-3 text-[10px] font-black uppercase tracking-[0.2em] text-gray-400">
                    <Link to="/" className="hover:text-primary transition-colors">Trang chủ</Link>
                    <ChevronRight size={12} />
                    <Link to="/news" className="hover:text-primary transition-colors">Tin tức</Link>
                    <ChevronRight size={12} />
                    <span className="text-secondary italic line-clamp-1">{article.title}</span>
                </div>
            </div>

            <article className="container mx-auto px-4 max-w-4xl pt-16">
                <div className="text-center mb-16">
                    <div className="flex items-center justify-center gap-6 mb-8">
                        <span className="flex items-center gap-2 text-[10px] font-black text-primary uppercase tracking-[0.2em]">
                            <Calendar size={14} /> {new Date(article.createdAt).toLocaleDateString('vi-VN')}
                        </span>
                        <span className="w-1.5 h-1.5 bg-gray-200 rounded-full"></span>
                        <span className="flex items-center gap-2 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">
                            <Eye size={14} /> {article.views} lượt xem
                        </span>
                        <span className="w-1.5 h-1.5 bg-gray-200 rounded-full"></span>
                        <span className="flex items-center gap-2 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">
                            <Clock size={14} /> 5 phút đọc
                        </span>
                    </div>
                    <h1 className="text-5xl md:text-6xl font-black italic uppercase tracking-tighter text-secondary leading-[1.1] mb-8">
                        {article.title}
                    </h1>
                    <div className="flex items-center justify-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center text-white font-black italic shadow-lg shadow-red-500/20">A</div>
                        <div className="text-left">
                            <p className="text-[10px] font-black text-secondary uppercase tracking-widest">Viết bởi Admin</p>
                            <p className="text-[9px] font-bold text-gray-400 uppercase">Ban biên tập Motorbike</p>
                        </div>
                    </div>
                </div>

                {article.thumbnail && (
                    <div className="aspect-[21/9] rounded-[3rem] overflow-hidden mb-16 shadow-2xl shadow-gray-200">
                        <img src={article.thumbnail} alt="" className="w-full h-full object-cover" />
                    </div>
                )}

                {/* Main Content Area */}
                <div className="flex flex-col lg:flex-row gap-16 relative">
                    {/* Share Sidebar */}
                    <div className="lg:w-16 flex lg:flex-col gap-4 sticky lg:top-32 h-fit">
                        <button className="w-12 h-12 rounded-xl bg-blue-600 text-white flex items-center justify-center hover:scale-110 transition-transform"><Facebook size={20} /></button>
                        <button className="w-12 h-12 rounded-xl bg-blue-400 text-white flex items-center justify-center hover:scale-110 transition-transform"><Twitter size={20} /></button>
                        <button className="w-12 h-12 rounded-xl bg-gray-100 text-gray-400 flex items-center justify-center hover:bg-primary hover:text-white hover:scale-110 transition-transform"><Share2 size={20} /></button>
                    </div>

                    {/* Content */}
                    <div className="flex-grow max-w-full overflow-hidden">
                        <div 
                            className="prose prose-xl max-w-none break-words prose-p:font-medium prose-p:text-gray-600 prose-p:leading-relaxed prose-headings:font-black prose-headings:italic prose-headings:uppercase prose-headings:tracking-tight prose-headings:text-secondary prose-img:rounded-[2rem] prose-img:shadow-xl"
                            dangerouslySetInnerHTML={{ __html: article.content }}
                        />
                        
                        <div className="mt-20 pt-10 border-t border-gray-100 flex flex-col md:flex-row justify-between items-center gap-8">
                            <div className="flex gap-4">
                                <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Từ khóa:</span>
                                <span className="text-[10px] font-black text-primary uppercase tracking-widest hover:underline cursor-pointer">#Motorbike</span>
                                <span className="text-[10px] font-black text-primary uppercase tracking-widest hover:underline cursor-pointer">#Bonsai</span>
                                <span className="text-[10px] font-black text-primary uppercase tracking-widest hover:underline cursor-pointer">#ShopNews</span>
                            </div>
                            <Link to="/news" className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-secondary hover:text-primary transition-colors">
                                <ArrowLeft size={16} /> Quay lại chuyên mục tin tức
                            </Link>
                        </div>
                    </div>
                </div>
            </article>
        </div>
    );
};

export default NewsDetail;
