import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { Plus, Edit2, Trash2, Eye, Search, FileText } from 'lucide-react';

const AdminNews: React.FC = () => {
    const [news, setNews] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    const fetchNews = async () => {
        try {
            const res = await axios.get('http://localhost:5000/api/news');
            setNews(res.data.news);
        } catch (err) {
            console.error('Lỗi lấy danh sách tin tức:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchNews();
    }, []);

    const handleDelete = async (id: string) => {
        if (window.confirm('Bạn có chắc chắn muốn xóa bài viết này?')) {
            try {
                const token = localStorage.getItem('adminToken');
                await axios.delete(`http://localhost:5000/api/news/${id}`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                fetchNews();
            } catch (err) {
                alert('Lỗi khi xóa bài viết');
            }
        }
    };

    const filteredNews = news.filter(item => 
        item.title.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="animate-in fade-in duration-500">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-10 gap-6">
                <div>
                    <h2 className="text-3xl font-black italic uppercase tracking-tighter border-l-8 border-primary pl-6">Quản lý <span className="text-primary">Tin tức</span></h2>
                    <p className="text-gray-400 mt-2 text-sm font-medium uppercase tracking-widest">Soạn thảo và xuất bản nội dung AI</p>
                </div>
                <Link to="/admin/news/new" className="bg-secondary text-white px-8 py-4 rounded-2xl font-black uppercase tracking-widest text-xs flex items-center gap-3 hover:bg-black transition-all shadow-xl shadow-gray-200">
                    <Plus size={18} /> Viết bài mới
                </Link>
            </div>

            <div className="bg-white rounded-[2.5rem] shadow-sm border border-gray-100 overflow-hidden">
                <div className="p-8 border-b border-gray-50 flex items-center gap-4">
                    <div className="relative flex-grow max-w-md">
                        <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-300" size={18} />
                        <input 
                            type="text" 
                            placeholder="Tìm kiếm tiêu đề bài viết..." 
                            className="w-full pl-14 pr-6 py-4 bg-gray-50 border-2 border-transparent focus:border-primary rounded-2xl outline-none transition-all font-bold text-sm"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-gray-50/50">
                                <th className="p-6 text-[10px] font-black uppercase tracking-widest text-gray-400">Bài viết</th>
                                <th className="p-6 text-[10px] font-black uppercase tracking-widest text-gray-400">Trạng thái</th>
                                <th className="p-6 text-[10px] font-black uppercase tracking-widest text-gray-400">Lượt xem</th>
                                <th className="p-6 text-[10px] font-black uppercase tracking-widest text-gray-400">Ngày tạo</th>
                                <th className="p-6 text-[10px] font-black uppercase tracking-widest text-gray-400 text-right">Thao tác</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {loading ? (
                                <tr><td colSpan={5} className="p-20 text-center font-black italic uppercase text-gray-300 animate-pulse">Đang tải danh sách...</td></tr>
                            ) : filteredNews.length === 0 ? (
                                <tr><td colSpan={5} className="p-20 text-center font-black italic uppercase text-gray-300">Chưa có bài viết nào</td></tr>
                            ) : filteredNews.map((item) => (
                                <tr key={item._id} className="hover:bg-gray-50/50 transition-colors group">
                                    <td className="p-6">
                                        <div className="flex items-center gap-4">
                                            <div className="w-16 h-12 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                                                {item.thumbnail ? <img src={item.thumbnail} alt="" className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-gray-300"><FileText size={18} /></div>}
                                            </div>
                                            <div>
                                                <h4 className="font-black text-secondary group-hover:text-primary transition-colors text-sm uppercase italic line-clamp-1">{item.title}</h4>
                                                <p className="text-[10px] text-gray-400 font-bold tracking-widest uppercase mt-1">/{item.slug}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="p-6">
                                        {item.isPublished ? (
                                            <span className="bg-green-50 text-green-600 text-[9px] font-black px-3 py-1 rounded-full uppercase tracking-widest">Đã xuất bản</span>
                                        ) : (
                                            <span className="bg-gray-100 text-gray-400 text-[9px] font-black px-3 py-1 rounded-full uppercase tracking-widest">Bản nháp</span>
                                        )}
                                    </td>
                                    <td className="p-6 font-black italic text-secondary">{item.views}</td>
                                    <td className="p-6 text-[11px] font-bold text-gray-500 uppercase">{new Date(item.createdAt).toLocaleDateString('vi-VN')}</td>
                                    <td className="p-6">
                                        <div className="flex justify-end gap-2">
                                            <Link to={`/admin/news/edit/${item._id}`} className="p-3 bg-gray-50 text-gray-400 hover:bg-blue-50 hover:text-blue-500 rounded-xl transition-all"><Edit2 size={16} /></Link>
                                            <button onClick={() => handleDelete(item._id)} className="p-3 bg-gray-50 text-gray-400 hover:bg-red-50 hover:text-red-500 rounded-xl transition-all"><Trash2 size={16} /></button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default AdminNews;
