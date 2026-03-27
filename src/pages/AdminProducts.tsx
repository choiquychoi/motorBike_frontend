import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { 
    Trash2, Plus, Edit3, X, Image as ImageIcon, Search, 
    Package, Settings, DollarSign, Layout, ChevronRight,
    CheckCircle2, AlertCircle, Loader2, Camera, PlusCircle,
    Archive, ArrowRight, Filter, SortAsc
} from 'lucide-react';
import { useDebounce } from '../hooks/useDebounce'; // Giả định em có hook này, nếu chưa anh sẽ tạo

interface Category {
    _id: string;
    name: string;
    parent?: string;
}

interface Product {
    _id: string;
    name: string;
    slug: string;
    price: number;
    category: Category;
    stock: number;
    images: string[];
    description: string;
    isFeatured: boolean;
    specs: {
        engine?: string;
        power?: string;
        fuel?: string;
        brakes?: string;
        tires?: string;
        weight?: string;
    };
}

const AdminProducts: React.FC = () => {
    const [products, setProducts] = useState<Product[]>([]);
    const [categories, setCategories] = useState<Category[]>([]);
    const [loading, setLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [statusMsg, setStatusMsg] = useState<{type: 'success' | 'error', text: string} | null>(null);

    // Filters & Pagination State
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [searchTerm, setSearchTerm] = useState('');
    const debouncedSearch = useDebounce(searchTerm, 500); // Đợi 500ms
    
    const [filterCategory, setFilterCategory] = useState('');
    const [filterStock, setFilterStock] = useState('');
    const [sortOption, setSortOption] = useState('newest');

    const [formData, setFormData] = useState({
        name: '',
        slug: '',
        description: '',
        price: 0,
        category: '',
        stock: 0,
        images: [''],
        isFeatured: false,
        specs: {
            engine: '',
            power: '',
            fuel: '',
            brakes: '',
            tires: '',
            weight: ''
        }
    });

    useEffect(() => {
        fetchProducts();
    }, [currentPage, debouncedSearch, filterCategory, filterStock, sortOption]);

    useEffect(() => {
        fetchCategories();
    }, []);

    const fetchProducts = async () => {
        setLoading(true);
        try {
            const res = await axios.get(`http://localhost:5000/api/products`, {
                params: {
                    page: currentPage,
                    limit: 8,
                    search: debouncedSearch,
                    categorySlug: filterCategory,
                    stockStatus: filterStock,
                    sort: sortOption
                }
            });
            setProducts(res.data.products);
            setTotalPages(res.data.totalPages);
        } catch (err) {
            console.error('Lỗi lấy sản phẩm:', err);
        } finally {
            setLoading(false);
        }
    };

    const fetchCategories = async () => {
        try {
            const res = await axios.get('http://localhost:5000/api/categories?limit=100');
            setCategories(res.data.categories || []);
        } catch (err) {
            console.error('Lỗi lấy danh mục:', err);
        }
    };

    const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const name = e.target.value;
        const slug = name.toLowerCase()
            .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
            .replace(/[đĐ]/g, 'd')
            .replace(/([^0-9a-z-\s])/g, '')
            .replace(/(\s+)/g, '-')
            .replace(/-+/g, '-')
            .replace(/^-+|-+$/g, '');
        setFormData({ ...formData, name, slug });
    };

    const formatPriceDisplay = (value: number) => {
        return value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
    };

    const handlePriceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value.replace(/\D/g, '');
        setFormData({ ...formData, price: Number(value) });
    };

    const handleEdit = (product: Product) => {
        setEditingId(product._id);
        setFormData({
            name: product.name,
            slug: product.slug,
            description: product.description,
            price: product.price,
            category: product.category._id,
            stock: product.stock,
            images: product.images.length > 0 ? product.images : [''],
            isFeatured: product.isFeatured || false,
            specs: {
                engine: product.specs?.engine || '',
                power: product.specs?.power || '',
                fuel: product.specs?.fuel || '',
                brakes: product.specs?.brakes || '',
                tires: product.specs?.tires || '',
                weight: product.specs?.weight || ''
            }
        });
        setShowForm(true);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleDelete = async (id: string) => {
        if (!window.confirm('Bạn có chắc chắn muốn xóa sản phẩm này?')) return;
        try {
            const token = localStorage.getItem('adminToken');
            await axios.delete(`http://localhost:5000/api/products/${id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            fetchProducts();
            showStatus('success', 'Đã xóa sản phẩm thành công');
        } catch (err) {
            showStatus('error', 'Lỗi khi xóa sản phẩm');
        }
    };

    const showStatus = (type: 'success' | 'error', text: string) => {
        setStatusMsg({ type, text });
        setTimeout(() => setStatusMsg(null), 3000);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            const token = localStorage.getItem('adminToken');
            const cleanImages = formData.images.filter(img => img.trim() !== '');
            const dataToSubmit = { ...formData, images: cleanImages };

            if (editingId) {
                await axios.put(`http://localhost:5000/api/products/${editingId}`, dataToSubmit, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                showStatus('success', 'Cập nhật sản phẩm thành công');
            } else {
                await axios.post('http://localhost:5000/api/products', dataToSubmit, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                showStatus('success', 'Đã đăng bán xe mới');
            }
            
            setTimeout(() => {
                setShowForm(false);
                setEditingId(null);
                setFormData({
                    name: '', slug: '', description: '', price: 0, category: '', stock: 0, images: [''], isFeatured: false,
                    specs: { engine: '', power: '', fuel: '', brakes: '', tires: '', weight: '' }
                });
                fetchProducts();
            }, 1000);
        } catch (err: any) {
            showStatus('error', err.response?.data?.message || 'Có lỗi xảy ra');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#F8F9FA] font-sans pb-20">
            {/* Top Bar Navigation */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10 border-b border-gray-200 pb-8 pt-4">
                <div>
                    <h2 className="text-3xl font-black text-secondary tracking-tighter uppercase italic flex items-center gap-3">
                        <div className="w-12 h-12 bg-primary rounded-2xl flex items-center justify-center text-white shadow-lg shadow-red-500/20">
                            <Package size={24} />
                        </div>
                        Quản lý <span className="text-primary underline decoration-4 decoration-red-100 underline-offset-8">Sản phẩm</span>
                    </h2>
                </div>
                {!showForm && (
                    <button onClick={() => setShowForm(true)} className="group bg-secondary hover:bg-primary text-white flex items-center gap-3 px-8 py-4 rounded-2xl font-black uppercase tracking-widest transition-all shadow-xl hover:-translate-y-1">
                        <PlusCircle size={20} className="group-hover:rotate-90 transition-transform duration-300" /> Đăng bán xe ngay
                    </button>
                )}
            </div>

            {/* Notification Toast */}
            {statusMsg && (
                <div className={`fixed top-10 right-10 z-[100] flex items-center gap-4 px-8 py-5 rounded-[2rem] shadow-2xl animate-in fade-in slide-in-from-right-10 ${statusMsg.type === 'success' ? 'bg-green-600 text-white' : 'bg-red-600 text-white'}`}>
                    {statusMsg.type === 'success' ? <CheckCircle2 size={24} /> : <AlertCircle size={24} />}
                    <span className="font-black uppercase tracking-wider text-sm">{statusMsg.text}</span>
                </div>
            )}

            {showForm ? (
                <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-4 gap-8 animate-in fade-in slide-in-from-bottom-10 duration-700">
                    {/* Left Column (3/4) - Detailed Info */}
                    <div className="lg:col-span-3 space-y-8">
                        {/* Section: Basic Info */}
                        <div className="bg-white rounded-[2.5rem] p-10 shadow-sm border border-gray-100">
                            <div className="flex items-center gap-4 mb-10">
                                <span className="w-2 h-8 bg-primary rounded-full"></span>
                                <h3 className="text-xl font-black uppercase italic tracking-tight text-secondary">Thông tin cơ bản</h3>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                <div className="md:col-span-2">
                                    <label className="text-xs font-black uppercase text-gray-400 tracking-[0.2em] mb-3 block">Tên xe máy chính thức</label>
                                    <input type="text" placeholder="Nhập tên xe (Ví dụ: Honda SH 160i 2024)" className="ux-input text-lg"
                                        value={formData.name} onChange={handleNameChange} required />
                                </div>
                                <div>
                                    <label className="text-xs font-black uppercase text-gray-400 tracking-[0.2em] mb-3 block">Đường dẫn tự động (Slug)</label>
                                    <div className="ux-input bg-gray-50 flex items-center gap-3 text-gray-400 font-mono text-xs overflow-hidden">
                                        <span className="shrink-0 text-gray-300">/product/</span>
                                        <span className="truncate">{formData.slug || '...'}</span>
                                    </div>
                                </div>
                                <div>
                                    <label className="text-xs font-black uppercase text-gray-400 tracking-[0.2em] mb-3 block">Hãng xe / Loại xe chi tiết</label>
                                    <select className="ux-input appearance-none cursor-pointer" value={formData.category} onChange={(e) => setFormData({...formData, category: e.target.value})} required>
                                        <option value="">Chọn hãng xe (ví dụ: Honda, Yamaha...)</option>
                                        {categories
                                            .filter(cat => cat.parent) 
                                            .map(cat => (
                                                <option key={cat._id} value={cat._id}>
                                                    {(cat.parent as any).name} → {cat.name}
                                                </option>
                                            ))
                                        }
                                    </select>
                                    <p className="text-[10px] text-primary font-bold mt-2 italic">* Bắt buộc chọn danh mục chi tiết (Hãng xe) để hệ thống phân loại chính xác.</p>
                                </div>
                                <div className="md:col-span-2">
                                    <label className="text-xs font-black uppercase text-gray-400 tracking-[0.2em] mb-3 block">Mô tả sản phẩm chuyên sâu</label>
                                    <textarea className="ux-input h-64 resize-none py-6 leading-relaxed" placeholder="Viết mô tả hấp dẫn về chiếc xe này..."
                                        value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})} required />
                                </div>
                            </div>
                        </div>

                        {/* Section: Technical Specs */}
                        <div className="bg-white rounded-[2.5rem] p-10 shadow-sm border border-gray-100">
                            <div className="flex items-center gap-4 mb-10">
                                <span className="w-2 h-8 bg-blue-500 rounded-full"></span>
                                <h3 className="text-xl font-black uppercase italic tracking-tight text-secondary">Thông số kỹ thuật</h3>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8">
                                {[
                                    { k: 'engine', l: 'Động cơ' },
                                    { k: 'power', l: 'Công suất' },
                                    { k: 'fuel', l: 'Nhiên liệu' },
                                    { k: 'brakes', l: 'Hệ thống phanh' },
                                    { k: 'tires', l: 'Kích thước lốp' },
                                    { k: 'weight', l: 'Trọng lượng' }
                                ].map((spec) => (
                                    <div key={spec.k}>
                                        <label className="text-[10px] font-black uppercase text-gray-400 tracking-widest mb-2 block">{spec.l}</label>
                                        <input type="text" placeholder="..." className="ux-input py-3 text-sm"
                                            value={(formData.specs as any)[spec.k]} 
                                            onChange={(e) => setFormData({...formData, specs: {...formData.specs, [spec.k]: e.target.value}})} />
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Right Column (1/4) - Sidebar Controls */}
                    <div className="space-y-8">
                        {/* Card: Price & Stock */}
                        <div className="bg-white rounded-[2.5rem] p-8 shadow-sm border border-gray-100 space-y-8">
                            <div>
                                <label className="text-xs font-black uppercase text-gray-400 tracking-widest mb-4 block flex items-center gap-2"><DollarSign size={14}/> Giá bán niêm yết</label>
                                <div className="relative group/price">
                                    <input 
                                        type="text" 
                                        className="w-full bg-gray-50 border-2 border-transparent focus:border-primary focus:bg-white rounded-2xl p-5 outline-none font-black text-2xl text-primary transition-all pr-16"
                                        placeholder="0"
                                        value={formData.price === 0 ? '' : formatPriceDisplay(formData.price)}
                                        onChange={handlePriceChange}
                                        required 
                                    />
                                    <span className="absolute right-6 top-1/2 -translate-y-1/2 font-black text-gray-300 italic">₫</span>
                                </div>
                            </div>
                            <div>
                                <label className="text-xs font-black uppercase text-gray-400 tracking-widest mb-4 block">Số lượng xe trong kho</label>
                                <input type="number" className="ux-input font-bold" value={formData.stock} onChange={(e) => setFormData({...formData, stock: Number(e.target.value)})} required />
                            </div>
                            <label className="flex items-center gap-4 p-5 bg-gray-50 rounded-2xl cursor-pointer hover:bg-red-50 transition-colors border-2 border-transparent hover:border-red-100 group">
                                <input type="checkbox" className="w-6 h-6 accent-primary rounded-lg" checked={formData.isFeatured} 
                                    onChange={(e) => setFormData({...formData, isFeatured: e.target.checked})} />
                                <span className="font-black text-gray-600 uppercase text-xs tracking-widest group-hover:text-primary">Sản phẩm nổi bật</span>
                            </label>
                        </div>

                        {/* Card: Image Management */}
                        <div className="bg-white rounded-[2.5rem] p-8 shadow-sm border border-gray-100 space-y-6">
                            <div className="flex justify-between items-center mb-2">
                                <h4 className="text-xs font-black uppercase tracking-widest text-gray-400 flex items-center gap-2"><Camera size={14}/> Hình ảnh xe</h4>
                                <button type="button" onClick={() => setFormData({...formData, images: [...formData.images, '']})} className="w-8 h-8 bg-blue-50 text-blue-500 rounded-full flex items-center justify-center hover:bg-blue-500 hover:text-white transition-all"><Plus size={16} /></button>
                            </div>

                            <div className="space-y-4 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
                                {formData.images.map((url, index) => (
                                    <div key={index} className="group/img relative">
                                        <div className="flex gap-2 mb-2">
                                            <input type="text" placeholder="URL ảnh..." className="ux-input text-[10px] py-2 flex-grow bg-gray-50"
                                                value={url} onChange={(e) => {
                                                    const newImages = [...formData.images];
                                                    newImages[index] = e.target.value;
                                                    setFormData({ ...formData, images: newImages });
                                                }} />
                                            {formData.images.length > 1 && (
                                                <button type="button" onClick={() => setFormData({...formData, images: formData.images.filter((_, i) => i !== index)})} className="text-gray-300 hover:text-red-500"><Trash2 size={16} /></button>
                                            )}
                                        </div>
                                        {url && (
                                            <div className="aspect-video rounded-2xl bg-gray-100 border border-gray-50 overflow-hidden relative shadow-inner">
                                                <img src={url} alt="" className="w-full h-full object-cover group-hover/img:scale-110 transition-transform duration-700" onError={(e: any) => e.target.src = 'https://placehold.co/400x300?text=Invalid+URL'} />
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Sticky Action Buttons */}
                        <div className="sticky bottom-10 space-y-4 pt-6">
                            <button type="submit" disabled={isSubmitting} className="w-full bg-secondary hover:bg-black text-white py-6 rounded-3xl font-black uppercase tracking-[0.3em] shadow-2xl transition-all hover:-translate-y-1 flex items-center justify-center gap-4 disabled:opacity-70 italic">
                                {isSubmitting ? <Loader2 className="animate-spin" /> : editingId ? 'Cập nhật xe' : 'Đăng bán ngay'} <ArrowRight size={20} />
                            </button>
                            <button type="button" onClick={() => {setShowForm(false); setEditingId(null);}} className="w-full bg-white text-gray-400 hover:text-gray-800 py-4 rounded-3xl font-bold uppercase tracking-widest text-xs border-2 border-gray-100 transition-all">Hủy bỏ</button>
                        </div>
                    </div>
                </form>
            ) : (
                <div className="space-y-8 animate-in fade-in slide-in-from-bottom-6 duration-500">
                    {/* Integrated Search & Filter Bar */}
                    <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
                        {/* Search Bar (Debounced) */}
                        <div className="lg:col-span-2 bg-white rounded-2xl p-4 pl-6 shadow-sm border border-gray-100 flex items-center gap-4 focus-within:ring-2 ring-primary/20 transition-all">
                            <Search className="text-gray-300" size={20} />
                            <input 
                                type="text" 
                                placeholder="Tìm kiếm mẫu xe máy..." 
                                className="bg-transparent outline-none flex-grow font-bold text-gray-700 placeholder:text-gray-300"
                                value={searchTerm}
                                onChange={(e) => {setSearchTerm(e.target.value); setCurrentPage(1);}}
                            />
                        </div>

                        {/* Category Filter */}
                        <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 flex items-center gap-3">
                            <Filter size={18} className="text-primary" />
                            <select className="bg-transparent outline-none flex-grow font-bold text-gray-600 text-sm cursor-pointer" 
                                value={filterCategory} onChange={(e) => {setFilterCategory(e.target.value); setCurrentPage(1);}}>
                                <option value="">Tất cả danh mục</option>
                                {categories.map(cat => <option key={cat._id} value={cat.slug}>{cat.name}</option>)}
                            </select>
                        </div>

                        {/* Stock Filter */}
                        <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 flex items-center gap-3">
                            <Package size={18} className="text-blue-500" />
                            <select className="bg-transparent outline-none flex-grow font-bold text-gray-600 text-sm cursor-pointer"
                                value={filterStock} onChange={(e) => {setFilterStock(e.target.value); setCurrentPage(1);}}>
                                <option value="">Tất cả trạng thái</option>
                                <option value="inStock">Còn hàng</option>
                                <option value="outOfStock">Hết hàng</option>
                            </select>
                        </div>

                        {/* Sorting */}
                        <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 flex items-center gap-3">
                            <SortAsc size={18} className="text-orange-500" />
                            <select className="bg-transparent outline-none flex-grow font-bold text-gray-600 text-sm cursor-pointer"
                                value={sortOption} onChange={(e) => setSortOption(e.target.value)}>
                                <option value="newest">Mới nhất</option>
                                <option value="oldest">Cũ nhất</option>
                                <option value="price_asc">Giá: Thấp → Cao</option>
                                <option value="price_desc">Giá: Cao → Thấp</option>
                                <option value="name_az">Tên: A → Z</option>
                            </select>
                        </div>
                    </div>

                    {/* Data Table */}
                    <div className="bg-white rounded-[3rem] shadow-xl shadow-gray-200/50 border border-gray-100 overflow-hidden">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-gray-50/50">
                                    <th className="px-10 py-8 text-[11px] font-black text-gray-400 uppercase tracking-[0.25em]">Sản phẩm & Thông tin</th>
                                    <th className="px-10 py-8 text-[11px] font-black text-gray-400 uppercase tracking-[0.25em]">Loại xe</th>
                                    <th className="px-10 py-8 text-[11px] font-black text-gray-400 uppercase tracking-[0.25em]">Giá niêm yết</th>
                                    <th className="px-10 py-8 text-[11px] font-black text-gray-400 uppercase tracking-[0.25em]">Trạng thái</th>
                                    <th className="px-10 py-8 text-[11px] font-black text-gray-400 uppercase tracking-[0.25em] text-right">Thao tác</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50">
                                {loading ? (
                                    <tr><td colSpan={5} className="px-10 py-40 text-center"><Loader2 className="animate-spin h-12 w-12 text-primary mx-auto" /></td></tr>
                                ) : products.length > 0 ? products.map((product) => (
                                    <tr key={product._id} className="group hover:bg-primary/[0.02] transition-colors">
                                        <td className="px-10 py-8">
                                            <div className="flex items-center gap-6">
                                                <div className="w-24 h-18 bg-gray-100 rounded-2xl overflow-hidden shrink-0 border border-gray-100 shadow-inner relative group-hover:scale-105 transition-transform duration-500">
                                                    {product.images?.[0] ? <img src={product.images[0]} alt="" className="w-full h-full object-cover" /> : <ImageIcon size={24} className="text-gray-300 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />}
                                                    {product.isFeatured && <div className="absolute top-0 right-0 bg-primary text-white text-[8px] px-2 py-0.5 font-black uppercase rounded-bl-lg animate-pulse">HOT</div>}
                                                </div>
                                                <div>
                                                    <div className="font-black text-secondary group-hover:text-primary transition-colors text-lg italic uppercase tracking-tight line-clamp-1">{product.name}</div>
                                                    <div className="flex items-center gap-2 mt-1">
                                                        <span className="text-[10px] font-black text-gray-300 uppercase tracking-widest">#{product._id.slice(-6).toUpperCase()}</span>
                                                        <span className="w-1 h-1 bg-gray-200 rounded-full"></span>
                                                        <span className="text-[10px] font-bold text-gray-400 italic">Slug: {product.slug}</span>
                                                    </div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-10 py-8">
                                            <span className="px-4 py-1.5 bg-secondary text-white rounded-xl text-[10px] font-black uppercase tracking-widest">{product.category?.name}</span>
                                        </td>
                                        <td className="px-10 py-8">
                                            <div className="font-black text-secondary text-xl italic tracking-tighter">
                                                {product.price.toLocaleString('vi-VN')}<span className="text-sm ml-1">₫</span>
                                            </div>
                                        </td>
                                        <td className="px-10 py-8">
                                            {product.stock > 0 ? (
                                                <div className="flex items-center gap-2 text-green-500 bg-green-50 px-3 py-1.5 rounded-xl w-fit border border-green-100">
                                                    <div className="w-2 h-2 bg-green-500 rounded-full animate-ping"></div>
                                                    <span className="text-[11px] font-black uppercase">Còn {product.stock} xe</span>
                                                </div>
                                            ) : (
                                                <div className="flex items-center gap-2 text-red-500 bg-red-50 px-3 py-1.5 rounded-xl w-fit border border-red-100">
                                                    <AlertCircle size={14} />
                                                    <span className="text-[11px] font-black uppercase">Hết hàng</span>
                                                </div>
                                            )}
                                        </td>
                                        <td className="px-10 py-8 text-right">
                                            <div className="flex justify-end gap-3 opacity-0 group-hover:opacity-100 transition-all translate-x-4 group-hover:translate-x-0">
                                                <button onClick={() => handleEdit(product)} className="w-12 h-12 bg-white text-orange-500 border border-orange-100 hover:bg-orange-500 hover:text-white rounded-2xl flex items-center justify-center transition-all shadow-sm"><Edit3 size={18} /></button>
                                                <button onClick={() => handleDelete(product._id)} className="w-12 h-12 bg-white text-red-500 border border-red-100 hover:bg-red-500 hover:text-white rounded-2xl flex items-center justify-center transition-all shadow-sm"><Trash2 size={18} /></button>
                                            </div>
                                        </td>
                                    </tr>
                                )) : (
                                    <tr>
                                        <td colSpan={5} className="px-10 py-40 text-center">
                                            <div className="w-32 h-32 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-8 text-gray-200 shadow-inner"><Archive size={48} /></div>
                                            <h4 className="text-xl font-black text-gray-400 uppercase italic tracking-widest">Kho hàng trống rỗng</h4>
                                            <p className="text-gray-300 font-bold mt-2">Hãy bắt đầu đăng bán chiếc xe đầu tiên của bạn!</p>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination UX - Luôn hiển thị nếu có nhiều hơn 1 trang */}
                    {totalPages > 1 && (
                        <div className="flex justify-center items-center gap-4 mt-12 py-10 border-t border-gray-100">
                            <button 
                                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                                disabled={currentPage === 1}
                                className="px-6 py-4 bg-white border-2 border-gray-100 rounded-2xl font-bold text-gray-400 disabled:opacity-30 hover:text-secondary hover:border-secondary transition-all uppercase text-[10px] tracking-widest"
                            >
                                Trước
                            </button>

                            <div className="flex items-center gap-3">
                                {[...Array(totalPages)].map((_, i) => (
                                    <button 
                                        key={i + 1} 
                                        onClick={() => setCurrentPage(i + 1)}
                                        className={`w-14 h-14 rounded-3xl font-black text-sm transition-all shadow-lg ${currentPage === i + 1 ? 'bg-secondary text-white scale-110 shadow-gray-400/20' : 'bg-white border-2 border-gray-100 text-gray-400 hover:bg-gray-50 hover:border-gray-200'}`}
                                    >
                                        {i + 1}
                                    </button>
                                ))}
                            </div>

                            <button 
                                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                                disabled={currentPage === totalPages}
                                className="px-6 py-4 bg-white border-2 border-gray-100 rounded-2xl font-bold text-gray-400 disabled:opacity-30 hover:text-secondary hover:border-secondary transition-all uppercase text-[10px] tracking-widest"
                            >
                                Sau
                            </button>
                        </div>
                    )}
                </div>
            )}

            <style dangerouslySetInnerHTML={{ __html: `
                .ux-input {
                    width: 100%;
                    padding: 1.25rem 1.5rem;
                    background-color: #fff;
                    border: 2px solid #F1F5F9;
                    border-radius: 1.5rem;
                    outline: none;
                    font-weight: 700;
                    color: #1E293B;
                    transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
                }
                .ux-input:focus {
                    border-color: #EF4444;
                    background-color: #fff;
                    box-shadow: 0 20px 25px -5px rgba(239, 68, 68, 0.1), 0 8px 10px -6px rgba(239, 68, 68, 0.1);
                    transform: translateY(-2px);
                }
                .ux-input::placeholder {
                    color: #CBD5E1;
                    font-style: italic;
                    font-weight: 500;
                }
                .custom-scrollbar::-webkit-scrollbar {
                    width: 5px;
                }
                .custom-scrollbar::-webkit-scrollbar-track {
                    background: #f8fafc;
                }
                .custom-scrollbar::-webkit-scrollbar-thumb {
                    background: #e2e8f0;
                    border-radius: 10px;
                }
                .custom-scrollbar::-webkit-scrollbar-thumb:hover {
                    background: #cbd5e1;
                }
            `}} />
        </div>
    );
};

export default AdminProducts;
