import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Trash2, Plus, ChevronRight, Edit3, X, AlertCircle } from 'lucide-react';

interface Category {
    _id: string;
    name: string;
    slug: string;
    description?: string;
    parent?: {
        _id: string;
        name: string;
    } | null;
    hasChildren?: boolean;
}

interface RootCategory {
    _id: string;
    name: string;
}

const AdminCategories: React.FC = () => {
    const [categories, setCategories] = useState<Category[]>([]);
    const [rootCategories, setRootCategories] = useState<RootCategory[]>([]);
    const [formData, setFormData] = useState({ name: '', slug: '', description: '', parent: '' });
    const [editingId, setEditingId] = useState<string | null>(null);
    const [isParentWithChildren, setIsParentWithChildren] = useState(false);
    const [message, setMessage] = useState('');
    
    // Pagination state
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [limit] = useState(10);

    useEffect(() => {
        fetchCategories(currentPage);
        fetchRootCategories();
    }, [currentPage]);

    const fetchCategories = async (page: number) => {
        try {
            const res = await axios.get(`http://localhost:5000/api/categories?page=${page}&limit=${limit}`);
            if (res.data && res.data.categories) {
                setCategories(res.data.categories);
                setTotalPages(res.data.totalPages || 1);
            } else if (Array.isArray(res.data)) {
                setCategories(res.data);
                setTotalPages(1);
            } else {
                setCategories([]);
            }
        } catch (err) {
            console.error('Lỗi lấy danh mục:', err);
            setCategories([]);
        }
    };

    const fetchRootCategories = async () => {
        try {
            const res = await axios.get('http://localhost:5000/api/categories?allRoots=true');
            setRootCategories(Array.isArray(res.data) ? res.data : []);
        } catch (err) {
            console.error('Lỗi lấy danh mục gốc:', err);
            setRootCategories([]);
        }
    };

    const handleEdit = (cat: Category) => {
        setEditingId(cat._id);
        setIsParentWithChildren(!!cat.hasChildren);
        setFormData({
            name: cat.name,
            slug: cat.slug,
            description: cat.description || '',
            parent: typeof cat.parent === 'object' ? cat.parent?._id || '' : (cat.parent || '')
        });
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const cancelEdit = () => {
        setEditingId(null);
        setIsParentWithChildren(false);
        setFormData({ name: '', slug: '', description: '', parent: '' });
        setMessage('');
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setMessage('');
        try {
            const token = localStorage.getItem('adminToken');
            const dataToSubmit = { ...formData, parent: formData.parent || null };
            
            if (editingId) {
                // Chế độ Cập nhật
                await axios.put(`http://localhost:5000/api/categories/${editingId}`, dataToSubmit, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setMessage('Cập nhật danh mục thành công!');
            } else {
                // Chế độ Thêm mới
                await axios.post('http://localhost:5000/api/categories', dataToSubmit, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setMessage('Thêm danh mục thành công!');
                setCurrentPage(1);
            }
            
            cancelEdit();
            fetchCategories(currentPage);
            fetchRootCategories();
        } catch (err: any) {
            setMessage('Lỗi: ' + (err.response?.data?.message || 'Không thể thực hiện'));
        }
    };

    const handleDelete = async (id: string) => {
        if (!window.confirm('Bạn có chắc chắn muốn xóa danh mục này?')) return;
        try {
            const token = localStorage.getItem('adminToken');
            await axios.delete(`http://localhost:5000/api/categories/${id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            fetchCategories(currentPage);
            fetchRootCategories();
        } catch (err) {
            alert('Lỗi khi xóa danh mục');
        }
    };

    const availableRoots = rootCategories.filter(c => c._id !== editingId);

    return (
        <div className="space-y-10 font-sans">
            <div className="flex items-center gap-4 border-l-8 border-primary pl-6">
                <h2 className="text-3xl font-black italic uppercase tracking-tighter">Quản lý danh mục</h2>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                {/* Form nhập liệu */}
                <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 h-fit sticky top-24">
                    <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
                        {editingId ? <Edit3 size={20} className="text-orange-500" /> : <Plus size={20} className="text-primary" />}
                        {editingId ? 'Chỉnh sửa danh mục' : 'Thêm danh mục mới'}
                    </h3>
                    <form onSubmit={handleSubmit} className="space-y-5">
                        <div>
                            <label className="block text-[10px] font-bold text-gray-400 mb-1 uppercase tracking-widest">Tên danh mục</label>
                            <input type="text" placeholder="Ví dụ: Honda" className="w-full px-4 py-3 bg-gray-50 border border-transparent focus:border-primary focus:bg-white outline-none rounded-xl transition-all font-semibold"
                                value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} required />
                        </div>
                        
                        <div>
                            <label className="block text-[10px] font-bold text-gray-400 mb-1 uppercase tracking-widest">Thuộc danh mục (Cha)</label>
                            {isParentWithChildren ? (
                                <div className="flex items-start gap-2 p-3 bg-orange-50 rounded-xl text-orange-600 border border-orange-100 mb-2">
                                    <AlertCircle size={16} className="mt-0.5 shrink-0" />
                                    <p className="text-[11px] font-medium italic">Danh mục này đang có danh mục con, nên không thể chuyển nó thành danh mục con của mục khác (để giữ tối đa 2 cấp).</p>
                                </div>
                            ) : (
                                <select 
                                    className="w-full px-4 py-3 bg-gray-50 border border-transparent focus:border-primary focus:bg-white outline-none rounded-xl transition-all font-semibold appearance-none disabled:bg-gray-100 disabled:text-gray-400"
                                    value={formData.parent}
                                    onChange={(e) => setFormData({...formData, parent: e.target.value})}
                                    disabled={isParentWithChildren}
                                >
                                    <option value="">--- Danh mục gốc (Level 1) ---</option>
                                    {availableRoots.map(cat => (
                                        <option key={cat._id} value={cat._id}>{cat.name}</option>
                                    ))}
                                </select>
                            )}
                        </div>

                        <div>
                            <label className="block text-[10px] font-bold text-gray-400 mb-1 uppercase tracking-widest">Đường dẫn (Slug)</label>
                            <input type="text" placeholder="Ví dụ: honda" className="w-full px-4 py-3 bg-gray-50 border border-transparent focus:border-primary focus:bg-white outline-none rounded-xl transition-all font-semibold"
                                value={formData.slug} onChange={(e) => setFormData({...formData, slug: e.target.value.toLowerCase().replace(/ /g, '-')})} required />
                        </div>
                        
                        <div>
                            <label className="block text-[10px] font-bold text-gray-400 mb-1 uppercase tracking-widest">Mô tả ngắn</label>
                            <textarea placeholder="Mô tả về danh mục này..." className="w-full px-4 py-3 bg-gray-50 border border-transparent focus:border-primary focus:bg-white outline-none rounded-xl transition-all font-semibold h-24 resize-none"
                                value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})} />
                        </div>
                        
                        <div className="flex gap-3">
                            <button type="submit" className={`flex-grow btn-primary shadow-lg ${editingId ? 'bg-orange-500 hover:bg-orange-600 shadow-orange-500/20' : 'shadow-red-500/20'}`}>
                                {editingId ? 'Cập nhật' : 'Tạo danh mục'}
                            </button>
                            {editingId && (
                                <button type="button" onClick={cancelEdit} className="p-3 bg-gray-100 text-gray-500 rounded-xl hover:bg-gray-200 transition-all">
                                    <X size={20} />
                                </button>
                            )}
                        </div>
                        {message && <p className={`text-center text-xs font-bold ${message.includes('Lỗi') ? 'text-red-500' : 'text-green-500'}`}>{message}</p>}
                    </form>
                </div>

                {/* Danh sách danh mục */}
                <div className="lg:col-span-2 flex flex-col gap-6">
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                        <table className="w-full text-left border-collapse">
                            <thead className="bg-gray-50 border-b border-gray-100">
                                <tr>
                                    <th className="px-6 py-4 text-[10px] font-bold text-gray-400 uppercase tracking-widest">Tên & Phân cấp</th>
                                    <th className="px-6 py-4 text-[10px] font-bold text-gray-400 uppercase tracking-widest">Slug</th>
                                    <th className="px-6 py-4 text-[10px] font-bold text-gray-400 uppercase tracking-widest text-right">Hành động</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50">
                                {categories.length > 0 ? categories.map((cat) => (
                                    <tr key={cat._id} className={`hover:bg-gray-50/50 transition-colors group ${editingId === cat._id ? 'bg-orange-50/50' : ''}`}>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                {cat.parent ? (
                                                    <>
                                                        <span className="text-gray-300 ml-4 font-light">L_</span>
                                                        <span className="text-sm font-medium text-gray-400">{cat.parent.name}</span>
                                                        <ChevronRight size={14} className="text-gray-300" />
                                                        <span className="font-bold text-gray-800">{cat.name}</span>
                                                    </>
                                                ) : (
                                                    <>
                                                        <div className="w-8 h-8 bg-red-50 rounded-lg flex items-center justify-center text-primary font-bold shadow-sm shadow-red-100">
                                                            {cat.name.charAt(0)}
                                                        </div>
                                                        <span className="font-black text-gray-800 uppercase tracking-tight">{cat.name}</span>
                                                    </>
                                                )}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-xs text-gray-400 font-mono italic">{cat.slug}</td>
                                        <td className="px-6 py-4 text-right">
                                            <div className="flex justify-end gap-2">
                                                <button onClick={() => handleEdit(cat)} className="p-2 text-gray-300 hover:text-orange-500 hover:bg-orange-50 rounded-xl transition-all">
                                                    <Edit3 size={18} />
                                                </button>
                                                <button onClick={() => handleDelete(cat._id)} className="p-2 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all">
                                                    <Trash2 size={18} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                )) : (
                                    <tr>
                                        <td colSpan={3} className="px-6 py-10 text-center text-gray-400 font-medium italic">Chưa có danh mục nào. Hãy tạo loại xe đầu tiên!</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination */}
                    {totalPages > 1 && (
                        <div className="flex justify-center items-center gap-2">
                            <button 
                                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                                disabled={currentPage === 1}
                                className="px-4 py-2 bg-white border border-gray-100 rounded-xl font-bold text-sm disabled:opacity-50 hover:bg-gray-50 transition-all"
                            >
                                Trước
                            </button>
                            {[...Array(totalPages)].map((_, i) => (
                                <button
                                    key={i + 1}
                                    onClick={() => setCurrentPage(i + 1)}
                                    className={`w-10 h-10 rounded-xl font-bold text-sm transition-all ${currentPage === i + 1 ? 'bg-primary text-white shadow-lg shadow-red-500/20' : 'bg-white border border-gray-100 text-gray-400 hover:bg-gray-50'}`}
                                >
                                    {i + 1}
                                </button>
                            ))}
                            <button 
                                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                                disabled={currentPage === totalPages}
                                className="px-4 py-2 bg-white border border-gray-100 rounded-xl font-bold text-sm disabled:opacity-50 hover:bg-gray-50 transition-all"
                            >
                                Sau
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default AdminCategories;
