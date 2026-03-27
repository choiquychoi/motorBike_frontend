import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Helmet } from 'react-helmet-async';
import { 
    ShoppingCart, ShieldCheck, Truck, RotateCcw, 
    ChevronRight, Star, Plus, Minus, Bike, 
    Info, Settings, ArrowRight, PhoneCall, Layout
} from 'lucide-react';
import { useCart } from '../context/CartContext';

interface Product {
    _id: string;
    name: string;
    slug: string;
    description: string;
    price: number;
    category: {
        _id: string;
        name: string;
        slug: string;
    };
    images: string[];
    stock: number;
    specs: {
        engine?: string;
        power?: string;
        fuel?: string;
        brakes?: string;
        tires?: string;
        weight?: string;
    };
    isFeatured: boolean;
}

const ProductDetail: React.FC = () => {
    const { slug } = useParams<{ slug: string }>();
    const navigate = useNavigate();
    const { addToCart } = useCart();
    
    const [product, setProduct] = useState<Product | null>(null);
    const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [activeImage, setActiveImage] = useState(0);
    const [quantity, setQuantity] = useState(1);
    const [activeTab, setActiveTab] = useState<'desc' | 'specs'>('specs');

    useEffect(() => {
        const fetchProduct = async () => {
            setLoading(true);
            try {
                const res = await axios.get(`http://localhost:5000/api/products/${slug}`);
                setProduct(res.data);
                
                // Lấy sản phẩm liên quan (cùng category)
                if (res.data.category?._id) {
                    const relatedRes = await axios.get(`http://localhost:5000/api/products?categorySlug=${res.data.category.slug}&limit=4`);
                    setRelatedProducts(relatedRes.data.products.filter((p: any) => p._id !== res.data._id));
                }
            } catch (err) {
                console.error('Lỗi lấy chi tiết sản phẩm:', err);
            } finally {
                setLoading(false);
            }
        };
        fetchProduct();
        window.scrollTo(0, 0);
    }, [slug]);

    const handleAddToCart = () => {
        if (product) {
            addToCart(product, quantity);
            // Hiển thị thông báo hoặc hiệu ứng nếu cần
        }
    };

    const handleBuyNow = () => {
        if (product) {
            addToCart(product, quantity);
            navigate('/cart');
        }
    };

    if (loading) return <div className="min-h-screen flex items-center justify-center"><div className="animate-spin h-12 w-12 border-b-2 border-primary rounded-full"></div></div>;
    if (!product) return <div className="min-h-screen flex items-center justify-center font-black italic uppercase">Sản phẩm không tồn tại</div>;

    return (
        <div className="bg-[#FCFCFC] min-h-screen pb-32 font-sans">
            <Helmet>
                <title>{`${product.name} | Motorbike Shop`}</title>
                <meta name="description" content={product.description.substring(0, 160)} />
                <meta property="og:title" content={product.name} />
                <meta property="og:image" content={product.images[0]} />
                {/* Structured Data cho Google */}
                <script type="application/ld+json">
                    {JSON.stringify({
                        "@context": "https://schema.org/",
                        "@type": "Product",
                        "name": product.name,
                        "image": product.images,
                        "description": product.description,
                        "sku": product._id,
                        "brand": {
                            "@type": "Brand",
                            "name": product.category.name
                        },
                        "offers": {
                            "@type": "Offer",
                            "url": window.location.href,
                            "priceCurrency": "VND",
                            "price": product.price,
                            "availability": product.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock"
                        }
                    })}
                </script>
            </Helmet>

            {/* Breadcrumb */}
            <div className="bg-white border-b border-gray-100 py-6">
                <div className="container mx-auto px-4 flex items-center gap-3 text-[10px] font-black uppercase tracking-[0.2em] text-gray-400">
                    <Link to="/" className="hover:text-primary transition-colors">Trang chủ</Link>
                    <ChevronRight size={12} />
                    <Link to={`/category/${product.category.slug}`} className="hover:text-primary transition-colors">{product.category.name}</Link>
                    <ChevronRight size={12} />
                    <span className="text-secondary italic">{product.name}</span>
                </div>
            </div>

            <div className="container mx-auto px-4 pt-16">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-20">
                    {/* Left: Gallery */}
                    <div className="space-y-6">
                        <div className="aspect-[4/3] bg-white rounded-[3rem] overflow-hidden border-2 border-gray-50 shadow-xl shadow-gray-100/50 relative group">
                            <img 
                                src={product.images[activeImage]} 
                                alt={product.name} 
                                className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110" 
                            />
                            {product.isFeatured && (
                                <div className="absolute top-8 left-8 bg-primary text-white text-[10px] font-black px-5 py-2.5 rounded-full uppercase tracking-[0.2em] shadow-2xl animate-bounce">
                                    Siêu phẩm hot
                                </div>
                            )}
                        </div>
                        <div className="grid grid-cols-4 gap-4">
                            {product.images.map((img, index) => (
                                <button 
                                    key={index}
                                    onClick={() => setActiveImage(index)}
                                    className={`aspect-square rounded-2xl overflow-hidden border-4 transition-all ${activeImage === index ? 'border-primary shadow-lg scale-95' : 'border-transparent opacity-60 hover:opacity-100'}`}
                                >
                                    <img src={img} alt="" className="w-full h-full object-cover" />
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Right: Product Info */}
                    <div className="flex flex-col">
                        <div className="mb-8">
                            <span className="inline-block bg-secondary text-white text-[9px] font-black px-4 py-2 rounded-full uppercase tracking-[0.2em] mb-6">
                                {product.category.name}
                            </span>
                            <h1 className="text-5xl font-black italic uppercase tracking-tighter text-secondary leading-none mb-4">
                                {product.name}
                            </h1>
                            <div className="flex items-center gap-4">
                                <div className="flex text-orange-400">
                                    {[...Array(5)].map((_, i) => <Star key={i} size={16} fill="currentColor" />)}
                                </div>
                                <span className="text-[11px] font-black text-gray-300 uppercase tracking-widest">(128 Đánh giá tin dùng)</span>
                            </div>
                        </div>

                        <div className="bg-white rounded-[2.5rem] p-10 shadow-sm border border-gray-50 mb-10">
                            <p className="text-[11px] font-black text-gray-400 uppercase tracking-[0.2em] mb-2">Giá bán niêm yết</p>
                            <p className="text-5xl font-black text-primary italic tracking-tighter mb-8">
                                {product.price.toLocaleString('vi-VN')}<span className="text-xl ml-2 uppercase">VND</span>
                            </p>

                            <div className="flex items-center gap-8 mb-10 pb-10 border-b border-gray-50">
                                <div>
                                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3">Số lượng</p>
                                    <div className="flex items-center bg-gray-50 rounded-2xl p-2 border border-gray-100">
                                        <button onClick={() => setQuantity(q => Math.max(1, q - 1))} className="w-10 h-10 flex items-center justify-center text-secondary hover:text-primary transition-colors"><Minus size={16} strokeWidth={3} /></button>
                                        <span className="w-12 text-center font-black text-lg">{quantity}</span>
                                        <button onClick={() => setQuantity(q => q + 1)} className="w-10 h-10 flex items-center justify-center text-secondary hover:text-primary transition-colors"><Plus size={16} strokeWidth={3} /></button>
                                    </div>
                                </div>
                                <div className="flex-grow">
                                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3">Tình trạng kho</p>
                                    {product.stock > 0 ? (
                                        <div className="flex items-center gap-3 text-green-500 font-black uppercase text-[11px] tracking-widest">
                                            <div className="w-3 h-3 bg-green-500 rounded-full animate-ping"></div> Còn {product.stock} xe sẵn sàng
                                        </div>
                                    ) : (
                                        <div className="text-red-500 font-black uppercase text-[11px] tracking-widest flex items-center gap-2">
                                            <AlertCircle size={16} /> Liên hệ đặt hàng
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <button 
                                    onClick={handleAddToCart}
                                    disabled={product.stock <= 0}
                                    className="group flex items-center justify-center gap-3 py-5 rounded-2xl border-2 border-secondary text-secondary font-black uppercase tracking-[0.2em] text-[11px] hover:bg-secondary hover:text-white transition-all disabled:opacity-30"
                                >
                                    <ShoppingCart size={18} /> Thêm vào giỏ
                                </button>
                                <button 
                                    onClick={handleBuyNow}
                                    disabled={product.stock <= 0}
                                    className="group flex items-center justify-center gap-3 py-5 rounded-2xl bg-primary text-white font-black uppercase tracking-[0.2em] text-[11px] hover:bg-secondary transition-all shadow-xl shadow-red-500/20 disabled:opacity-30"
                                >
                                    Mua ngay bây giờ <ArrowRight size={18} />
                                </button>
                            </div>
                        </div>

                        {/* Trust Badges */}
                        <div className="grid grid-cols-3 gap-4">
                            <div className="bg-white p-6 rounded-3xl border border-gray-100 flex flex-col items-center text-center gap-3">
                                <ShieldCheck className="text-primary" size={24} />
                                <span className="text-[9px] font-black uppercase tracking-widest text-gray-500">Bảo hành 3 năm</span>
                            </div>
                            <div className="bg-white p-6 rounded-3xl border border-gray-100 flex flex-col items-center text-center gap-3">
                                <Truck className="text-primary" size={24} />
                                <span className="text-[9px] font-black uppercase tracking-widest text-gray-500">Giao xe tận nhà</span>
                            </div>
                            <div className="bg-white p-6 rounded-3xl border border-gray-100 flex flex-col items-center text-center gap-3">
                                <RotateCcw className="text-primary" size={24} />
                                <span className="text-[9px] font-black uppercase tracking-widest text-gray-500">Đổi trả 7 ngày</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Details & Specs Tabs */}
                <div className="mt-32">
                    <div className="flex justify-center gap-12 mb-16 border-b border-gray-100">
                        <button 
                            onClick={() => setActiveTab('specs')}
                            className={`pb-6 text-sm font-black uppercase tracking-[0.3em] transition-all relative ${activeTab === 'specs' ? 'text-primary' : 'text-gray-300 hover:text-secondary'}`}
                        >
                            Thông số kỹ thuật
                            {activeTab === 'specs' && <span className="absolute bottom-0 left-0 w-full h-1 bg-primary rounded-full"></span>}
                        </button>
                        <button 
                            onClick={() => setActiveTab('desc')}
                            className={`pb-6 text-sm font-black uppercase tracking-[0.3em] transition-all relative ${activeTab === 'desc' ? 'text-primary' : 'text-gray-300 hover:text-secondary'}`}
                        >
                            Mô tả chi tiết
                            {activeTab === 'desc' && <span className="absolute bottom-0 left-0 w-full h-1 bg-primary rounded-full"></span>}
                        </button>
                    </div>

                    <div className="max-w-5xl mx-auto">
                        {activeTab === 'specs' ? (
                            <div className="bg-white rounded-[3rem] p-12 border-2 border-gray-50 shadow-2xl shadow-gray-100/50 animate-in fade-in slide-in-from-bottom-4 duration-500">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-16 gap-y-2">
                                    {[
                                        { key: 'engine', label: 'Khối động cơ', icon: <Settings size={18}/>, value: product.specs.engine },
                                        { key: 'power', label: 'Công suất tối đa', icon: <Star size={18}/>, value: product.specs.power },
                                        { key: 'fuel', label: 'Dung tích bình xăng', icon: <Bike size={18}/>, value: product.specs.fuel },
                                        { key: 'brakes', label: 'Hệ thống an toàn', icon: <ShieldCheck size={18}/>, value: product.specs.brakes },
                                        { key: 'tires', label: 'Thông số lốp', icon: <Layout size={18}/>, value: product.specs.tires },
                                        { key: 'weight', label: 'Trọng lượng bản thân', icon: <Info size={18}/>, value: product.specs.weight }
                                    ].map((spec, index) => (
                                        <div key={spec.key} className="flex items-center justify-between p-6 hover:bg-gray-50 rounded-2xl transition-all group border-b border-gray-50 last:border-0 md:even:border-l md:even:pl-16">
                                            <div className="flex items-center gap-4">
                                                <div className="w-10 h-10 rounded-xl bg-gray-50 flex items-center justify-center text-gray-400 group-hover:bg-primary group-hover:text-white transition-all">
                                                    {spec.icon}
                                                </div>
                                                <span className="text-[11px] font-black uppercase tracking-[0.2em] text-gray-400 group-hover:text-secondary">{spec.label}</span>
                                            </div>
                                            <span className="font-black text-secondary text-right group-hover:text-primary italic transition-colors">
                                                {spec.value || 'Đang cập nhật...'}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                                <div className="mt-12 p-6 bg-secondary rounded-2xl flex items-center justify-center gap-4 text-white">
                                    <Info size={20} className="text-primary animate-pulse" />
                                    <p className="text-[10px] font-black uppercase tracking-[0.2em] italic text-center">Các thông số có thể thay đổi tuỳ theo phiên bản và điều kiện vận hành thực tế</p>
                                </div>
                            </div>
                        ) : (
                            <div className="bg-white rounded-[3rem] p-12 border border-gray-100 shadow-sm leading-relaxed text-gray-600 font-medium whitespace-pre-wrap">
                                {product.description}
                            </div>
                        )}
                    </div>
                </div>

                {/* Related Products */}
                {relatedProducts.length > 0 && (
                    <div className="mt-40">
                        <div className="flex items-end justify-between mb-16 border-l-8 border-primary pl-8">
                            <div>
                                <h2 className="text-4xl font-black italic uppercase tracking-tighter text-secondary">Sản phẩm <span className="text-primary">Liên quan</span></h2>
                                <p className="text-gray-400 font-bold uppercase tracking-widest text-[10px] mt-2">Có thể bạn cũng sẽ quan tâm những dòng xe này</p>
                            </div>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
                            {relatedProducts.map(rp => (
                                <Link key={rp._id} to={`/product/${rp.slug}`} className="group bg-white rounded-[2rem] overflow-hidden border border-gray-100 hover:border-primary/20 hover:shadow-2xl transition-all duration-500 flex flex-col">
                                    <div className="aspect-[4/3] bg-gray-50 overflow-hidden">
                                        <img src={rp.images[0]} alt="" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                                    </div>
                                    <div className="p-8">
                                        <h4 className="font-black text-secondary group-hover:text-primary transition-colors italic uppercase tracking-tight line-clamp-1 mb-4">{rp.name}</h4>
                                        <div className="flex items-center justify-between border-t border-gray-50 pt-4">
                                            <span className="text-xl font-black text-primary italic tracking-tighter">{rp.price.toLocaleString('vi-VN')}đ</span>
                                            <div className="w-8 h-8 bg-gray-50 rounded-lg flex items-center justify-center text-gray-300 group-hover:bg-primary group-hover:text-white transition-all"><ArrowRight size={14} /></div>
                                        </div>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    </div>
                )}
            </div>

            {/* Sticky Mobile CTA */}
            <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-white/80 backdrop-blur-xl border-t border-gray-100 p-4 z-50 flex gap-4">
                <button className="flex-grow bg-primary text-white py-4 rounded-2xl font-black uppercase tracking-widest text-[10px] shadow-lg">Mua ngay</button>
                <button className="w-14 h-14 bg-secondary text-white rounded-2xl flex items-center justify-center shadow-lg"><PhoneCall size={20} /></button>
            </div>
        </div>
    );
};

export default ProductDetail;
