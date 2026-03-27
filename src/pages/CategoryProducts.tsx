import React, { useState, useEffect } from 'react';
import { useParams, Link, useSearchParams } from 'react-router-dom';
import axios from 'axios';
import { Helmet } from 'react-helmet-async';
import { 
    ShoppingCart, Search, Filter, ChevronRight, 
    Bike, AlertCircle, Star, ArrowRight,
    ArrowUpDown, SlidersHorizontal, Check, DollarSign, X
} from 'lucide-react';
import { useDebounce } from '../hooks/useDebounce';
import { useCart } from '../context/CartContext';

interface Product {
    _id: string;
    name: string;
    price: number;
    slug: string;
    images: string[];
    stock: number;
    isFeatured: boolean;
    category: {
        name: string;
        slug: string;
    };
}

const ProductCard: React.FC<{ product: Product }> = ({ product }) => {
    const { addToCart } = useCart();

    const handleAddToCart = (e: React.MouseEvent) => {
        e.preventDefault(); // Ngăn chặn việc chuyển hướng đến trang chi tiết khi bấm vào nút
        e.stopPropagation(); // Ngăn chặn sự kiện lan truyền
        addToCart(product, 1);
        alert(`Đã thêm ${product.name} vào giỏ hàng!`);
    };

    return (
        <div className="group bg-white rounded-[2rem] overflow-hidden border-2 border-transparent hover:border-primary/30 hover:shadow-[0_30px_60px_rgba(239,68,68,0.15)] transition-all duration-700 relative flex flex-col h-full transform hover:-translate-y-4">
            {/* Image Area */}
            <div className="aspect-[4/3] bg-gray-50 relative overflow-hidden">
                <Link to={`/product/${product.slug}`}>
                    {product.images && product.images.length > 0 ? (
                        <img src={product.images[0]} alt={product.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-1000" />
                    ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center text-gray-300">
                            <Bike size={48} className="mb-2 opacity-20" />
                            <span className="text-[10px] font-black uppercase tracking-widest italic">Motorbike Shop</span>
                        </div>
                    )}
                </Link>
                
                <div className="absolute top-5 left-5 flex flex-col gap-2">
                    {product.isFeatured && (
                        <div className="bg-primary text-white text-[9px] font-black px-4 py-2 rounded-full shadow-lg shadow-red-500/30 uppercase tracking-[0.2em] flex items-center gap-2 animate-pulse">
                            <Star size={10} fill="currentColor" /> Siêu cấp
                        </div>
                    )}
                    <div className="bg-secondary/90 backdrop-blur-xl text-white text-[9px] font-black px-4 py-2 rounded-full uppercase tracking-[0.2em]">
                        {product.category.name}
                    </div>
                </div>

                {product.stock <= 0 && (
                    <div className="absolute inset-0 bg-white/70 backdrop-blur-[4px] flex items-center justify-center z-10">
                        <div className="bg-white px-8 py-3 rounded-2xl shadow-2xl border-2 border-red-500 text-red-500 font-black uppercase italic text-sm tracking-[0.2em] -rotate-12">
                            Hết hàng
                        </div>
                    </div>
                )}
            </div>

            {/* Info Area */}
            <div className="p-8 flex flex-col flex-grow">
                <Link to={`/product/${product.slug}`} className="block mb-4">
                    <h3 className="font-black text-secondary group-hover:text-primary transition-colors text-xl italic uppercase tracking-tighter line-clamp-2 leading-tight">
                        {product.name}
                    </h3>
                </Link>
                
                <div className="mt-auto pt-6 flex flex-col gap-5 border-t border-gray-50">
                    <div className="flex items-end justify-between">
                        <div>
                            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1.5">Giá ưu đãi</p>
                            <p className="text-3xl font-black text-primary italic tracking-tighter">
                                {product.price.toLocaleString('vi-VN')}<span className="text-sm ml-1 uppercase">₫</span>
                            </p>
                        </div>
                        {product.stock > 0 && (
                            <button 
                                onClick={handleAddToCart}
                                className="w-12 h-12 bg-gray-50 rounded-2xl flex items-center justify-center text-gray-400 hover:bg-primary hover:text-white hover:rotate-[360deg] active:scale-90 transition-all duration-700 shadow-inner"
                                title="Thêm vào giỏ hàng"
                            >
                                <ShoppingCart size={20} />
                            </button>
                        )}
                    </div>

                    <Link 
                        to={`/product/${product.slug}`} 
                        className="w-full py-5 bg-gray-900 text-white rounded-[1.25rem] text-center text-[11px] font-black uppercase tracking-[0.3em] transition-all flex items-center justify-center gap-3 hover:bg-primary hover:shadow-xl hover:shadow-red-500/20 active:scale-95"
                    >
                        Khám phá ngay <ArrowRight size={16} />
                    </Link>
                </div>
            </div>
        </div>
    );
};


const CategoryProducts: React.FC = () => {
    const { slug } = useParams<{ slug: string }>();
    const [searchParams, setSearchParams] = useSearchParams();
    
    // Filters State from URL
    const pageParam = parseInt(searchParams.get('page') || '1');
    const minPriceParam = searchParams.get('minPrice') || '';
    const maxPriceParam = searchParams.get('maxPrice') || '';
    const sortParam = searchParams.get('sort') || 'newest';
    const stockParam = searchParams.get('stockStatus') || '';

    // Check if any filter is active
    const isFiltered = minPriceParam || maxPriceParam || stockParam || sortParam !== 'newest';

    const [minPriceInput, setMinPriceInput] = useState(minPriceParam);
    const [maxPriceInput, setMaxPriceInput] = useState(maxPriceParam);
    const debouncedMinPrice = useDebounce(minPriceInput, 800);
    const debouncedMaxPrice = useDebounce(maxPriceInput, 800);

    const [products, setProducts] = useState<Product[]>([]);
    const [category, setCategory] = useState<any>(null);
    const [subCategories, setSubCategories] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [totalPages, setTotalPages] = useState(1);
    const [totalProducts, setTotalProducts] = useState(0);

    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        if (debouncedMinPrice) params.set('minPrice', debouncedMinPrice); else params.delete('minPrice');
        if (debouncedMaxPrice) params.set('maxPrice', debouncedMaxPrice); else params.delete('maxPrice');
        setSearchParams(params, { replace: true });
    }, [debouncedMinPrice, debouncedMaxPrice]);

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            try {
                const res = await axios.get(`http://localhost:5000/api/products`, {
                    params: {
                        categorySlug: slug,
                        page: pageParam,
                        limit: 12,
                        minPrice: minPriceParam,
                        maxPrice: maxPriceParam,
                        sort: sortParam,
                        stockStatus: stockParam
                    }
                });
                setProducts(res.data.products);
                setTotalPages(res.data.totalPages);
                setTotalProducts(res.data.totalProducts);

                const catAllRes = await axios.get(`http://localhost:5000/api/categories?limit=100`);
                const current = catAllRes.data.categories?.find((c: any) => c.slug === slug);
                setCategory(current);
                
                if (current) {
                    const subs = catAllRes.data.categories?.filter((c: any) => c.parent && c.parent._id === current._id);
                    setSubCategories(subs || []);
                }
            } catch (err) {
                console.error('Lỗi lấy dữ liệu:', err);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
        // Cuộn lên đầu nhẹ nhàng khi dữ liệu thay đổi
        if (pageParam !== 1) window.scrollTo({ top: 0, behavior: 'smooth' });
    }, [slug, pageParam, minPriceParam, maxPriceParam, sortParam, stockParam]);

    const updateFilter = (key: string, value: string) => {
        const newParams = new URLSearchParams(window.location.search);
        if (value) newParams.set(key, value); else newParams.delete(key);
        
        // CHỈ reset về trang 1 nếu cái thay đổi KHÔNG PHẢI là số trang
        if (key !== 'page') {
            newParams.set('page', '1');
        }

        setSearchParams(newParams);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const clearAllFilters = () => {
        setMinPriceInput('');
        setMaxPriceInput('');
        setSearchParams({ page: '1' });
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    return (
        <div className="bg-[#FCFCFC] min-h-screen pb-32 font-sans">
            <Helmet>
                <title>{`${category?.name || 'Sản phẩm'} | Motorbike Shop`}</title>
            </Helmet>

            <div className="bg-white border-b border-gray-100 py-6 sticky top-20 z-40">
                <div className="container mx-auto px-4 flex items-center justify-between">
                    <div className="flex items-center gap-3 text-[10px] font-black uppercase tracking-[0.2em] text-gray-400">
                        <Link to="/" className="hover:text-primary transition-colors">Trang chủ</Link>
                        <ChevronRight size={12} className="text-gray-300" />
                        <span className="text-secondary italic">{category?.name || 'Danh mục'}</span>
                    </div>
                    {isFiltered && (
                        <button onClick={clearAllFilters} className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-primary hover:text-secondary transition-colors bg-red-50 px-4 py-2 rounded-full border border-red-100 active:scale-95">
                            <X size={12} /> Xoá toàn bộ lọc
                        </button>
                    )}
                </div>
            </div>

            <div className="container mx-auto px-4">
                <div className="py-20 text-center lg:text-left">
                    <h1 className="text-7xl font-black italic uppercase tracking-tighter text-secondary leading-none mb-6">
                        {category?.name} <span className="text-primary underline decoration-8 decoration-red-100 underline-offset-8">Shop</span>
                    </h1>
                    <p className="text-gray-400 font-bold uppercase tracking-[0.3em] text-[11px] italic flex items-center justify-center lg:justify-start gap-3">
                        <span className="w-10 h-[2px] bg-primary"></span> {totalProducts} Siêu phẩm sẵn có <span className="w-10 h-[2px] bg-primary"></span>
                    </p>
                </div>

                <div className="flex flex-col lg:flex-row gap-16">
                    {/* Sidebar Filter */}
                    <aside className="lg:w-80 shrink-0 space-y-12">
                        {/* Section: Hãng xe */}
                        {subCategories.length > 0 && (
                            <div className="space-y-6">
                                <h4 className="text-xs font-black uppercase tracking-[0.25em] text-secondary flex items-center gap-3">
                                    <Bike size={16} className="text-primary"/> Hãng xe chuyên biệt
                                </h4>
                                <div className="grid grid-cols-2 gap-3">
                                    {subCategories.map(sub => (
                                        <Link 
                                            key={sub._id}
                                            to={`/category/${sub.slug}`}
                                            className="px-4 py-4 bg-white border-2 border-gray-50 rounded-2xl text-[10px] font-black uppercase tracking-wider text-center hover:border-primary hover:text-primary transition-all shadow-sm flex items-center justify-center"
                                        >
                                            {sub.name}
                                        </Link>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Section: Khoảng giá */}
                        <div className="space-y-6">
                            <h4 className="text-xs font-black uppercase tracking-[0.25em] text-secondary flex items-center gap-3">
                                <DollarSign size={16} className="text-primary"/> Ngân sách (VNĐ)
                            </h4>
                            <div className="grid grid-cols-1 gap-4">
                                <div className="relative">
                                    <input 
                                        type="text" placeholder="Từ mức..." className="w-full bg-white border-2 border-gray-50 rounded-2xl px-6 py-4 text-sm font-black outline-none focus:border-primary transition-all shadow-inner text-primary"
                                        value={minPriceInput} onChange={(e) => setMinPriceInput(e.target.value.replace(/\D/g, ''))} 
                                    />
                                    <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[10px] font-black text-gray-300">MIN</span>
                                </div>
                                <div className="relative">
                                    <input 
                                        type="text" placeholder="Đến mức..." className="w-full bg-white border-2 border-gray-50 rounded-2xl px-6 py-4 text-sm font-black outline-none focus:border-primary transition-all shadow-inner text-primary"
                                        value={maxPriceInput} onChange={(e) => setMaxPriceInput(e.target.value.replace(/\D/g, ''))}
                                    />
                                    <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[10px] font-black text-gray-300">MAX</span>
                                </div>
                            </div>
                        </div>

                        {/* Section: Tình trạng */}
                        <div className="space-y-6">
                            <h4 className="text-xs font-black uppercase tracking-[0.25em] text-secondary flex items-center gap-3">
                                <SlidersHorizontal size={16} className="text-primary"/> Trạng thái kho
                            </h4>
                            <div className="space-y-3">
                                {[
                                    { id: '', label: 'Tất cả siêu phẩm' },
                                    { id: 'inStock', label: 'Chỉ xe còn hàng' }
                                ].map(opt => (
                                    <button 
                                        key={opt.id}
                                        onClick={() => updateFilter('stockStatus', opt.id)}
                                        className={`w-full flex items-center justify-between px-6 py-5 rounded-[1.25rem] text-[10px] font-black uppercase tracking-[0.15em] transition-all border-2 ${stockParam === opt.id ? 'bg-secondary text-white border-secondary shadow-xl shadow-gray-400/30' : 'bg-white text-gray-400 border-gray-50 hover:border-primary hover:text-primary'}`}
                                    >
                                        {opt.label} {stockParam === opt.id && <Check size={14} />}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </aside>

                    {/* Main Content Area */}
                    <div className="flex-grow space-y-12">
                        {/* Top Action Bar */}
                        <div className="flex flex-col md:flex-row justify-between items-center gap-8 bg-white p-6 rounded-[2.5rem] border border-gray-50 shadow-sm">
                            <div className="flex items-center gap-4 px-8 py-3 border-r border-gray-50 text-[10px] font-black uppercase tracking-[0.2em] text-gray-400">
                                <ArrowUpDown size={16} className="text-primary" /> Sắp xếp theo chuyên gia
                            </div>
                            <div className="flex flex-wrap justify-center gap-3">
                                {[
                                    { id: 'newest', label: 'Mới nhất 2026' },
                                    { id: 'price_asc', label: 'Giá thấp nhất' },
                                    { id: 'price_desc', label: 'Giá cao nhất' },
                                    { id: 'name_az', label: 'Tên dòng xe A-Z' }
                                ].map(opt => (
                                    <button 
                                        key={opt.id}
                                        onClick={() => updateFilter('sort', opt.id)}
                                        className={`px-8 py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all ${sortParam === opt.id ? 'bg-primary text-white shadow-2xl shadow-red-500/40 scale-105' : 'bg-gray-50 text-gray-400 hover:bg-gray-100 hover:text-secondary'}`}
                                    >
                                        {opt.label}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {loading ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-12">
                                {[...Array(6)].map((_, i) => (
                                    <div key={i} className="bg-white rounded-[3rem] p-6 space-y-6 animate-pulse border border-gray-50 h-[600px] shadow-sm">
                                        <div className="aspect-[4/3] bg-gray-50 rounded-[2rem]"></div>
                                        <div className="h-10 bg-gray-50 rounded-full w-3/4"></div>
                                        <div className="h-20 bg-gray-50 rounded-3xl"></div>
                                    </div>
                                ))}
                            </div>
                        ) : products.length > 0 ? (
                            <>
                                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-12">
                                    {products.map(product => (
                                        <ProductCard key={product._id} product={product} />
                                    ))}
                                </div>

                                {/* Pagination Professional */}
                                {totalPages > 1 && (
                                    <div className="flex justify-center items-center gap-4 mt-32 py-12 border-t border-gray-100">
                                        <button 
                                            onClick={() => updateFilter('page', (pageParam - 1).toString())}
                                            disabled={pageParam === 1}
                                            className="w-14 h-14 bg-white border-2 border-gray-50 rounded-2xl flex items-center justify-center text-gray-300 disabled:opacity-30 hover:border-primary hover:text-primary hover:shadow-lg hover:shadow-red-500/10 transition-all active:scale-90"
                                        >
                                            <ChevronRight size={20} className="rotate-180" strokeWidth={3} />
                                        </button>
                                        
                                        <div className="flex items-center gap-2">
                                            {[...Array(totalPages)].map((_, i) => (
                                                <button
                                                    key={i + 1}
                                                    onClick={() => updateFilter('page', (i + 1).toString())}
                                                    className={`w-14 h-14 rounded-2xl font-black text-sm transition-all active:scale-90 ${pageParam === i + 1 ? 'bg-primary text-white shadow-xl shadow-red-500/30 scale-110' : 'bg-white border-2 border-gray-50 text-gray-400 hover:border-secondary hover:text-secondary'}`}
                                                >
                                                    {i + 1}
                                                </button>
                                            ))}
                                        </div>

                                        <button 
                                            onClick={() => updateFilter('page', (pageParam + 1).toString())}
                                            disabled={pageParam === totalPages}
                                            className="w-14 h-14 bg-white border-2 border-gray-50 rounded-2xl flex items-center justify-center text-gray-300 disabled:opacity-30 hover:border-primary hover:text-primary hover:shadow-lg hover:shadow-red-500/10 transition-all active:scale-90"
                                        >
                                            <ChevronRight size={20} strokeWidth={3} />
                                        </button>
                                    </div>
                                )}
                            </>
                        ) : (
                            <div className="bg-white rounded-[5rem] p-32 text-center border-2 border-gray-50 shadow-sm">
                                <div className="w-32 h-32 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-10 text-primary animate-pulse shadow-inner"><Search size={56} /></div>
                                <h3 className="text-4xl font-black text-secondary uppercase italic tracking-tighter mb-4">Không tìm thấy mẫu xe</h3>
                                <p className="text-gray-400 font-bold text-lg mb-12">Hãy thử thay đổi khoảng giá hoặc tiêu chí sắp xếp của bạn.</p>
                                <button onClick={clearAllFilters} className="bg-secondary text-white px-12 py-5 rounded-2xl font-black uppercase tracking-[0.2em] italic hover:bg-primary transition-all shadow-2xl">Làm mới bộ lọc ngay</button>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CategoryProducts;
