import React, { useState, useEffect, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ShoppingBag, 
  Search, 
  Menu, 
  X, 
  ChevronRight, 
  Star, 
  ArrowRight,
  Filter,
  Heart,
  User,
  Instagram,
  Twitter,
  Facebook,
  Plus,
  Minus,
  Eye,
  ShoppingBasket,
  ArrowUpRight,
  CheckCircle2,
  Camera,
  Upload,
  Trash2,
  Edit2,
  LogIn,
  LogOut,
  Phone,
  Mail,
  MessageCircle,
  Save,
  Image as ImageIcon
} from 'lucide-react';

interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  category: string;
  image_url: string;
}

type ViewMode = 'public' | 'login' | 'admin';

export default function App() {
  const [viewMode, setViewMode] = useState<ViewMode>('public');
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [showToast, setShowToast] = useState<string | null>(null);

  useEffect(() => {
    fetchProducts();
    const token = localStorage.getItem('admin_token');
    if (token) setIsLoggedIn(true);
  }, []);

  const fetchProducts = async () => {
    try {
      const res = await fetch('/api/products');
      const data = await res.json();
      setProducts(data);
    } catch (err) {
      console.error('Failed to fetch products:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const triggerToast = (message: string) => {
    setShowToast(message);
    setTimeout(() => setShowToast(null), 3000);
  };

  const handleLogout = () => {
    localStorage.removeItem('admin_token');
    setIsLoggedIn(false);
    setViewMode('public');
    triggerToast('Logged out successfully');
  };

  return (
    <div className="min-h-screen bg-white text-zinc-900 font-sans selection:bg-indigo-100">
      <AnimatePresence>
        {showToast && (
          <motion.div 
            initial={{ opacity: 0, y: 50, x: '-50%' }}
            animate={{ opacity: 1, y: 0, x: '-50%' }}
            exit={{ opacity: 0, y: 20, x: '-50%' }}
            className="fixed bottom-8 left-1/2 z-[200] bg-zinc-900 text-white px-6 py-3 rounded-2xl shadow-2xl flex items-center gap-3 border border-white/10"
          >
            <CheckCircle2 className="text-emerald-400" size={20} />
            <span className="text-sm font-bold">{showToast}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {viewMode === 'public' && (
        <PublicStorefront 
          products={products} 
          isLoading={isLoading} 
          isLoggedIn={isLoggedIn}
          onRefresh={fetchProducts}
          onAdminClick={() => setViewMode(isLoggedIn ? 'admin' : 'login')} 
        />
      )}

      {viewMode === 'login' && (
        <LoginPage 
          onLoginSuccess={() => {
            setIsLoggedIn(true);
            setViewMode('admin');
            triggerToast('Welcome back, Admin');
          }} 
          onBack={() => setViewMode('public')}
        />
      )}

      {viewMode === 'admin' && isLoggedIn && (
        <AdminDashboard 
          products={products} 
          onRefresh={fetchProducts} 
          onLogout={handleLogout}
          onBack={() => setViewMode('public')}
        />
      )}
    </div>
  );
}

// --- Public Storefront Component ---
function PublicStorefront({ products, isLoading, isLoggedIn, onRefresh, onAdminClick }: { products: Product[], isLoading: boolean, isLoggedIn: boolean, onRefresh: () => void, onAdminClick: () => void }) {
  const [activeCategory, setActiveCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [showBackToTop, setShowBackToTop] = useState(false);

  useEffect(() => {
    const handleScroll = () => setShowBackToTop(window.scrollY > 500);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const categories = useMemo(() => ['All', ...new Set(products.map(p => p.category))], [products]);
  
  const filteredProducts = useMemo(() => {
    return products.filter(p => {
      const matchesCategory = activeCategory === 'All' || p.category === activeCategory;
      const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                           p.description.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [products, activeCategory, searchQuery]);

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this product?')) return;
    try {
      await fetch(`/api/products/${id}`, { method: 'DELETE' });
      onRefresh();
    } catch (err) {
      console.error('Delete failed:', err);
    }
  };

  return (
    <>
      <nav className="fixed top-0 w-full bg-white/70 backdrop-blur-2xl z-50 border-b border-zinc-100/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            <div className="flex items-center gap-12">
              <a href="/" className="text-2xl font-black tracking-tighter text-zinc-900 flex items-center gap-2 group">
                <div className="w-10 h-10 bg-zinc-900 rounded-xl flex items-center justify-center group-hover:rotate-12 transition-transform duration-500">
                  <ShoppingBasket className="text-white w-6 h-6" />
                </div>
                <span className="hidden sm:inline">RAPPANI FANCY STORE.</span>
                <span className="sm:hidden">RAPPANI.</span>
              </a>
            </div>

            <div className="flex items-center gap-3">
              <div className="relative hidden lg:block">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400" size={16} />
                <input 
                  type="text" 
                  placeholder="Search products..." 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-12 pr-6 py-3 bg-zinc-100/50 border-none rounded-2xl text-sm w-64 focus:w-80 focus:ring-4 focus:ring-zinc-900/5 transition-all outline-none"
                />
              </div>
              <button 
                onClick={onAdminClick}
                className={`hidden sm:flex items-center gap-2 px-5 py-2.5 rounded-2xl font-bold text-sm transition-all ${
                  isLoggedIn 
                  ? 'bg-zinc-900 text-white shadow-xl shadow-zinc-200' 
                  : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200'
                }`}
              >
                <User size={18} />
                <span>{isLoggedIn ? 'Dashboard' : 'Admin'}</span>
              </button>
              <button 
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="lg:hidden p-3 bg-zinc-100 rounded-2xl text-zinc-900"
              >
                {isMenuOpen ? <X size={20} /> : <Menu size={20} />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu Overlay */}
        <AnimatePresence>
          {isMenuOpen && (
            <motion.div 
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="lg:hidden bg-white border-b border-zinc-100 overflow-hidden"
            >
              <div className="px-4 py-8 space-y-6">
                <div className="relative">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400" size={16} />
                  <input 
                    type="text" 
                    placeholder="Search products..." 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-12 pr-6 py-4 bg-zinc-100 rounded-2xl text-sm outline-none"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  {categories.map(cat => (
                    <button 
                      key={cat}
                      onClick={() => {
                        setActiveCategory(cat);
                        setIsMenuOpen(false);
                        document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
                      }}
                      className={`px-4 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest text-center ${
                        activeCategory === cat ? 'bg-zinc-900 text-white' : 'bg-zinc-50 text-zinc-500'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
                <button 
                  onClick={() => {
                    onAdminClick();
                    setIsMenuOpen(false);
                  }}
                  className="w-full py-4 bg-zinc-100 text-zinc-900 rounded-2xl font-bold flex items-center justify-center gap-2"
                >
                  <User size={18} /> {isLoggedIn ? 'Go to Dashboard' : 'Admin Login'}
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>

      <header className="relative pt-32 pb-20 overflow-hidden bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-12 gap-12 items-center">
            <motion.div 
              initial={{ opacity: 0, x: -30 }} 
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              className="lg:col-span-7"
            >
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-zinc-100 rounded-full text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 mb-8">
                <Star size={12} className="fill-yellow-400 text-yellow-400" />
                Premium Stationery & Gifts
              </div>
              <h1 className="text-7xl sm:text-8xl lg:text-9xl font-black tracking-tighter leading-[0.85] mb-8">
                CRAFTED <br />
                FOR YOUR <br />
                <span className="text-zinc-300 italic">SUCCESS.</span>
              </h1>
              <p className="text-xl text-zinc-500 mb-10 max-w-lg leading-relaxed font-medium">
                Elevate your academic journey with our curated collection of premium school essentials and fancy items.
              </p>
              <div className="flex flex-wrap gap-4">
                <button 
                  onClick={() => document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' })}
                  className="px-10 py-5 bg-zinc-900 text-white rounded-2xl font-black text-sm tracking-widest uppercase hover:bg-zinc-800 transition-all shadow-2xl shadow-zinc-200 flex items-center gap-3 group"
                >
                  Explore Catalog <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
                </button>
                {isLoggedIn && (
                  <button 
                    onClick={() => setIsAdding(true)}
                    className="px-10 py-5 bg-white border-2 border-zinc-100 text-zinc-900 rounded-2xl font-black text-sm tracking-widest uppercase hover:bg-zinc-50 transition-all flex items-center gap-3"
                  >
                    <Plus size={20} /> Add Product
                  </button>
                )}
              </div>
            </motion.div>
            
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, rotate: 2 }} 
              animate={{ opacity: 1, scale: 1, rotate: 0 }}
              transition={{ duration: 1, ease: "easeOut" }}
              className="lg:col-span-5 relative"
            >
              <div className="relative aspect-[4/5] rounded-[3rem] overflow-hidden shadow-[0_50px_100px_-20px_rgba(0,0,0,0.15)]">
                <img 
                  src="https://images.unsplash.com/photo-1516962215378-7fa2e137ae93?w=1200&q=80" 
                  alt="Premium Stationery" 
                  className="w-full h-full object-cover scale-105 hover:scale-100 transition-transform duration-1000" 
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
                <div className="absolute bottom-10 left-10 right-10 p-8 bg-white/10 backdrop-blur-2xl rounded-3xl border border-white/20">
                  <p className="text-white font-black text-lg tracking-tight mb-1">New Arrivals 2026</p>
                  <p className="text-white/70 text-sm font-medium">Check out our latest collection of ergonomic bags.</p>
                </div>
              </div>
              
              {/* Decorative elements */}
              <div className="absolute -top-10 -right-10 w-40 h-40 bg-yellow-400/20 blur-3xl rounded-full -z-10" />
              <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-blue-400/20 blur-3xl rounded-full -z-10" />
            </motion.div>
          </div>
        </div>
      </header>

      {/* Trust Bar */}
      <section className="py-12 border-y border-zinc-100 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap justify-center md:justify-between items-center gap-8 opacity-40 grayscale">
            <span className="text-2xl font-black tracking-tighter">PREMIUM QUALITY</span>
            <span className="text-2xl font-black tracking-tighter">TRUSTED SERVICE</span>
            <span className="text-2xl font-black tracking-tighter">FAST DELIVERY</span>
            <span className="text-2xl font-black tracking-tighter">SECURE PAYMENTS</span>
          </div>
        </div>
      </section>

      {/* Featured Categories */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-16">
            <h2 className="text-5xl font-black tracking-tighter mb-4">SHOP BY CATEGORY.</h2>
            <p className="text-zinc-500 font-medium">Find exactly what you need for your workspace.</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { name: 'Stationery', img: 'https://images.unsplash.com/photo-1583485088034-697b5bc54ccd?w=800&q=80', count: products.filter(p => p.category === 'Stationery').length },
              { name: 'Bags', img: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&q=80', count: products.filter(p => p.category === 'Bags').length },
              { name: 'Project Materials', img: 'https://images.unsplash.com/photo-1456735190827-d1262f71b8a3?w=800&q=80', count: products.filter(p => p.category === 'Project Materials').length },
              { name: 'Home & Gifts', img: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?w=800&q=80', count: products.filter(p => p.category === 'Home & Gifts').length },
            ].map((cat, i) => (
              <motion.div 
                key={cat.name}
                whileHover={{ y: -10 }}
                onClick={() => {
                  setActiveCategory(cat.name);
                  document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="group relative aspect-[4/5] rounded-[2.5rem] overflow-hidden cursor-pointer shadow-xl shadow-zinc-100"
              >
                <img src={cat.img} alt={cat.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                <div className="absolute inset-0 bg-gradient-to-t from-zinc-900/80 via-zinc-900/20 to-transparent" />
                <div className="absolute bottom-8 left-8">
                  <p className="text-white font-black text-2xl tracking-tighter mb-1 uppercase">{cat.name}</p>
                  <p className="text-white/60 text-xs font-black tracking-widest uppercase">{cat.count} Items</p>
                </div>
                <div className="absolute top-8 right-8 w-12 h-12 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <ArrowUpRight className="text-white" size={24} />
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section id="catalog" className="py-32 bg-zinc-50 rounded-t-[4rem]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-end gap-8 mb-20">
            <div>
              <h2 className="text-6xl font-black tracking-tighter mb-4">OUR CATALOG.</h2>
              <p className="text-zinc-500 font-medium">Browse our full range of premium products.</p>
            </div>
            <div className="flex gap-2 bg-white p-2 rounded-3xl border border-zinc-200 shadow-xl shadow-zinc-200/50 overflow-x-auto max-w-full no-scrollbar">
              {categories.map(cat => (
                <button 
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`px-8 py-3.5 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] transition-all whitespace-nowrap ${
                    activeCategory === cat ? 'bg-zinc-900 text-white shadow-xl shadow-zinc-400' : 'text-zinc-400 hover:text-zinc-900'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-12">
            {isLoading ? (
              Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="aspect-[4/5] bg-zinc-200 rounded-[3rem] animate-pulse" />
              ))
            ) : filteredProducts.length > 0 ? (
              filteredProducts.map(product => (
                <motion.div 
                  layout 
                  key={product.id} 
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  className="group bg-white rounded-[3rem] overflow-hidden border border-zinc-100 hover:shadow-[0_40px_80px_-20px_rgba(0,0,0,0.1)] transition-all duration-700 relative"
                >
                  {isLoggedIn && (
                    <div className="absolute top-8 right-8 z-10 flex gap-2 opacity-0 group-hover:opacity-100 transition-all duration-300 translate-y-2 group-hover:translate-y-0">
                      <button 
                        onClick={(e) => { e.stopPropagation(); setEditingProduct(product); }}
                        className="p-4 bg-white/90 backdrop-blur-xl text-zinc-900 rounded-2xl shadow-xl hover:bg-zinc-900 hover:text-white transition-all"
                      >
                        <Edit2 size={20} />
                      </button>
                      <button 
                        onClick={(e) => { e.stopPropagation(); handleDelete(product.id); }}
                        className="p-4 bg-white/90 backdrop-blur-xl text-red-600 rounded-2xl shadow-xl hover:bg-red-600 hover:text-white transition-all"
                      >
                        <Trash2 size={20} />
                      </button>
                    </div>
                  )}
                  <div className="relative aspect-[4/5] overflow-hidden bg-zinc-100">
                    <img 
                      src={product.image_url} 
                      alt={product.name} 
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-1000" 
                    />
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/5 transition-colors" />
                    <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-500">
                      <button 
                        onClick={() => setSelectedProduct(product)}
                        className="px-10 py-5 bg-white text-zinc-900 rounded-2xl font-black text-xs tracking-widest uppercase shadow-2xl translate-y-4 group-hover:translate-y-0 transition-all duration-500"
                      >
                        Quick View
                      </button>
                    </div>
                  </div>
                  <div className="p-10">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest mb-1">{product.category}</p>
                        <h3 className="font-black text-2xl tracking-tight text-zinc-900">{product.name}</h3>
                      </div>
                      <span className="font-black text-2xl text-zinc-900">₹{product.price}</span>
                    </div>
                    <p className="text-zinc-500 font-medium line-clamp-2 leading-relaxed">{product.description}</p>
                  </div>
                </motion.div>
              ))
            ) : (
              <div className="col-span-full py-32 text-center">
                <div className="w-24 h-24 bg-zinc-100 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Search className="text-zinc-300" size={40} />
                </div>
                <h3 className="text-2xl font-black tracking-tighter mb-2">NO PRODUCTS FOUND.</h3>
                <p className="text-zinc-400 font-medium">Try adjusting your search or category filter.</p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Why Us Section */}
      <section className="py-32 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-24 items-center">
            <div className="relative">
              <div className="aspect-square rounded-[4rem] overflow-hidden shadow-2xl">
                <img src="https://images.unsplash.com/photo-1513519245088-0e12902e5a38?w=1200&q=80" alt="Store Interior" className="w-full h-full object-cover" />
              </div>
              <div className="absolute -bottom-12 -right-12 w-64 h-64 bg-zinc-900 rounded-[3rem] p-10 flex flex-col justify-center text-white shadow-2xl">
                <p className="text-5xl font-black mb-2">15+</p>
                <p className="text-xs font-black uppercase tracking-widest opacity-60">Years of Excellence in Stationery</p>
              </div>
            </div>
            <div>
              <h2 className="text-6xl font-black tracking-tighter mb-8 leading-[0.9]">WHY CHOOSE <br /> RAPPANI STORE?</h2>
              <div className="space-y-10">
                {[
                  { title: 'Premium Selection', desc: 'We only stock the highest quality stationery and fancy items from trusted brands.', icon: <Star className="text-yellow-500" /> },
                  { title: 'Expert Advice', desc: 'Our team helps you find the perfect materials for your specific academic or creative needs.', icon: <CheckCircle2 className="text-blue-500" /> },
                  { title: 'Community Focused', desc: 'Serving local students and creators with passion and dedication for over a decade.', icon: <Heart className="text-red-500" /> },
                ].map((item, i) => (
                  <div key={i} className="flex gap-6">
                    <div className="w-14 h-14 bg-zinc-50 rounded-2xl flex items-center justify-center flex-shrink-0">
                      {item.icon}
                    </div>
                    <div>
                      <h4 className="text-xl font-black tracking-tight mb-2 uppercase">{item.title}</h4>
                      <p className="text-zinc-500 font-medium leading-relaxed">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-32 bg-zinc-900 text-white overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="text-center mb-20">
            <h2 className="text-6xl font-black tracking-tighter mb-4">WHAT OUR <br /> CUSTOMERS SAY.</h2>
            <p className="text-zinc-400 font-medium max-w-lg mx-auto">Real stories from the people who trust us with their academic and creative needs.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { name: "Arun Kumar", role: "Student", text: "The best place for project materials. They have everything I need for my engineering models.", rating: 5 },
              { name: "Priya Dharshini", role: "Artist", text: "I love their collection of premium pens and sketchbooks. The quality is unmatched in the city.", rating: 5 },
              { name: "Suresh Raina", role: "Parent", text: "Reliable and high-quality school bags. My son's bag has lasted for 2 years and still looks new.", rating: 5 }
            ].map((t, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="p-10 bg-zinc-800/50 backdrop-blur-xl rounded-[3rem] border border-white/5"
              >
                <div className="flex gap-1 mb-6">
                  {Array.from({ length: t.rating }).map((_, j) => (
                    <Star key={j} size={16} className="fill-yellow-400 text-yellow-400" />
                  ))}
                </div>
                <p className="text-xl font-medium leading-relaxed mb-8 italic">"{t.text}"</p>
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-zinc-700 rounded-full flex items-center justify-center font-black text-blue-400">
                    {t.name[0]}
                  </div>
                  <div>
                    <p className="font-black tracking-tight">{t.name}</p>
                    <p className="text-xs font-black uppercase tracking-widest text-zinc-500">{t.role}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Newsletter Section */}
      <section className="py-32 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="relative bg-blue-600 rounded-[4rem] p-12 md:p-24 overflow-hidden shadow-2xl shadow-blue-200">
            <div className="relative z-10 grid lg:grid-cols-2 gap-12 items-center">
              <div>
                <h2 className="text-5xl md:text-6xl font-black tracking-tighter text-white mb-6 leading-[0.9]">STAY UPDATED <br /> ON NEW ARRIVALS.</h2>
                <p className="text-blue-100 text-lg font-medium mb-0">Join our community to get notified about the latest stationery and exclusive offers.</p>
              </div>
              <div className="flex flex-col sm:flex-row gap-4">
                <input 
                  type="email" 
                  placeholder="Your email address" 
                  className="flex-1 px-8 py-5 bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl text-white placeholder:text-white/50 outline-none focus:bg-white/20 transition-all font-medium"
                />
                <button className="px-10 py-5 bg-white text-blue-600 rounded-2xl font-black text-sm tracking-widest uppercase hover:bg-zinc-100 transition-all shadow-xl">
                  Subscribe
                </button>
              </div>
            </div>
            {/* Decorative circles */}
            <div className="absolute -top-24 -right-24 w-96 h-96 bg-white/10 rounded-full blur-3xl" />
            <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-blue-400/20 rounded-full blur-3xl" />
          </div>
        </div>
      </section>

      {/* Product Detail Modal */}
      <AnimatePresence>
        {selectedProduct && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setSelectedProduct(null)} className="absolute inset-0 bg-zinc-900/60 backdrop-blur-md" />
            <motion.div initial={{ opacity: 0, scale: 0.9, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.9, y: 20 }} className="relative w-full max-w-4xl bg-white rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col md:flex-row max-h-[90vh]">
              <button onClick={() => setSelectedProduct(null)} className="absolute top-6 right-6 z-10 p-2 bg-white/80 backdrop-blur-md rounded-full hover:bg-zinc-100 transition-colors">
                <X size={24} />
              </button>
              <div className="md:w-1/2 bg-zinc-100 h-64 md:h-auto">
                <img src={selectedProduct.image_url} alt={selectedProduct.name} className="w-full h-full object-cover" />
              </div>
              <div className="flex-1 p-8 md:p-12 overflow-y-auto">
                <p className="text-xs font-black text-blue-600 uppercase tracking-widest mb-2">{selectedProduct.category}</p>
                <h2 className="text-4xl font-black tracking-tighter mb-4">{selectedProduct.name}</h2>
                <span className="text-3xl font-black text-zinc-900 block mb-6">₹{selectedProduct.price}</span>
                <p className="text-zinc-500 leading-relaxed text-lg mb-8">{selectedProduct.description}</p>
                <div className="flex flex-col gap-3">
                  <a 
                    href={`https://wa.me/916384137974?text=Hi, I'm interested in ${selectedProduct.name}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-5 bg-emerald-500 text-white rounded-2xl font-black text-sm tracking-widest uppercase hover:bg-emerald-600 transition-all shadow-xl flex items-center justify-center gap-3"
                  >
                    <MessageCircle size={20} /> Inquire on WhatsApp 1
                  </a>
                  <a 
                    href={`https://wa.me/918940324030?text=Hi, I'm interested in ${selectedProduct.name}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-5 bg-emerald-600 text-white rounded-2xl font-black text-sm tracking-widest uppercase hover:bg-emerald-700 transition-all shadow-xl flex items-center justify-center gap-3"
                  >
                    <MessageCircle size={20} /> Inquire on WhatsApp 2
                  </a>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {(isAdding || editingProduct) && (
          <ProductFormModal 
            product={editingProduct} 
            onClose={() => { setIsAdding(false); setEditingProduct(null); }} 
            onSuccess={() => { setIsAdding(false); setEditingProduct(null); onRefresh(); }}
          />
        )}
      </AnimatePresence>

      <Footer />

      {/* Back to Top Button */}
      <AnimatePresence>
        {showBackToTop && (
          <motion.button
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.5 }}
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="fixed bottom-8 right-8 z-[150] w-14 h-14 bg-zinc-900 text-white rounded-2xl shadow-2xl flex items-center justify-center hover:bg-blue-600 transition-all border border-white/10"
          >
            <ArrowUpRight className="-rotate-45" size={24} />
          </motion.button>
        )}
      </AnimatePresence>
    </>
  );
}

// --- Login Page Component ---
function LoginPage({ onLoginSuccess, onBack }: { onLoginSuccess: () => void, onBack: () => void }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoggingIn(true);
    setError('');
    try {
      const res = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });
      const data = await res.json();
      if (data.success) {
        localStorage.setItem('admin_token', data.token);
        onLoginSuccess();
      } else {
        setError('Invalid credentials. Please try again.');
      }
    } catch (err) {
      setError('Connection error. Try again later.');
    } finally {
      setIsLoggingIn(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-zinc-50 p-6">
      <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="w-full max-w-md bg-white rounded-[2.5rem] shadow-2xl p-10 border border-zinc-100">
        <div className="text-center mb-10">
          <div className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-xl shadow-blue-200">
            <LogIn className="text-white" size={32} />
          </div>
          <h2 className="text-3xl font-black tracking-tighter">ADMIN LOGIN</h2>
          <p className="text-zinc-400 font-medium mt-2">Restricted access for Rappani Admin</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-6">
          <div>
            <label className="block text-xs font-black uppercase tracking-widest text-zinc-500 mb-2 ml-1">Username</label>
            <input 
              type="text" 
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-6 py-4 bg-zinc-50 border-2 border-transparent focus:border-blue-600 rounded-2xl outline-none transition-all"
              placeholder="Enter admin username"
            />
          </div>
          <div>
            <label className="block text-xs font-black uppercase tracking-widest text-zinc-500 mb-2 ml-1">Password</label>
            <div className="relative">
              <input 
                type={showPassword ? "text" : "password"} 
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-6 py-4 bg-zinc-50 border-2 border-transparent focus:border-blue-600 rounded-2xl outline-none transition-all pr-14"
                placeholder="••••••••"
              />
              <button 
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 transition-colors"
              >
                {showPassword ? <Eye size={20} /> : <Eye size={20} className="opacity-40" />}
              </button>
            </div>
          </div>
          {error && <p className="text-red-500 text-xs font-bold text-center">{error}</p>}
          <button 
            disabled={isLoggingIn}
            className="w-full py-5 bg-zinc-900 text-white rounded-2xl font-black text-sm tracking-widest uppercase hover:bg-blue-600 transition-all shadow-xl disabled:opacity-50"
          >
            {isLoggingIn ? 'Verifying...' : 'Sign In'}
          </button>
        </form>
        <button onClick={onBack} className="w-full mt-6 text-zinc-400 font-bold text-sm hover:text-zinc-900 transition-colors">
          Back to Store
        </button>
      </motion.div>
    </div>
  );
}

// --- Admin Dashboard Component ---
function AdminDashboard({ products, onRefresh, onLogout, onBack }: { products: Product[], onRefresh: () => void, onLogout: () => void, onBack: () => void }) {
  const [isAdding, setIsAdding] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this product?')) return;
    try {
      await fetch(`/api/products/${id}`, { method: 'DELETE' });
      onRefresh();
    } catch (err) {
      console.error('Delete failed:', err);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-50">
      <nav className="bg-white border-b border-zinc-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex justify-between items-center">
          <div className="flex items-center gap-4">
            <h1 className="text-xl font-black tracking-tighter">ADMIN PANEL</h1>
            <span className="px-3 py-1 bg-blue-50 text-blue-600 text-[10px] font-black uppercase tracking-widest rounded-full">Pro Mode</span>
          </div>
          <div className="flex items-center gap-4">
            <button onClick={onBack} className="text-sm font-bold text-zinc-500 hover:text-zinc-900 transition-colors">View Site</button>
            <button onClick={onLogout} className="p-2.5 bg-red-50 text-red-500 rounded-full hover:bg-red-500 hover:text-white transition-all">
              <LogOut size={20} />
            </button>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex justify-between items-center mb-10">
          <div>
            <h2 className="text-4xl font-black tracking-tighter">Inventory</h2>
            <p className="text-zinc-500 font-medium">Manage your products and listings</p>
          </div>
          <button 
            onClick={() => setIsAdding(true)}
            className="px-8 py-4 bg-blue-600 text-white rounded-2xl font-black text-sm tracking-widest uppercase hover:bg-blue-700 transition-all shadow-xl shadow-blue-100 flex items-center gap-2"
          >
            <Plus size={20} /> Add Product
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {products.map(product => (
            <div key={product.id} className="bg-white rounded-[2rem] p-6 border border-zinc-100 shadow-sm flex gap-6 items-center">
              <div className="w-24 h-24 rounded-2xl overflow-hidden bg-zinc-100 flex-shrink-0">
                <img src={product.image_url} alt={product.name} className="w-full h-full object-cover" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-bold text-lg truncate">{product.name}</h3>
                <p className="text-blue-600 font-black">₹{product.price}</p>
                <div className="flex gap-2 mt-3">
                  <button onClick={() => setEditingProduct(product)} className="p-2 bg-zinc-50 text-zinc-600 rounded-lg hover:bg-blue-50 hover:text-blue-600 transition-colors">
                    <Edit2 size={16} />
                  </button>
                  <button onClick={() => handleDelete(product.id)} className="p-2 bg-zinc-50 text-zinc-600 rounded-lg hover:bg-red-50 hover:text-red-500 transition-colors">
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </main>

      <AnimatePresence>
        {(isAdding || editingProduct) && (
          <ProductFormModal 
            product={editingProduct} 
            onClose={() => { setIsAdding(false); setEditingProduct(null); }} 
            onSuccess={() => { setIsAdding(false); setEditingProduct(null); onRefresh(); }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

// --- Product Form Modal (With Camera Integration) ---
function ProductFormModal({ product, onClose, onSuccess }: { product: Product | null, onClose: () => void, onSuccess: () => void }) {
  const [name, setName] = useState(product?.name || '');
  const [description, setDescription] = useState(product?.description || '');
  const [price, setPrice] = useState(product?.price.toString() || '');
  const [category, setCategory] = useState(product?.category || 'Stationery');
  const [imageUrl, setImageUrl] = useState(product?.image_url || '');
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const startCamera = async () => {
    setIsCameraOpen(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      if (videoRef.current) videoRef.current.srcObject = stream;
    } catch (err) {
      console.error('Camera failed:', err);
      alert('Could not access camera');
      setIsCameraOpen(false);
    }
  };

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const context = canvasRef.current.getContext('2d');
      if (context) {
        canvasRef.current.width = videoRef.current.videoWidth;
        canvasRef.current.height = videoRef.current.videoHeight;
        context.drawImage(videoRef.current, 0, 0);
        const dataUrl = canvasRef.current.toDataURL('image/jpeg');
        setImageUrl(dataUrl);
        stopCamera();
      }
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
    }
    setIsCameraOpen(false);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setImageUrl(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const url = product ? `/api/products/${product.id}` : '/api/products';
      const method = product ? 'PUT' : 'POST';
      await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, description, price: parseFloat(price), category, image_url: imageUrl })
      });
      onSuccess();
    } catch (err) {
      console.error('Save failed:', err);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} className="absolute inset-0 bg-zinc-900/60 backdrop-blur-md" />
      <motion.div initial={{ opacity: 0, scale: 0.9, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.9, y: 20 }} className="relative w-full max-w-2xl bg-white rounded-[2.5rem] shadow-2xl p-8 md:p-12 overflow-y-auto max-h-[90vh]">
        <h2 className="text-3xl font-black tracking-tighter mb-8">{product ? 'EDIT PRODUCT' : 'NEW PRODUCT'}</h2>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-6">
              <div>
                <label className="block text-xs font-black uppercase tracking-widest text-zinc-500 mb-2 ml-1">Product Image</label>
                <div className="aspect-square rounded-3xl bg-zinc-50 border-2 border-dashed border-zinc-200 overflow-hidden relative group">
                  {imageUrl ? (
                    <>
                      <img src={imageUrl} alt="Preview" className="w-full h-full object-cover" />
                      <button type="button" onClick={() => setImageUrl('')} className="absolute top-2 right-2 p-2 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
                        <X size={16} />
                      </button>
                    </>
                  ) : (
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 p-6 text-center">
                      <ImageIcon className="text-zinc-300" size={48} />
                      <div className="flex flex-wrap justify-center gap-2">
                        <button type="button" onClick={startCamera} className="px-4 py-2 bg-zinc-900 text-white rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center gap-2">
                          <Camera size={14} /> Camera
                        </button>
                        <label className="px-4 py-2 bg-white border border-zinc-200 rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center gap-2 cursor-pointer hover:bg-zinc-50">
                          <Upload size={14} /> Gallery
                          <input type="file" accept="image/*" className="hidden" onChange={handleFileUpload} />
                        </label>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="space-y-6">
              <div>
                <label className="block text-xs font-black uppercase tracking-widest text-zinc-500 mb-2 ml-1">Name</label>
                <input type="text" required value={name} onChange={(e) => setName(e.target.value)} className="w-full px-6 py-4 bg-zinc-50 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500/20" />
              </div>
              <div>
                <label className="block text-xs font-black uppercase tracking-widest text-zinc-500 mb-2 ml-1">Price (₹)</label>
                <input type="number" step="0.01" required value={price} onChange={(e) => setPrice(e.target.value)} className="w-full px-6 py-4 bg-zinc-50 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500/20" />
              </div>
              <div>
                <label className="block text-xs font-black uppercase tracking-widest text-zinc-500 mb-2 ml-1">Category</label>
                <select value={category} onChange={(e) => setCategory(e.target.value)} className="w-full px-6 py-4 bg-zinc-50 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500/20 appearance-none">
                  <option>Stationery</option>
                  <option>Bags</option>
                  <option>Project Materials</option>
                  <option>Home & Gifts</option>
                </select>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-black uppercase tracking-widest text-zinc-500 mb-2 ml-1">Description</label>
            <textarea rows={3} required value={description} onChange={(e) => setDescription(e.target.value)} className="w-full px-6 py-4 bg-zinc-50 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500/20 resize-none" />
          </div>

          <div className="flex gap-4 pt-4">
            <button type="button" onClick={onClose} className="flex-1 py-5 border-2 border-zinc-100 rounded-2xl font-black text-sm tracking-widest uppercase hover:bg-zinc-50 transition-all">Cancel</button>
            <button disabled={isSaving} type="submit" className="flex-1 py-5 bg-blue-600 text-white rounded-2xl font-black text-sm tracking-widest uppercase hover:bg-blue-700 transition-all shadow-xl shadow-blue-100 flex items-center justify-center gap-2">
              <Save size={18} /> {isSaving ? 'Saving...' : 'Save Product'}
            </button>
          </div>
        </form>

        {/* Camera Overlay */}
        <AnimatePresence>
          {isCameraOpen && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[110] bg-black flex flex-col">
              <div className="relative flex-1 flex items-center justify-center overflow-hidden">
                <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover" />
                <canvas ref={canvasRef} className="hidden" />
              </div>
              <div className="p-8 bg-zinc-900 flex justify-between items-center">
                <button onClick={stopCamera} className="p-4 text-white hover:bg-white/10 rounded-full transition-colors"><X size={32} /></button>
                <button onClick={capturePhoto} className="w-20 h-20 bg-white rounded-full border-8 border-zinc-700 active:scale-90 transition-transform" />
                <div className="w-16" /> {/* Spacer */}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}

// --- Footer Component ---
function Footer() {
  return (
    <footer className="bg-zinc-900 text-white pt-32 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-16 mb-24">
          <div className="lg:col-span-1">
            <a href="/" className="text-3xl font-black tracking-tighter text-white mb-8 block">RAPPANI FANCY STORE.</a>
            <p className="text-zinc-400 leading-relaxed mb-8 text-lg">
              Your one-stop destination for fancy items, stationery, and school essentials.
            </p>
            <div className="flex gap-4">
              <SocialIcon icon={<Instagram size={20} />} href="https://instagram.com/frds_call_me_rappani" />
              <SocialIcon icon={<Twitter size={20} />} href="#" />
              <SocialIcon icon={<Facebook size={20} />} href="#" />
            </div>
          </div>
          <div>
            <h4 className="text-xs font-black uppercase tracking-[0.3em] mb-8 text-zinc-500">Contact Us</h4>
            <ul className="space-y-6 text-zinc-300 font-medium">
              <li className="flex items-center gap-4">
                <div className="w-10 h-10 bg-zinc-800 rounded-xl flex items-center justify-center text-blue-400"><Phone size={18} /></div>
                <div className="flex flex-col">
                  <span>+91 63841 37974</span>
                  <span>+91 89403 24030</span>
                </div>
              </li>
              <li className="flex items-center gap-4">
                <div className="w-10 h-10 bg-zinc-800 rounded-xl flex items-center justify-center text-blue-400"><Mail size={18} /></div>
                <span>mohamedazz545@gmail.com</span>
              </li>
              <li className="flex items-center gap-4">
                <div className="w-10 h-10 bg-zinc-800 rounded-xl flex items-center justify-center text-emerald-400"><MessageCircle size={18} /></div>
                <div className="flex flex-col gap-1">
                  <a href="https://wa.me/916384137974" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors text-sm">WhatsApp Chat 1</a>
                  <a href="https://wa.me/918940324030" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors text-sm">WhatsApp Chat 2</a>
                </div>
              </li>
            </ul>
          </div>
          <div>
            <h4 className="text-xs font-black uppercase tracking-[0.3em] mb-8 text-zinc-500">Shop</h4>
            <ul className="space-y-4 text-zinc-300 font-medium">
              <li><a href="#" className="hover:text-blue-400 transition-colors">All Products</a></li>
              <li><a href="#" className="hover:text-blue-400 transition-colors">New Arrivals</a></li>
              <li><a href="#" className="hover:text-blue-400 transition-colors">Best Sellers</a></li>
            </ul>
          </div>
          <div>
            <h4 className="text-xs font-black uppercase tracking-[0.3em] mb-8 text-zinc-500">Location</h4>
            <p className="text-zinc-400 leading-relaxed">
              Rappani Fancy Store<br />
              Main Road, Your City,<br />
              Tamil Nadu, India
            </p>
          </div>
        </div>
        <div className="pt-12 border-t border-zinc-800 flex flex-col md:flex-row justify-between items-center gap-6 text-zinc-500 text-[10px] font-black uppercase tracking-[0.2em]">
          <p>© 2026 RAPPANI FANCY STORE. ALL RIGHTS RESERVED.</p>
          <div className="flex gap-8">
            <a href="#" className="hover:text-white transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-white transition-colors">Terms of Service</a>
          </div>
        </div>
      </div>
    </footer>
  );
}

function SocialIcon({ icon, href }: { icon: React.ReactNode, href: string }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className="w-12 h-12 bg-zinc-800 rounded-2xl flex items-center justify-center text-zinc-400 hover:bg-blue-600 hover:text-white transition-all hover:-translate-y-1">
      {icon}
    </a>
  );
}
