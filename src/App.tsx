import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Helmet, HelmetProvider } from 'react-helmet-async';
import { Bike, ShieldCheck, BadgePercent, Wrench, ArrowRight } from 'lucide-react';
import { CartProvider } from './context/CartContext';
import MainLayout from './layouts/MainLayout';
import AdminLayout from './layouts/AdminLayout';
import Contact from './pages/Contact';
import CategoryProducts from './pages/CategoryProducts';
import ProductDetail from './pages/ProductDetail';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import OrderSuccess from './pages/OrderSuccess';
import NewsList from './pages/NewsList';
import NewsDetail from './pages/NewsDetail';
import AdminContact from './pages/AdminContact';
import AdminCategories from './pages/AdminCategories';
import AdminProducts from './pages/AdminProducts';
import AdminOrders from './pages/AdminOrders';
import AdminDashboard from './pages/AdminDashboard';
import AdminNews from './pages/AdminNews';
import AdminNewsEditor from './pages/AdminNewsEditor';

// --- HOME COMPONENT ---
const Home: React.FC = () => {
  const [seoData, setSeoData] = useState<any>(null);
  const [featuredProducts, setFeaturedProducts] = useState<any[]>([]);

  React.useEffect(() => {
    const fetchData = async () => {
      try {
        const contactRes = await axios.get('http://localhost:5000/api/contact');
        setSeoData(contactRes.data);
        
        const productRes = await axios.get('http://localhost:5000/api/products?limit=8');
        setFeaturedProducts(productRes.data.products || []);
      } catch (err) {
        console.error('Lỗi lấy dữ liệu trang chủ:', err);
      }
    };
    fetchData();
  }, []);

  return (
    <div className="bg-white font-sans">
      <Helmet>
        <title>{seoData?.seoConfig?.metaTitle || 'Motorbike Shop - Hệ thống xe máy chính hãng'}</title>
        <meta name="description" content={seoData?.seoConfig?.metaDescription || 'Chuyên cung cấp các dòng xe tay ga, xe số, xe PKL chính hãng.'} />
      </Helmet>
      
      {/* Hero Section */}
      <div className="bg-accent py-32 border-b border-gray-100">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-6xl font-black italic mb-8 uppercase tracking-tighter leading-tight animate-in fade-in slide-in-from-top-10 duration-700">Chào mừng đến với <span className="text-primary">Motorbike Shop!</span></h1>
          <p className="text-xl text-gray-500 mb-12 max-w-2xl mx-auto font-medium">Hệ thống phân phối xe máy chính hãng hàng đầu. Uy tín - Chất lượng - Thủ tục trả góp nhanh gọn.</p>
          <Link to="/products" className="btn-primary">Xem ngay các mẫu xe</Link>
        </div>
      </div>

      {/* Features */}
      <div className="py-16 bg-white border-b border-gray-50">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="flex items-center gap-4 p-6 bg-gray-50 rounded-2xl hover:bg-red-50 transition-colors group">
              <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center text-primary shadow-sm group-hover:scale-110 transition-transform"><Bike size={24} /></div>
              <div><h4 className="font-bold text-sm uppercase">Xe Chính Hãng</h4><p className="text-[11px] text-gray-500 font-medium">Nhập khẩu 100%</p></div>
            </div>
            <div className="flex items-center gap-4 p-6 bg-gray-50 rounded-2xl hover:bg-red-50 transition-colors group">
              <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center text-primary shadow-sm group-hover:scale-110 transition-transform"><ShieldCheck size={24} /></div>
              <div><h4 className="font-bold text-sm uppercase">Bảo Hành 3 Năm</h4><p className="text-[11px] text-gray-500 font-medium">An tâm tuyệt đối</p></div>
            </div>
            <div className="flex items-center gap-4 p-6 bg-gray-50 rounded-2xl hover:bg-red-50 transition-colors group">
              <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center text-primary shadow-sm group-hover:scale-110 transition-transform"><BadgePercent size={24} /></div>
              <div><h4 className="font-bold text-sm uppercase">Trả Góp 0%</h4><p className="text-[11px] text-gray-500 font-medium">Thủ tục nhanh gọn</p></div>
            </div>
            <div className="flex items-center gap-4 p-6 bg-gray-50 rounded-2xl hover:bg-red-50 transition-colors group">
              <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center text-primary shadow-sm group-hover:scale-110 transition-transform"><Wrench size={24} /></div>
              <div><h4 className="font-bold text-sm uppercase">Cứu Hộ 24/7</h4><p className="text-[11px] text-gray-500 font-medium">Hỗ trợ tận tâm</p></div>
            </div>
          </div>
        </div>
      </div>

      {/* Featured Products */}
      <div className="py-24 container mx-auto px-4">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-16 gap-6">
          <div>
            <h2 className="text-4xl font-black italic uppercase tracking-tighter">Sản phẩm <span className="text-primary">Nổi bật</span></h2>
            <p className="text-gray-400 mt-4 text-lg font-medium">Cập nhật những mẫu xe hot nhất, dẫn đầu xu hướng 2026</p>
          </div>
          <Link to="/products" className="text-primary font-black hover:underline text-sm flex items-center gap-2 group tracking-widest uppercase italic">Xem tất cả xe <span className="group-hover:translate-x-2 transition-transform">→</span></Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
          {featuredProducts.map(product => (
            <div key={product._id} className="group bg-white rounded-[2rem] overflow-hidden border border-gray-100 hover:border-primary/20 hover:shadow-2xl transition-all duration-500 relative flex flex-col h-full transform hover:-translate-y-2">
              <div className="aspect-[4/3] bg-gray-50 relative overflow-hidden">
                <Link to={`/product/${product.slug}`}>
                  {product.images?.[0] ? <img src={product.images[0]} alt={product.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" /> : <div className="w-full h-full flex items-center justify-center text-gray-300 italic font-black">IMAGE</div>}
                </Link>
                <div className="absolute top-4 left-4 bg-primary text-white text-[9px] font-black px-3 py-1.5 rounded-full uppercase tracking-widest">{product.category?.name}</div>
              </div>
              <div className="p-8 flex flex-col flex-grow">
                <Link to={`/product/${product.slug}`} className="block mb-3"><h3 className="font-black text-secondary group-hover:text-primary transition-colors text-lg italic uppercase tracking-tight line-clamp-1">{product.name}</h3></Link>
                <div className="mt-auto pt-4 flex items-end justify-between border-t border-gray-50">
                  <div><p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Giá bán</p><p className="text-2xl font-black text-primary italic tracking-tighter">{product.price.toLocaleString('vi-VN')}đ</p></div>
                  <Link to={`/product/${product.slug}`} className="w-10 h-10 bg-gray-50 rounded-xl flex items-center justify-center text-gray-400 hover:bg-primary hover:text-white transition-all"><ArrowRight size={18} /></Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// --- ADMIN LOGIN ---
const AdminLogin: React.FC = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await axios.post('http://localhost:5000/api/auth/login', { username, password });
      localStorage.setItem('adminToken', res.data.token);
      navigate('/admin');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Đăng nhập thất bại');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4 font-sans italic">
      <div className="bg-white p-12 rounded-[2.5rem] shadow-2xl w-full max-w-md border border-gray-100">
        <h2 className="text-4xl font-black text-center mb-10 text-primary uppercase tracking-tighter">ADMIN <span className="text-secondary">PANEL</span></h2>
        {error && <div className="bg-red-50 text-red-600 p-4 rounded-2xl mb-8 text-xs text-center font-bold uppercase tracking-widest">{error}</div>}
        <form className="space-y-6" onSubmit={handleLogin}>
          <div><label className="block text-[10px] font-black text-gray-400 mb-3 uppercase tracking-widest">Username</label><input type="text" className="w-full px-6 py-4 bg-gray-50 border-2 border-transparent focus:border-primary rounded-2xl outline-none transition-all font-bold" value={username} onChange={(e) => setUsername(e.target.value)} required /></div>
          <div><label className="block text-[10px] font-black text-gray-400 mb-3 uppercase tracking-widest">Password</label><input type="password" className="w-full px-6 py-4 bg-gray-50 border-2 border-transparent focus:border-primary rounded-2xl outline-none transition-all font-bold" value={password} onChange={(e) => setPassword(e.target.value)} required /></div>
          <button type="submit" className="w-full bg-secondary text-white font-black py-5 mt-6 rounded-2xl uppercase tracking-[0.3em] hover:bg-black transition-all shadow-xl shadow-gray-200">Đăng nhập</button>
        </form>
      </div>
    </div>
  );
};

// --- MAIN APP ---
function App() {
  return (
    <HelmetProvider>
      <CartProvider>
        <Router>
          <Routes>
            <Route path="/" element={<MainLayout />}>
              <Route index element={<Home />} />
              <Route path="contact" element={<Contact />} />
              <Route path="products" element={<CategoryProducts />} />
              <Route path="category/:slug" element={<CategoryProducts />} />
              <Route path="product/:slug" element={<ProductDetail />} />
              <Route path="cart" element={<Cart />} />
              <Route path="checkout" element={<Checkout />} />
              <Route path="order-success" element={<OrderSuccess />} />
              <Route path="news" element={<NewsList />} />
              <Route path="news/:slug" element={<NewsDetail />} />
            </Route>

            <Route path="/admin/login" element={<AdminLogin />} />

            <Route path="/admin" element={<AdminLayout />}>
              <Route index element={<AdminDashboard />} />
              <Route path="products" element={<AdminProducts />} />
              <Route path="categories" element={<AdminCategories />} />
              <Route path="orders" element={<AdminOrders />} />
              <Route path="news" element={<AdminNews />} />
              <Route path="news/new" element={<AdminNewsEditor />} />
              <Route path="news/edit/:id" element={<AdminNewsEditor />} />
              <Route path="contact" element={<AdminContact />} />
            </Route>
          </Routes>
        </Router>
      </CartProvider>
    </HelmetProvider>
  )
}

export default App;
