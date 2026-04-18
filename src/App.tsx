/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  ShoppingCart, 
  Package, 
  AlertCircle, 
  CheckCircle2, 
  Trash2, 
  Plus, 
  Minus,
  BrainCircuit,
  Loader2,
  Search,
  RefreshCcw,
  Store,
  MapPin,
  Phone,
  Info,
  Save,
  User,
  Settings,
  LogOut,
  ChevronDown,
  Flame,
  UtensilsCrossed,
  BarChart3,
  TrendingUp,
  History,
  Scale,
  ShieldCheck,
  Edit2,
  Menu,
  ChevronLeft,
  ChevronRight,
  Filter,
  Calendar,
  Users,
  QrCode,
  Wallet,
  Banknote,
  CreditCard
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  AreaChart, 
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { supabase, isSupabaseConfigured } from './lib/supabase';
import { validateProduct } from './services/geminiService';
import { Product, Sale, AIValidationResult, StoreInfo } from './types';
import { cn } from './lib/utils';
import Auth from './components/Auth';

// Mock data for initial preview/demo (Seblak Prasmanan Ingredients)
const MOCK_PRODUCTS: Product[] = [
  // TOPPING
  { id: '1', name: 'Kerupuk Pelangi (50g)', price: 2000, stock: 100, category: 'Topping', description: 'Kerupuk warna-warni khas seblak.', contract_type: 'standard' },
  { id: '2', name: 'Mi Kuning Basah', price: 3000, stock: 50, category: 'Topping', description: 'Mi kuning pendamping seblak.', contract_type: 'standard' },
  { id: '3', name: 'Makaroni Ulir', price: 2500, stock: 80, category: 'Topping', description: 'Makaroni kenyal untuk seblak.', contract_type: 'standard' },
  { id: '4', name: 'Bakso Sapi Slice', price: 5000, stock: 30, category: 'Topping', description: 'Bakso sapi pilihan.', contract_type: 'consignment' },
  { id: '5', name: 'Sosis Bratwurst', price: 4500, stock: 40, category: 'Topping', description: 'Sosis premium.', contract_type: 'standard' },
  { id: '6', name: 'Telur Ayam (1 butir)', price: 3000, stock: 60, category: 'Topping', description: 'Telur ayam segar.', contract_type: 'mudharabah' },
  { id: '7', name: 'Sayur Sawi Hijau', price: 1500, stock: 20, category: 'Topping', description: 'Sayuran segar.', contract_type: 'standard' },
  { id: '8', name: 'Ceker Pedas (2 pcs)', price: 4000, stock: 15, category: 'Topping', description: 'Ceker ayam dengan bumbu mercon.', contract_type: 'standard' },
  
  // LEVEL
  { id: 'L1', name: 'Level 1 (Ringan)', price: 0, stock: 9999, category: 'Level', description: 'Sedikit pedas saja.', contract_type: 'standard' },
  { id: 'L2', name: 'Level 2 (Sedang)', price: 2000, stock: 9999, category: 'Level', description: 'Pedas yang pas di lidah.', contract_type: 'standard' },
  { id: 'L3', name: 'Level 3 (Pedas)', price: 4000, stock: 9999, category: 'Level', description: 'Pedas nendang!', contract_type: 'standard' },
  
  // RASA
  { id: 'R1', name: 'Rasa Asin', price: 0, stock: 9999, category: 'Rasa', description: 'Gurih asin klasik.', contract_type: 'standard' },
  { id: 'R2', name: 'Rasa Asin Gurih', price: 0, stock: 9999, category: 'Rasa', description: 'Extra kaldu gurih.', contract_type: 'standard' },
  { id: 'R3', name: 'Rasa Manis', price: 0, stock: 9999, category: 'Rasa', description: 'Kecap manis pilihan.', contract_type: 'standard' },
  { id: 'R4', name: 'Rasa Asin Manis', price: 0, stock: 9999, category: 'Rasa', description: 'Mix asin dan manis.', contract_type: 'standard' },
  
  // MINUMAN
  { id: 'M1', name: 'Es Teh Manis', price: 5000, stock: 50, category: 'Minuman', description: 'Segar dingin.', contract_type: 'standard' },
  { id: 'M2', name: 'Es Jeruk', price: 7000, stock: 30, category: 'Minuman', description: 'Vitamin C alami.', contract_type: 'standard' },
  { id: 'M3', name: 'Air Mineral', price: 3000, stock: 100, category: 'Minuman', description: '600ml.', contract_type: 'standard' },
];

const DEFAULT_STORE_INFO: StoreInfo = {
  name: 'Seblak Prasmanan UMKMOO',
  location: 'Bandung, Jawa Barat',
  contact: '+62 812-9999-8888',
  description: 'Nikmati sensasi seblak prasmanan bebas pilih bahan sendiri!',
  bank_name: 'BSI (Bank Syariah Indonesia)',
  bank_account_number: '7788-9911-22',
  bank_account_name: 'SEBLAK UMKMOO BAKERY',
  wallet_name: 'QRIS / DANA / OVO',
  wallet_number: '0812-9999-8888'
};

type MenuTab = 'kasir' | 'persediaan' | 'overview' | 'performa' | 'ai-config' | 'settings';

export default function App() {
  const [user, setUser] = useState<any>(null);
  const [authChecking, setAuthChecking] = useState(true);
  const [activeTab, setActiveTab] = useState<MenuTab>('kasir');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [timeFilter, setTimeFilter] = useState<'today' | 'week' | 'month'>('week');
  const [activeCategory, setActiveCategory] = useState<string>('Topping');
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'qris' | 'transfer'>('cash');
  const [cashReceived, setCashReceived] = useState<number>(0);
  const [performaTab, setPerformaTab] = useState<'keuangan' | 'bagi-hasil' | 'retur'>('keuangan');
  const [products, setProducts] = useState<Product[]>([]);
  const [salesHistory, setSalesHistory] = useState<Sale[]>([]);
  const [cart, setCart] = useState<{ product: Product; quantity: number }[]>([]);
  const [loading, setLoading] = useState(true);
  const [checkingStock, setCheckingStock] = useState<string | null>(null);
  const [aiValidating, setAiValidating] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [aiFeedback, setAiFeedback] = useState<{ [productId: string]: AIValidationResult }>({});
  const [searchQuery, setSearchQuery] = useState('');
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [showReceipt, setShowReceipt] = useState(false);
  const [isAddingProduct, setIsAddingProduct] = useState(false);
  const [newProduct, setNewProduct] = useState<Partial<Product>>({
    name: '',
    price: 0,
    stock: 0,
    category: 'Basic',
    description: '',
    contract_type: 'standard'
  });
  const [lastTransaction, setLastTransaction] = useState<{
    items: { product: Product; quantity: number }[];
    total: number;
    tax: number;
    finalTotal: number;
    id: string;
    date: string;
    paymentMethod: 'cash' | 'qris' | 'transfer';
    cashReceived?: number;
  } | null>(null);
  const [storeInfo, setStoreInfo] = useState<StoreInfo>(() => {
    const saved = localStorage.getItem('umkmoo_store_info');
    return saved ? JSON.parse(saved) : DEFAULT_STORE_INFO;
  });

  useEffect(() => {
    const checkUser = async () => {
      if (supabase) {
        const { data: { session } } = await supabase.auth.getSession();
        setUser(session?.user ?? null);
      } else {
        const savedUser = localStorage.getItem('umkmoo_mock_logged_user');
        if (savedUser) setUser(JSON.parse(savedUser));
      }
      setAuthChecking(false);
    };
    checkUser();

    if (supabase) {
      const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
        setUser(session?.user ?? null);
      });
      return () => subscription.unsubscribe();
    }
  }, []);

  const handleLogout = async () => {
    if (supabase) {
      await supabase.auth.signOut();
    } else {
      localStorage.removeItem('umkmoo_mock_logged_user');
      setUser(null);
    }
  };

  const handleAuthSuccess = (authUser: any) => {
    setUser(authUser);
    if (!supabase) {
      localStorage.setItem('umkmoo_mock_logged_user', JSON.stringify(authUser));
    }
  };

  useEffect(() => {
    fetchProducts();
    if (activeTab === 'overview') fetchSales();
  }, [activeTab]);

  const fetchProducts = async () => {
    setLoading(true);
    setError(null);
    
    if (!isSupabaseConfigured) {
      // Load standard mock products
      let currentProducts = [...MOCK_PRODUCTS];
      
      // Load custom added products
      const savedCustom = localStorage.getItem('umkmoo_custom_products');
      if (savedCustom) {
        currentProducts = [...currentProducts, ...JSON.parse(savedCustom)];
      }

      // Apply stock updates
      const savedStock = localStorage.getItem('umkmoo_mock_stock');
      if (savedStock) {
        const stockMap = JSON.parse(savedStock);
        setProducts(currentProducts.map(p => ({
          ...p,
          stock: stockMap[p.id] !== undefined ? stockMap[p.id] : p.stock
        })));
      } else {
        setProducts(currentProducts);
      }
      setLoading(false);
      return;
    }

    try {
      const { data, error: sbError } = await supabase!
        .from('products')
        .select('*')
        .order('name');

      if (sbError) throw sbError;
      setProducts(data || []);
    } catch (err: any) {
      console.error('Error fetching products:', err);
      setError('Gagal mengambil data produk dari Supabase.');
      setProducts(MOCK_PRODUCTS);
    } finally {
      setLoading(false);
    }
  };

  const fetchSales = async () => {
    if (!isSupabaseConfigured) {
      const savedSales = localStorage.getItem('umkmoo_mock_sales');
      setSalesHistory(savedSales ? JSON.parse(savedSales) : []);
      return;
    }

    try {
      const { data, error: sbError } = await supabase!
        .from('sales')
        .select('*')
        .order('created_at', { ascending: false });

      if (sbError) throw sbError;
      setSalesHistory(data || []);
    } catch (err: any) {
      console.error('Error fetching sales:', err);
    }
  };

  const updateProductStock = async (productId: string, newStock: number) => {
    if (!isSupabaseConfigured) {
      const savedStock = localStorage.getItem('umkmoo_mock_stock');
      const stockMap = savedStock ? JSON.parse(savedStock) : {};
      stockMap[productId] = newStock;
      localStorage.setItem('umkmoo_mock_stock', JSON.stringify(stockMap));
      setProducts(prev => prev.map(p => p.id === productId ? { ...p, stock: newStock } : p));
      return;
    }

    try {
      const { error: sbError } = await supabase!
        .from('products')
        .update({ stock: newStock })
        .eq('id', productId);

      if (sbError) throw sbError;
      setProducts(prev => prev.map(p => p.id === productId ? { ...p, stock: newStock } : p));
    } catch (err: any) {
      setError('Gagal memperbarui stok.');
    }
  };

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const productToSave: Product = {
      ...newProduct as Product,
      id: Math.random().toString(36).substr(2, 9),
    };

    if (!isSupabaseConfigured) {
      // Mock logic: persist to a local list of "custom" products
      const savedCustom = localStorage.getItem('umkmoo_custom_products');
      const customProducts = savedCustom ? JSON.parse(savedCustom) : [];
      const updatedCustom = [...customProducts, productToSave];
      localStorage.setItem('umkmoo_custom_products', JSON.stringify(updatedCustom));
      
      setProducts(prev => [...prev, productToSave]);
      setIsAddingProduct(false);
      setNewProduct({
        name: '',
        price: 0,
        stock: 0,
        category: 'Topping',
        description: '',
        contract_type: 'standard'
      });
      setLoading(false);
      setSuccess('Bahan baru berhasil ditambahkan!');
      setTimeout(() => setSuccess(null), 3000);
      return;
    }

    try {
      const { error: sbError } = await supabase!
        .from('products')
        .insert(productToSave);

      if (sbError) throw sbError;
      
      setProducts(prev => [...prev, productToSave]);
      setIsAddingProduct(false);
      setNewProduct({
        name: '',
        price: 0,
        stock: 0,
        category: 'Topping',
        description: '',
        contract_type: 'standard'
      });
      setSuccess('Bahan baru berhasil ditambahkan!');
      setTimeout(() => setSuccess(null), 3000);
    } catch (err: any) {
      setError('Gagal menambahkan bahan baru.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const addToCart = async (product: Product) => {
    setError(null);
    setSuccess(null);
    
    setCheckingStock(product.id);
    let currentStock = product.stock;

    if (isSupabaseConfigured) {
      const { data, error: stockError } = await supabase!
        .from('products')
        .select('stock')
        .eq('id', product.id)
        .single();
      
      if (stockError || !data) {
        setError('Gagal memeriksa stok.');
        setCheckingStock(null);
        return;
      }
      currentStock = data.stock;
    }

    if (currentStock <= 0) {
      setError(`Stok untuk "${product.name}" tidak tersedia.`);
      setCheckingStock(null);
      return;
    }
    setCheckingStock(null);

    setAiValidating(product.id);
    const validationResult = await validateProduct(product);
    setAiFeedback(prev => ({ ...prev, [product.id]: validationResult }));
    setAiValidating(null);

    setCart(prev => {
      const existing = prev.find(item => item.product.id === product.id);
      if (existing) {
        return prev.map(item => 
          item.product.id === product.id 
            ? { ...item, quantity: item.quantity + 1 } 
            : item
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
  };

  const removeFromCart = (productId: string) => {
    setCart(prev => prev.filter(item => item.product.id !== productId));
  };

  const updateQuantity = (productId: string, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.product.id === productId) {
        const newQty = Math.max(1, item.quantity + delta);
        return { ...item, quantity: newQty };
      }
      return item;
    }));
  };

  const checkout = async () => {
    if (cart.length === 0) return;
    if (paymentMethod === 'cash' && cashReceived < finalTotal) {
      setError('Uang tunai yang diterima kurang dari total pembayaran.');
      return;
    }
    setLoading(true);
    setError(null);

    try {
      if (isSupabaseConfigured) {
        for (const item of cart) {
          const { error: saleErr } = await supabase!
            .from('sales')
            .insert({
              product_id: item.product.id,
              quantity: item.quantity,
              total_price: item.product.price * item.quantity,
              payment_method: paymentMethod
            });
          
          if (saleErr) throw saleErr;

          const { error: stockErr } = await supabase!
            .from('products')
            .update({ stock: item.product.stock - item.quantity })
            .eq('id', item.product.id);

          if (stockErr) throw stockErr;
        }
      } else {
        // Handle mock checkout
        const savedSales = localStorage.getItem('umkmoo_mock_sales');
        const sales = savedSales ? JSON.parse(savedSales) : [];
        const newSales = cart.map(item => ({
          id: Math.random().toString(36).substr(2, 9),
          product_id: item.product.id,
          quantity: item.quantity,
          total_price: item.product.price * item.quantity,
          payment_method: paymentMethod,
          created_at: new Date().toISOString()
        }));
        localStorage.setItem('umkmoo_mock_sales', JSON.stringify([...newSales, ...sales]));

        // Update mock stock
        const savedStock = localStorage.getItem('umkmoo_mock_stock');
        const stockMap = savedStock ? JSON.parse(savedStock) : {};
        cart.forEach(item => {
          stockMap[item.product.id] = (item.product.stock - item.quantity);
        });
        localStorage.setItem('umkmoo_mock_stock', JSON.stringify(stockMap));
      }

      setLastTransaction({
        items: [...cart],
        total: totalAmount,
        tax: tax,
        finalTotal: finalTotal,
        id: Math.random().toString(36).substr(2, 9).toUpperCase(),
        date: new Date().toISOString(),
        paymentMethod: paymentMethod,
        cashReceived: paymentMethod === 'cash' ? cashReceived : undefined
      });
      
      setSuccess('Transaksi berhasil disimpan!');
      setCart([]);
      setCashReceived(0);
      setShowReceipt(true);
      fetchProducts();
    } catch (err: any) {
      setError('Terjadi kesalahan saat memproses transaksi.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const saveStoreInfo = (e: React.FormEvent) => {
    e.preventDefault();
    localStorage.setItem('umkmoo_store_info', JSON.stringify(storeInfo));
    setSuccess('Pengaturan toko berhasil disimpan!');
    setTimeout(() => setSuccess(null), 3000);
  };

  const totalAmount = cart.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);
  const tax = totalAmount * 0.11;
  const finalTotal = totalAmount + tax;

  const filteredProducts = products.filter(p => 
    (p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    p.category.toLowerCase().includes(searchQuery.toLowerCase())) &&
    (activeTab === 'kasir' ? p.category === activeCategory : true)
  );

  const categories = ['Topping', 'Level', 'Rasa', 'Minuman'];

  if (authChecking) {
    return (
      <div className="h-screen w-full flex items-center justify-center bg-bg">
        <Loader2 className="w-8 h-8 animate-spin text-accent" />
      </div>
    );
  }

  if (!user) {
    return <Auth onAuthSuccess={handleAuthSuccess} />;
  }

  return (
    <div className="flex h-screen w-full bg-bg text-text-main font-sans selection:bg-accent/20">
      {/* Sidebar - High Density Aesthetic */}
      <motion.aside 
        initial={false}
        animate={{ width: isSidebarOpen ? 240 : 70 }}
        className="bg-sidebar-bg flex flex-col shrink-0 overflow-hidden relative"
      >
        <div className={cn("p-6 mb-6 flex items-center transition-all", isSidebarOpen ? "justify-between" : "justify-center")}>
          {isSidebarOpen && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-white font-bold text-lg transition-all cursor-default whitespace-nowrap"
            >
              UMKMOO
            </motion.div>
          )}
          <button 
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="text-emerald-100/60 hover:text-white transition-colors p-1"
          >
            {isSidebarOpen ? <ChevronLeft className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        <nav className="flex-1 px-2 space-y-1">
          <div 
            onClick={() => setActiveTab('kasir')}
            className={cn("sidebar-nav-item", activeTab === 'kasir' && "active", !isSidebarOpen && "justify-center px-0")}
            title="Kasir Utama"
          >
            <ShoppingCart className="w-4 h-4 shrink-0" /> 
            {isSidebarOpen && <span className="whitespace-nowrap">Kasir Utama</span>}
          </div>
          <div 
            onClick={() => setActiveTab('persediaan')}
            className={cn("sidebar-nav-item", activeTab === 'persediaan' && "active", !isSidebarOpen && "justify-center px-0")}
            title="Persediaan"
          >
            <Package className="w-4 h-4 shrink-0" /> 
            {isSidebarOpen && <span className="whitespace-nowrap">Persediaan</span>}
          </div>
          <div 
            onClick={() => setActiveTab('overview')}
            className={cn("sidebar-nav-item", activeTab === 'overview' && "active", !isSidebarOpen && "justify-center px-0")}
            title="Overview Penjualan"
          >
            <BarChart3 className="w-4 h-4 shrink-0" /> 
            {isSidebarOpen && <span className="whitespace-nowrap">Overview</span>}
          </div>
          <div 
            onClick={() => setActiveTab('performa')}
            className={cn("sidebar-nav-item", activeTab === 'performa' && "active", !isSidebarOpen && "justify-center px-0")}
            title="Dashboard Performa"
          >
            <TrendingUp className="w-4 h-4 shrink-0" /> 
            {isSidebarOpen && <span className="whitespace-nowrap">Dashboard Performa</span>}
          </div>
          <div 
            onClick={() => setActiveTab('ai-config')}
            className={cn("sidebar-nav-item", activeTab === 'ai-config' && "active", !isSidebarOpen && "justify-center px-0")}
            title="Pengaturan Mudharabah"
          >
            <BrainCircuit className="w-4 h-4 shrink-0" /> 
            {isSidebarOpen && <span className="whitespace-nowrap">Pengaturan Mudharabah</span>}
          </div>
          <div 
            onClick={() => setActiveTab('settings')}
            className={cn("sidebar-nav-item", activeTab === 'settings' && "active", !isSidebarOpen && "justify-center px-0")}
            title="Pengaturan Toko"
          >
            <Store className="w-4 h-4 shrink-0" /> 
            {isSidebarOpen && <span className="whitespace-nowrap">Pengaturan Toko</span>}
          </div>
        </nav>
      </motion.aside>

      {/* Main Container */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="h-16 bg-panel-bg border-b border-border-main flex items-center justify-between px-6 shrink-0 z-20">
          <div className="relative w-80">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
            <input 
              type="text" 
              placeholder="Cari bahan seblak..." 
              className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-border-main rounded-md text-xs focus:ring-1 focus:ring-accent focus:border-accent outline-none transition-all"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          
          <div className="flex items-center gap-6">
            {/* Profile Section */}
            <div className="relative">
              <button 
                onClick={() => setIsProfileOpen(!isProfileOpen)}
                className="flex flex-col items-center gap-0.5 group hover:bg-slate-50 px-3 py-1 rounded-lg transition-all"
              >
                <div className="w-8 h-8 rounded-full bg-accent/10 border border-accent/20 flex items-center justify-center text-accent group-hover:bg-accent group-hover:text-white transition-all shadow-sm">
                  <User className="w-4 h-4" />
                </div>
                <div className="flex items-center gap-1">
                  <span className="text-[9px] font-black text-text-main leading-tight line-clamp-1 max-w-[80px] text-center">{storeInfo.name}</span>
                  <ChevronDown className={cn("w-2 h-2 text-text-muted transition-transform", isProfileOpen && "rotate-180")} />
                </div>
              </button>

              <AnimatePresence>
                {isProfileOpen && (
                  <>
                    <motion.div 
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="fixed inset-0 z-10"
                      onClick={() => setIsProfileOpen(false)}
                    />
                    <motion.div 
                      initial={{ opacity: 0, y: 10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.95 }}
                      className="absolute right-0 mt-2 w-48 bg-white border border-border-main rounded-xl shadow-xl z-20 overflow-hidden"
                    >
                      <div className="p-3 bg-slate-50 border-b border-border-main">
                        <p className="text-[10px] font-black text-text-main uppercase tracking-wider">{storeInfo.name}</p>
                        <p className="text-[9px] text-text-muted mt-0.5">{storeInfo.location}</p>
                      </div>
                      <div className="py-1">
                        <button 
                          onClick={() => { setActiveTab('settings'); setIsProfileOpen(false); }}
                          className="w-full flex items-center gap-2 px-4 py-2 text-xs text-text-main hover:bg-slate-50 transition-colors"
                        >
                          <Settings className="w-3 h-3" /> Pengaturan Akun
                        </button>
                        <button 
                          onClick={handleLogout}
                          className="w-full flex items-center gap-2 px-4 py-2 text-xs text-rose-600 hover:bg-rose-50 transition-colors"
                        >
                          <LogOut className="w-3 h-3" /> Logout
                        </button>
                      </div>
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>
          </div>
        </header>

        {/* Content Body */}
        <div className="flex-1 flex overflow-hidden">
          {activeTab === 'kasir' ? (
            <>
              {/* Catalog Section */}
              <section className="flex-1 bg-bg p-5 overflow-y-auto">
                <div className="flex flex-col gap-4 mb-6">
                  <div className="flex items-center justify-between">
                    <h2 className="text-sm font-bold uppercase tracking-widest text-text-muted flex items-center gap-2">
                      Katalog Prasmanan
                    </h2>
                    <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded">
                      {filteredProducts.length} Pilihan Tersedia
                    </span>
                  </div>

                  {/* Category Selection Tabs */}
                  <div className="flex p-1 bg-slate-100 rounded-xl w-fit">
                    {categories.map((cat) => (
                      <button
                        key={cat}
                        onClick={() => setActiveCategory(cat)}
                        className={cn(
                          "px-6 py-2 text-xs font-bold rounded-lg transition-all",
                          activeCategory === cat 
                            ? "bg-white text-emerald-600 shadow-sm" 
                            : "text-text-muted hover:text-text-main"
                        )}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
                  {filteredProducts.map((product) => (
                    <ProductCard 
                      key={product.id} 
                      product={product} 
                      onAdd={() => addToCart(product)}
                      isChecking={checkingStock === product.id}
                      isValidating={aiValidating === product.id}
                    />
                  ))}
                </div>
              </section>

              {/* Transaction Sidebar */}
              <aside className="w-[340px] bg-panel-bg border-l border-border-main flex flex-col shrink-0 shadow-[-4px_0_24px_rgba(0,0,0,0.02)]">
                <div className="p-4 bg-slate-50 border-b border-border-main font-bold text-xs uppercase tracking-widest">
                  Transaksi Baru
                </div>

                <div className="flex-1 overflow-y-auto p-4 space-y-4">
                  <AnimatePresence mode="popLayout">
                    {cart.length === 0 ? (
                      <div className="h-full flex flex-col items-center justify-center opacity-20 py-20">
                        <ShoppingCart className="w-12 h-12 mb-2" />
                        <p className="text-xs">Keranjang Kosong</p>
                      </div>
                    ) : (
                      cart.map((item) => (
                        <motion.div 
                          key={item.product.id}
                          layout
                          initial={{ opacity: 0, scale: 0.95 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.95 }}
                          className="group"
                        >
                          <div className="flex justify-between items-start text-xs border-b border-dashed border-border-main pb-3">
                            <div>
                              <p className="font-bold">{item.product.name}</p>
                              <p className="text-text-muted mt-0.5">{item.quantity}x Unit</p>
                            </div>
                            <div className="text-right">
                              <p className="font-bold">Rp {(item.product.price * item.quantity).toLocaleString()}</p>
                              <div className="flex items-center gap-1 mt-1 justify-end opacity-0 group-hover:opacity-100 transition-opacity">
                                <button onClick={() => updateQuantity(item.product.id, -1)} className="p-0.5 hover:bg-slate-100 rounded text-text-muted"><Minus className="w-3 h-3" /></button>
                                <button onClick={() => updateQuantity(item.product.id, 1)} className="p-0.5 hover:bg-slate-100 rounded text-text-muted"><Plus className="w-3 h-3" /></button>
                                <button onClick={() => removeFromCart(item.product.id)} className="p-0.5 hover:bg-rose-50 text-rose-500 rounded ml-1"><Trash2 className="w-3 h-3" /></button>
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      ))
                    )}
                  </AnimatePresence>
                </div>

                {/* Summary Box */}
                <div className="p-5 border-t-2 border-border-main bg-slate-50 mt-auto">
                  <div className="space-y-2 mb-4">
                    <div className="flex justify-between text-[11px] text-text-muted">
                      <span>Subtotal</span>
                      <span>Rp {totalAmount.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between text-[11px] text-text-muted">
                      <span>PPN (11%)</span>
                      <span>Rp {tax.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between font-black text-lg border-t border-border-main pt-2 mt-2">
                      <span>TOTAL</span>
                      <span>Rp {finalTotal.toLocaleString()}</span>
                    </div>
                  </div>

                  <div className="space-y-4 mb-4 border-t border-border-main pt-4">
                    <p className="text-[10px] font-black text-text-muted uppercase tracking-widest">Metode Pembayaran (Syariah)</p>
                    <div className="grid grid-cols-3 gap-2">
                      <button 
                        onClick={() => setPaymentMethod('cash')}
                        className={cn(
                          "flex flex-col items-center gap-1.5 p-2 rounded-xl border-2 transition-all",
                          paymentMethod === 'cash' ? "border-accent bg-emerald-50 text-accent" : "border-slate-100 text-text-muted hover:border-slate-200"
                        )}
                      >
                        <Banknote className="w-5 h-5" />
                        <span className="text-[9px] font-bold">Tunai</span>
                      </button>
                      <button 
                        onClick={() => setPaymentMethod('qris')}
                        className={cn(
                          "flex flex-col items-center gap-1.5 p-2 rounded-xl border-2 transition-all",
                          paymentMethod === 'qris' ? "border-accent bg-emerald-50 text-accent" : "border-slate-100 text-text-muted hover:border-slate-200"
                        )}
                      >
                        <QrCode className="w-5 h-5" />
                        <span className="text-[9px] font-bold">QRIS</span>
                      </button>
                      <button 
                        onClick={() => setPaymentMethod('transfer')}
                        className={cn(
                          "flex flex-col items-center gap-1.5 p-2 rounded-xl border-2 transition-all",
                          paymentMethod === 'transfer' ? "border-accent bg-emerald-50 text-accent" : "border-slate-100 text-text-muted hover:border-slate-200"
                        )}
                      >
                        <CreditCard className="w-5 h-5" />
                        <span className="text-[9px] font-bold">Transfer</span>
                      </button>
                    </div>

                    {paymentMethod === 'cash' && (
                      <div className="space-y-2">
                        <label className="text-[10px] font-black text-text-muted uppercase">Uang Tunai Diterima (Rp)</label>
                        <input 
                          type="number" 
                          value={cashReceived || ''}
                          onChange={(e) => setCashReceived(parseInt(e.target.value) || 0)}
                          className="w-full px-4 py-2 bg-white border border-border-main rounded-lg text-sm font-bold outline-none focus:ring-2 focus:ring-accent"
                          placeholder="Masukkan jumlah uang"
                        />
                        {cashReceived >= finalTotal && (
                          <div className="flex justify-between items-center text-[11px] font-bold text-emerald-600 bg-emerald-50 p-2 rounded-lg">
                            <span>Kembalian:</span>
                            <span>Rp {(cashReceived - finalTotal).toLocaleString()}</span>
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {error && <div className="p-2 mb-3 bg-error/10 text-error text-[10px] font-bold rounded border border-error/20">{error}</div>}
                  {success && <div className="p-2 mb-3 bg-success/10 text-success text-[10px] font-bold rounded border border-success/20">{success}</div>}

                  <button 
                    onClick={checkout}
                    disabled={cart.length === 0 || loading || (paymentMethod === 'cash' && cashReceived < finalTotal)}
                    className={cn(
                      "w-full py-3.5 bg-accent text-white font-bold rounded-lg transition-all active:scale-[0.98] shadow-lg shadow-accent/20 flex items-center justify-center gap-2 uppercase tracking-widest text-xs",
                      (cart.length === 0 || loading || (paymentMethod === 'cash' && cashReceived < finalTotal)) && "opacity-50 grayscale cursor-not-allowed shadow-none"
                    )}
                  >
                    {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "BAYAR & SIMPAN"}
                  </button>
                </div>
              </aside>
            </>
          ) : activeTab === 'persediaan' ? (
            <div className="flex-1 overflow-y-auto bg-bg p-8">
              <div className="max-w-5xl mx-auto space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-xl font-bold text-text-main flex items-center gap-2">
                      <Package className="w-6 h-6 text-accent" /> Inventori Terpadu
                    </h2>
                    <p className="text-xs text-text-muted mt-1">Kelola topping, level, rasa, dan minuman di satu tempat.</p>
                  </div>
                  <div className="flex gap-2">
                    <button 
                      onClick={() => setIsAddingProduct(!isAddingProduct)}
                      className="px-4 py-2 bg-accent text-white text-xs font-bold rounded-lg flex items-center gap-2 hover:scale-[1.02] active:scale-[0.98] transition-all shadow-md shadow-accent/20"
                    >
                      {isAddingProduct ? <Minus className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                      {isAddingProduct ? "Batal" : "Tambah Bahan Baru"}
                    </button>
                    <button onClick={() => fetchProducts()} className="p-2 hover:bg-slate-100 rounded-lg transition-all">
                      <RefreshCcw className="w-4 h-4 text-text-muted" />
                    </button>
                  </div>
                </div>

                {isAddingProduct && (
                  <motion.div 
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-panel-bg border-2 border-emerald-500/20 rounded-xl p-6 shadow-xl mb-6"
                  >
                    <form onSubmit={handleAddProduct} className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-text-muted uppercase">Nama Bahan / Pilihan</label>
                        <input 
                          type="text"
                          required
                          value={newProduct.name}
                          onChange={(e) => setNewProduct({...newProduct, name: e.target.value})}
                          className="w-full px-3 py-2 bg-slate-50 border border-border-main rounded-lg text-xs outline-none focus:ring-1 focus:ring-emerald-500"
                          placeholder="Misal: Batagor Kering"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-text-muted uppercase">Harga (Rp)</label>
                        <input 
                          type="number"
                          required
                          value={newProduct.price || ''}
                          onChange={(e) => setNewProduct({...newProduct, price: parseInt(e.target.value) || 0})}
                          className="w-full px-3 py-2 bg-slate-50 border border-border-main rounded-lg text-xs outline-none focus:ring-1 focus:ring-emerald-500"
                          placeholder="2000"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-text-muted uppercase">Stok Awal</label>
                        <input 
                          type="number"
                          required
                          value={newProduct.stock || ''}
                          onChange={(e) => setNewProduct({...newProduct, stock: parseInt(e.target.value) || 0})}
                          className="w-full px-3 py-2 bg-slate-50 border border-border-main rounded-lg text-xs outline-none focus:ring-1 focus:ring-emerald-500"
                          placeholder="100"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-text-muted uppercase">Kategori</label>
                        <select 
                          value={newProduct.category}
                          onChange={(e) => setNewProduct({...newProduct, category: e.target.value})}
                          className="w-full px-3 py-2 bg-slate-50 border border-border-main rounded-lg text-xs outline-none focus:ring-1 focus:ring-emerald-500"
                        >
                          {categories.map(cat => (
                            <option key={cat} value={cat}>{cat}</option>
                          ))}
                        </select>
                      </div>
                      <div className="md:col-span-2 space-y-1">
                        <label className="text-[10px] font-bold text-text-muted uppercase">Deskripsi</label>
                        <input 
                          type="text"
                          value={newProduct.description}
                          onChange={(e) => setNewProduct({...newProduct, description: e.target.value})}
                          className="w-full px-3 py-2 bg-slate-50 border border-border-main rounded-lg text-xs outline-none focus:ring-1 focus:ring-emerald-500"
                          placeholder="Keterangan singkat..."
                        />
                      </div>
                      <div className="md:col-span-3 flex justify-end pt-2">
                        <button 
                          type="submit"
                          disabled={loading}
                          className="px-6 py-2 bg-emerald-600 text-white text-xs font-bold rounded-lg hover:scale-105 active:scale-95 transition-all flex items-center gap-2"
                        >
                          {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
                          Simpan ke Katalog
                        </button>
                      </div>
                    </form>
                  </motion.div>
                )}

                {success && activeTab === 'persediaan' && (
                  <motion.div 
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="p-3 bg-emerald-50 text-emerald-700 text-[11px] font-bold rounded-lg border border-emerald-100 flex items-center gap-2 mb-6"
                  >
                    <CheckCircle2 className="w-4 h-4" /> {success}
                  </motion.div>
                )}

                {/* Inventory Grouping UI */}
                <div className="space-y-8">
                  {categories.map((cat) => (
                    <div key={cat} className="space-y-4">
                      <h3 className="text-xs font-black uppercase tracking-widest text-emerald-600 flex items-center gap-2 px-1">
                        <div className="w-1.5 h-4 bg-emerald-600 rounded-full"></div>
                        Kategori: {cat}
                      </h3>
                      <div className="bg-panel-bg border border-border-main rounded-xl overflow-hidden shadow-sm">
                        <table className="w-full text-left border-collapse">
                          <thead>
                            <tr className="bg-slate-50 border-b border-border-main">
                              <th className="px-6 py-4 text-[11px] font-black uppercase text-text-muted tracking-widest">Bahan / Produk</th>
                              <th className="px-6 py-4 text-[11px] font-black uppercase text-text-muted tracking-widest">Harga</th>
                              <th className="px-6 py-4 text-[11px] font-black uppercase text-text-muted tracking-widest">Stok Saat Ini</th>
                              <th className="px-6 py-4 text-[11px] font-black uppercase text-text-muted tracking-widest text-right">Aksi</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-border-main">
                            {products.filter(p => p.category === cat).length === 0 ? (
                              <tr><td colSpan={4} className="px-6 py-8 text-center text-xs text-text-muted italic">Tidak ada item di kategori ini.</td></tr>
                            ) : (
                              products.filter(p => p.category === cat).map(product => (
                                <tr key={product.id} className="hover:bg-slate-50/50 transition-colors">
                                  <td className="px-6 py-4">
                                    <p className="text-sm font-bold text-text-main">{product.name}</p>
                                    <p className="text-[10px] text-text-muted line-clamp-1">{product.description}</p>
                                  </td>
                                  <td className="px-6 py-4 text-sm font-bold text-accent">
                                    Rp {product.price.toLocaleString()}
                                  </td>
                                  <td className="px-6 py-4">
                                    <div className="flex items-center gap-2">
                                      <span className={cn(
                                        "text-sm font-black",
                                        product.stock < 10 ? "text-rose-500" : "text-emerald-500"
                                      )}>
                                        {product.stock}
                                      </span>
                                      {product.stock < 10 && <AlertCircle className="w-3 h-3 text-rose-500" />}
                                    </div>
                                  </td>
                                  <td className="px-6 py-4 text-right">
                                    <div className="flex items-center justify-end gap-2">
                                      <button 
                                        onClick={() => updateProductStock(product.id, Math.max(0, product.stock - 5))}
                                        className="p-1.5 hover:bg-rose-50 text-rose-500 rounded border border-transparent hover:border-rose-100"
                                      >
                                        <Minus className="w-3.5 h-3.5" />
                                      </button>
                                      <button 
                                        onClick={() => updateProductStock(product.id, product.stock + 5)}
                                        className="p-1.5 hover:bg-emerald-50 text-emerald-500 rounded border border-transparent hover:border-emerald-100"
                                      >
                                        <Plus className="w-3.5 h-3.5" />
                                      </button>
                                    </div>
                                  </td>
                                </tr>
                              ))
                            )}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : activeTab === 'overview' ? (
            <div className="flex-1 overflow-y-auto bg-bg p-8">
              <div className="max-w-6xl mx-auto space-y-8">
                {/* Header Overview */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <h2 className="text-2xl font-black text-text-main flex items-center gap-3">
                      <BarChart3 className="w-8 h-8 text-accent" /> Overview Bisnis Seblak
                    </h2>
                    <p className="text-sm text-text-muted mt-1">Ringkasan performa dan statistik operasional warung Anda.</p>
                  </div>
                  
                  <div className="flex items-center gap-2 bg-white border border-border-main p-1 rounded-xl shadow-sm">
                    {(['today', 'week', 'month'] as const).map((period) => (
                      <button
                        key={period}
                        onClick={() => setTimeFilter(period)}
                        className={cn(
                          "px-4 py-1.5 rounded-lg text-[10px] font-black uppercase transition-all",
                          timeFilter === period 
                            ? "bg-accent text-white shadow-md shadow-accent/20" 
                            : "text-text-muted hover:bg-slate-50"
                        )}
                      >
                        {period === 'today' ? 'Hari Ini' : period === 'week' ? 'Minggu Ini' : 'Bulan Ini'}
                      </button>
                    ))}
                    <div className="w-[1px] h-4 bg-slate-200 mx-1"></div>
                    <button onClick={() => fetchSales()} className="p-1.5 hover:bg-slate-50 rounded-lg text-text-muted transition-colors">
                      <RefreshCcw className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Statistics Cards */}
                {(() => {
                  const now = new Date();
                  const filteredSales = salesHistory.filter(sale => {
                    const saleDate = new Date(sale.created_at);
                    if (timeFilter === 'today') return saleDate.toDateString() === now.toDateString();
                    if (timeFilter === 'week') {
                      const weekAgo = new Date(now);
                      weekAgo.setDate(now.getDate() - 7);
                      return saleDate >= weekAgo;
                    }
                    if (timeFilter === 'month') {
                      const monthAgo = new Date(now);
                      monthAgo.setMonth(now.getMonth() - 1);
                      return saleDate >= monthAgo;
                    }
                    return true;
                  });

                  const totalRevenue = filteredSales.reduce((sum, s) => sum + s.total_price, 0);
                  const totalItems = filteredSales.reduce((sum, s) => sum + s.quantity, 0);
                  const totalTransactions = filteredSales.length;
                  
                  // Best Selling Product
                  const productMap: { [id: string]: number } = {};
                  filteredSales.forEach(s => {
                    productMap[s.product_id] = (productMap[s.product_id] || 0) + s.quantity;
                  });
                  const bestSellerId = Object.entries(productMap).sort((a, b) => b[1] - a[1])[0]?.[0];
                  const bestSeller = products.find(p => p.id === bestSellerId);

                  // Chart Data Preparation
                  const chartData = filteredSales.reduce((acc: any[], sale) => {
                    const date = new Date(sale.created_at).toLocaleDateString();
                    const existing = acc.find(d => d.date === date);
                    if (existing) {
                      existing.revenue += sale.total_price;
                      existing.sales += sale.quantity;
                    } else {
                      acc.push({ date, revenue: sale.total_price, sales: sale.quantity });
                    }
                    return acc;
                  }, []).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

                  return (
                    <>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="bg-panel-bg p-5 rounded-2xl border border-border-main shadow-sm">
                          <div className="flex items-center justify-between mb-3">
                            <div className="p-2 bg-emerald-50 text-emerald-600 rounded-xl"><TrendingUp className="w-5 h-5" /></div>
                            <span className="text-[10px] font-black text-emerald-500">+12%</span>
                          </div>
                          <p className="text-[10px] font-black text-text-muted uppercase tracking-wider mb-1">Total Omzet</p>
                          <p className="text-xl font-black text-text-main">Rp {totalRevenue.toLocaleString()}</p>
                        </motion.div>

                        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="bg-panel-bg p-5 rounded-2xl border border-border-main shadow-sm">
                          <div className="flex items-center justify-between mb-3">
                            <div className="p-2 bg-blue-50 text-blue-600 rounded-xl"><ShoppingCart className="w-5 h-5" /></div>
                            <span className="text-[10px] font-black text-blue-500">{totalItems} Item</span>
                          </div>
                          <p className="text-[10px] font-black text-text-muted uppercase tracking-wider mb-1">Bahan Terjual</p>
                          <p className="text-xl font-black text-text-main">{totalTransactions} Trax</p>
                        </motion.div>

                        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="bg-panel-bg p-5 rounded-2xl border border-border-main shadow-sm">
                          <div className="flex items-center justify-between mb-3">
                            <div className="p-2 bg-purple-50 text-purple-600 rounded-xl"><UtensilsCrossed className="w-5 h-5" /></div>
                          </div>
                          <p className="text-[10px] font-black text-text-muted uppercase tracking-wider mb-1">Produk Terlaris</p>
                          <p className="text-sm font-black text-text-main truncate" title={bestSeller?.name || 'Belum Ada'}>
                            {bestSeller?.name || 'Bahan Belum Terjual'}
                          </p>
                        </motion.div>

                        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="bg-panel-bg p-5 rounded-2xl border border-border-main shadow-sm">
                          <div className="flex items-center justify-between mb-3">
                            <div className="p-2 bg-amber-50 text-amber-600 rounded-xl"><Users className="w-5 h-5" /></div>
                          </div>
                          <p className="text-[10px] font-black text-text-muted uppercase tracking-wider mb-1">Estimasi Pelanggan</p>
                          <p className="text-xl font-black text-text-main">{new Set(filteredSales.map(s => s.id)).size}</p>
                        </motion.div>
                      </div>

                      {/* Charts Section */}
                      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        <div className="lg:col-span-2 bg-panel-bg p-6 rounded-2xl border border-border-main shadow-sm">
                          <div className="flex items-center justify-between mb-6">
                            <h3 className="text-xs font-black uppercase text-text-main tracking-widest">Trend Pendapatan (Rp)</h3>
                            <div className="flex items-center gap-2 text-[10px] text-text-muted">
                              <div className="w-2 h-2 rounded-full bg-accent"></div> Pendapatan
                            </div>
                          </div>
                          <div className="h-[300px] w-full">
                            <ResponsiveContainer width="100%" height="100%">
                              <AreaChart data={chartData}>
                                <defs>
                                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.1}/>
                                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                                  </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                <XAxis 
                                  dataKey="date" 
                                  axisLine={false} 
                                  tickLine={false} 
                                  tick={{ fontSize: 9, fill: '#64748b' }}
                                  dy={10}
                                />
                                <YAxis 
                                  axisLine={false} 
                                  tickLine={false} 
                                  tick={{ fontSize: 9, fill: '#64748b' }}
                                  tickFormatter={(val) => `Rp ${val / 1000}k`}
                                />
                                <Tooltip 
                                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', fontSize: '10px' }}
                                  formatter={(value: any) => [`Rp ${value.toLocaleString()}`, 'Pendapatan']}
                                />
                                <Area type="monotone" dataKey="revenue" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#colorRevenue)" />
                              </AreaChart>
                            </ResponsiveContainer>
                          </div>
                        </div>

                        <div className="bg-panel-bg p-6 rounded-2xl border border-border-main shadow-sm flex flex-col">
                          <h3 className="text-xs font-black uppercase text-text-main tracking-widest mb-6">Volume Penjualan (Qty)</h3>
                          <div className="flex-1 min-h-[300px] w-full">
                            <ResponsiveContainer width="100%" height="100%">
                              <BarChart data={chartData}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                <XAxis 
                                  dataKey="date" 
                                  axisLine={false} 
                                  tickLine={false} 
                                  tick={{ fontSize: 9, fill: '#64748b' }}
                                  dy={10}
                                />
                                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 9, fill: '#64748b' }} />
                                <Tooltip 
                                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', fontSize: '10px' }}
                                />
                                <Bar dataKey="sales" fill="#3b82f6" radius={[4, 4, 0, 0]} barSize={20} />
                              </BarChart>
                            </ResponsiveContainer>
                          </div>
                        </div>
                      </div>

                      {/* Recent Sales Table Integration */}
                      <div className="bg-panel-bg border border-border-main rounded-2xl overflow-hidden shadow-sm">
                        <div className="p-4 bg-slate-50 border-b border-border-main flex items-center justify-between">
                          <h3 className="font-black text-[10px] uppercase tracking-widest text-text-main">Aktivitas Transaksi Terakhir</h3>
                          <span className="text-[10px] font-bold text-accent">Real-time Feed</span>
                        </div>
                        <div className="max-h-[400px] overflow-y-auto">
                          <table className="w-full text-left border-collapse">
                            <thead>
                              <tr className="bg-slate-50 border-b border-border-main">
                                <th className="px-6 py-3 text-[9px] font-black uppercase text-text-muted">ID Transaksi</th>
                                <th className="px-6 py-3 text-[9px] font-black uppercase text-text-muted">Item Bahan</th>
                                <th className="px-6 py-3 text-[9px] font-black uppercase text-text-muted">Timestamp</th>
                                <th className="px-6 py-3 text-[9px] font-black uppercase text-text-muted">Kuantitas</th>
                                <th className="px-6 py-3 text-[9px] font-black uppercase text-text-muted text-right">Nilai Transaksi</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-border-main">
                              {filteredSales.length === 0 ? (
                                <tr>
                                  <td colSpan={5} className="px-6 py-12 text-center text-text-muted italic text-xs">Tidak ada data untuk periode ini.</td>
                                </tr>
                              ) : (
                                filteredSales.reverse().slice(0, 10).map(sale => {
                                  const p = products.find(prod => prod.id === sale.product_id);
                                  return (
                                    <tr key={sale.id} className="hover:bg-slate-50/50 transition-colors">
                                      <td className="px-6 py-3 font-mono text-[9px] text-text-muted">#{sale.id.slice(-6).toUpperCase()}</td>
                                      <td className="px-6 py-3 text-xs font-bold text-text-main">
                                        <div className="flex items-center gap-2">
                                          <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
                                          {p?.name || 'Produk Tidak Terdaftar'}
                                        </div>
                                      </td>
                                      <td className="px-6 py-3 text-[10px] text-text-muted">{new Date(sale.created_at).toLocaleTimeString()}</td>
                                      <td className="px-6 py-3 text-xs font-bold text-text-main">{sale.quantity}</td>
                                      <td className="px-6 py-3 text-xs font-black text-accent text-right">Rp {sale.total_price.toLocaleString()}</td>
                                    </tr>
                                  );
                                })
                              )}
                            </tbody>
                          </table>
                        </div>
                        <div className="p-3 bg-slate-50 border-t border-border-main text-center">
                          <button className="text-[10px] font-black text-text-muted hover:text-accent transition-colors">LIHAT SEMUA RIWAYAT</button>
                        </div>
                      </div>
                    </>
                  );
                })()}
              </div>
            </div>
          ) : activeTab === 'performa' ? (
            <div className="flex-1 overflow-y-auto bg-bg p-8">
              <div className="max-w-6xl mx-auto space-y-8">
                {/* Header Performa */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <h2 className="text-2xl font-black text-text-main flex items-center gap-3">
                      <TrendingUp className="w-8 h-8 text-accent" /> Dashboard Performa Syariah
                    </h2>
                    <p className="text-sm text-text-muted mt-1">Laporan akuntansi dan bagi hasil sesuai prinsip ekonomi Islam.</p>
                  </div>
                  
                  <div className="flex items-center gap-2 bg-white border border-border-main p-1 rounded-xl shadow-sm">
                    {(['keuangan', 'bagi-hasil', 'retur'] as const).map((tab) => (
                      <button
                        key={tab}
                        onClick={() => setPerformaTab(tab)}
                        className={cn(
                          "px-4 py-1.5 rounded-lg text-[10px] font-black uppercase transition-all",
                          performaTab === tab 
                            ? "bg-accent text-white shadow-md shadow-accent/20" 
                            : "text-text-muted hover:bg-slate-50"
                        )}
                      >
                        {tab === 'keuangan' ? 'Laporan Keuangan' : tab === 'bagi-hasil' ? 'Bagi Hasil' : 'Barang Retur'}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Tab Content */}
                <AnimatePresence mode="wait">
                  {performaTab === 'keuangan' && (
                    <motion.div 
                      key="keuangan"
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      className="space-y-6"
                    >
                      {/* Financial Stats */}
                      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                        {(() => {
                          const totalPendapatan = salesHistory.reduce((sum, s) => sum + s.total_price, 0);
                          // Mocking expenses for Sharia report context (approx 65% for ingredients/operational)
                          const totalPengeluaran = totalPendapatan * 0.65;
                          const saldoAkhir = totalPendapatan - totalPengeluaran;
                          // Zakat 2.5% if saldo > nisab (mocked nisab Rp 5M)
                          const nisab = 5000000;
                          const zakat = saldoAkhir > nisab ? saldoAkhir * 0.025 : 0;

                          return (
                            <>
                              <div className="bg-panel-bg p-5 rounded-2xl border border-border-main">
                                <p className="text-[10px] font-black text-text-muted uppercase mb-1">Total Pendapatan (Halal)</p>
                                <p className="text-xl font-black text-emerald-600">Rp {totalPendapatan.toLocaleString()}</p>
                                <p className="text-[9px] text-text-muted mt-2 italic">Bebas Riba & Gharar</p>
                              </div>
                              <div className="bg-panel-bg p-5 rounded-2xl border border-border-main">
                                <p className="text-[10px] font-black text-text-muted uppercase mb-1">Total Pengeluaran</p>
                                <p className="text-xl font-black text-rose-600">Rp {totalPengeluaran.toLocaleString()}</p>
                                <p className="text-[9px] text-text-muted mt-2 italic">Biaya Operasional Amanah</p>
                              </div>
                              <div className="bg-panel-bg p-5 rounded-2xl border-2 border-accent shadow-sm">
                                <p className="text-[10px] font-black text-accent uppercase mb-1">Saldo Akhir Bersih</p>
                                <p className="text-xl font-black text-text-main">Rp {saldoAkhir.toLocaleString()}</p>
                              </div>
                              <div className="bg-panel-bg p-5 rounded-2xl border border-emerald-500/20 bg-emerald-50/30">
                                <p className="text-[10px] font-black text-emerald-700 uppercase mb-1">Estimasi Zakat (2.5%)</p>
                                <p className="text-xl font-black text-emerald-700">Rp {zakat.toLocaleString()}</p>
                                <p className="text-[9px] text-emerald-600 mt-2 font-bold">{saldoAkhir > nisab ? 'Melebihi Nisab' : 'Belum Mencapai Nisab'}</p>
                              </div>
                            </>
                          );
                        })()}
                      </div>

                      {/* Financial Chart */}
                      <div className="bg-panel-bg p-6 rounded-2xl border border-border-main">
                        <h3 className="text-xs font-black uppercase text-text-main tracking-widest mb-6">Visualisasi Arus Kas Syariah</h3>
                        <div className="h-[350px]">
                          <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={salesHistory.reduce((acc: any[], sale) => {
                              const date = new Date(sale.created_at).toLocaleDateString();
                              const existing = acc.find(d => d.date === date);
                              if (existing) {
                                existing.pendapatan += sale.total_price;
                                existing.pengeluaran += sale.total_price * 0.65;
                                existing.saldo += sale.total_price * 0.35;
                              } else {
                                acc.push({ 
                                  date, 
                                  pendapatan: sale.total_price, 
                                  pengeluaran: sale.total_price * 0.65,
                                  saldo: sale.total_price * 0.35
                                });
                              }
                              return acc;
                            }, []).slice(-7)}>
                              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                              <XAxis dataKey="date" tick={{fontSize: 10}} axisLine={false} tickLine={false} />
                              <YAxis tick={{fontSize: 10}} axisLine={false} tickLine={false} />
                              <Tooltip />
                              <Area type="monotone" dataKey="pendapatan" stroke="#10b981" fill="#10b981" fillOpacity={0.1} />
                              <Area type="monotone" dataKey="pengeluaran" stroke="#f43f5e" fill="#f43f5e" fillOpacity={0.1} />
                              <Area type="monotone" dataKey="saldo" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.1} />
                            </AreaChart>
                          </ResponsiveContainer>
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {performaTab === 'bagi-hasil' && (
                    <motion.div 
                      key="bagi-hasil"
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      className="space-y-6"
                    >
                      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        <div className="lg:col-span-2 space-y-6">
                          <div className="bg-panel-bg p-6 rounded-2xl border border-border-main">
                            <h3 className="text-xs font-black uppercase text-text-main tracking-widest mb-6">Kalkulasi Mudharabah (Nisbah 60:40)</h3>
                            <div className="space-y-4">
                              {(() => {
                                const totalPendapatan = salesHistory.reduce((sum, s) => sum + s.total_price, 0);
                                const totalProfit = totalPendapatan * 0.35; // Net Profit Margin
                                const ownerShare = totalProfit * 0.6;
                                const managerShare = totalProfit * 0.4;

                                return (
                                  <>
                                    <div className="p-4 bg-slate-50 rounded-xl border border-border-main flex justify-between items-center">
                                      <div>
                                        <p className="text-[10px] font-black text-text-muted uppercase">Total Laba Bersih</p>
                                        <p className="text-lg font-black text-text-main">Rp {totalProfit.toLocaleString()}</p>
                                      </div>
                                      <div className="text-right">
                                        <div className="p-2 bg-emerald-100 text-emerald-700 rounded-lg"><Scale className="w-5 h-5" /></div>
                                      </div>
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                      <div className="p-6 bg-white border border-border-main rounded-2xl shadow-sm hover:shadow-md transition-all">
                                        <p className="text-[10px] font-black text-text-muted uppercase mb-1">Hak Pemilik (60%)</p>
                                        <p className="text-xl font-black text-emerald-600">Rp {ownerShare.toLocaleString()}</p>
                                        <p className="text-[9px] text-text-muted mt-2">Sohibul Mal</p>
                                      </div>
                                      <div className="p-6 bg-white border border-border-main rounded-2xl shadow-sm hover:shadow-md transition-all">
                                        <p className="text-[10px] font-black text-text-muted uppercase mb-1">Hak Pengelola (40%)</p>
                                        <p className="text-xl font-black text-emerald-600">Rp {managerShare.toLocaleString()}</p>
                                        <p className="text-[9px] text-text-muted mt-2">Mudharib</p>
                                      </div>
                                    </div>
                                  </>
                                );
                              })()}
                            </div>
                          </div>
                        </div>

                        <div className="bg-panel-bg p-6 rounded-2xl border border-border-main flex flex-col items-center justify-center">
                          <h3 className="text-[10px] font-black uppercase text-text-muted tracking-widest mb-4">Nisbah Akad (60:40)</h3>
                          <div className="h-[200px] w-full">
                            <ResponsiveContainer width="100%" height="100%">
                              <PieChart>
                                <Pie
                                  data={[
                                    { name: 'Pemilik (Sohibul Mal)', value: 60, fill: '#10b981' },
                                    { name: 'Pengelola (Mudharib)', value: 40, fill: '#cbd5e1' },
                                  ]}
                                  cx="50%"
                                  cy="50%"
                                  innerRadius={60}
                                  outerRadius={80}
                                  paddingAngle={5}
                                  dataKey="value"
                                >
                                  <Cell key={`cell-0`} strokeWidth={0} />
                                  <Cell key={`cell-1`} strokeWidth={0} />
                                </Pie>
                                <Tooltip />
                              </PieChart>
                            </ResponsiveContainer>
                          </div>
                          <div className="mt-2 space-y-2 w-full max-w-[200px]">
                            <div className="flex items-center justify-between text-[10px]">
                              <span className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-emerald-500"></div> Pemilik</span>
                              <span className="font-bold">60%</span>
                            </div>
                            <div className="flex items-center justify-between text-[10px]">
                              <span className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-slate-300"></div> Pengelola</span>
                              <span className="font-bold">40%</span>
                            </div>
                          </div>
                          <p className="text-[10px] text-text-muted mt-6 italic">Bagi hasil dilakukan dari Laba Bersih setelah modal pokok kembali.</p>
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {performaTab === 'retur' && (
                    <motion.div 
                      key="retur"
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      className="bg-panel-bg border border-border-main rounded-2xl overflow-hidden shadow-sm"
                    >
                      <div className="p-4 bg-slate-50 border-b border-border-main flex items-center justify-between">
                        <h3 className="font-black text-[10px] uppercase tracking-widest text-text-main">Manajemen Barang Retur (Prinsip Adil)</h3>
                        <div className="flex items-center gap-2 text-[10px] font-bold text-rose-500 bg-rose-50 px-3 py-1 rounded-full border border-rose-100">
                          <AlertCircle className="w-3.5 h-3.5" /> Transparansi Pengembalian
                        </div>
                      </div>
                      <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                          <thead>
                            <tr className="bg-slate-50 border-b border-border-main">
                              <th className="px-6 py-4 text-[10px] font-black uppercase text-text-muted">Nama Barang</th>
                              <th className="px-6 py-4 text-[10px] font-black uppercase text-text-muted">Alasan / Catatan</th>
                              <th className="px-6 py-4 text-[10px] font-black uppercase text-text-muted">Jumlah</th>
                              <th className="px-6 py-3 text-[10px] font-black uppercase text-text-muted">Nilai (Estimasi)</th>
                              <th className="px-6 py-4 text-[10px] font-black uppercase text-text-muted text-right">Status Tabayyun</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-border-main">
                            {/* Mocking some retur data as we don't have a table for it yet */}
                            {[
                              { id: 1, name: 'Tahu Kering (Topping)', note: 'Kemasan rusak saat pengiriman', qty: 5, value: 5000, status: 'Selesai' },
                              { id: 2, name: 'Sosis Sapi', note: 'M mendekati kadaluarsa', qty: 2, value: 8000, status: 'Proses' },
                              { id: 3, name: 'Cuanki Lidah', note: 'Barang tidak sesuai spesifikasi', qty: 10, value: 12000, status: 'Dicek Pemilik' },
                            ].map((retur) => (
                              <tr key={retur.id} className="hover:bg-slate-50/50 transition-colors">
                                <td className="px-6 py-4">
                                  <p className="text-xs font-bold text-text-main">{retur.name}</p>
                                </td>
                                <td className="px-6 py-4 text-[11px] text-text-muted">{retur.note}</td>
                                <td className="px-6 py-4 text-xs font-bold text-text-main">{retur.qty} unit</td>
                                <td className="px-6 py-4 text-xs font-black text-accent">Rp {retur.value.toLocaleString()}</td>
                                <td className="px-6 py-4 text-right">
                                  <span className={cn(
                                    "px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest",
                                    retur.status === 'Selesai' ? "bg-emerald-100 text-emerald-700" : 
                                    retur.status === 'Proses' ? "bg-blue-100 text-blue-700" : "bg-amber-100 text-amber-700"
                                  )}>
                                    {retur.status}
                                  </span>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                      <div className="p-4 bg-slate-50 border-t border-border-main text-center">
                        <p className="text-[10px] text-text-muted italic">"Dan janganlah sebahagian kamu memakan harta sebahagian yang lain di antara kamu dengan jalan yang batil..." (QS. Al-Baqarah: 188)</p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          ) : activeTab === 'ai-config' ? (
            <div className="flex-1 overflow-y-auto bg-bg p-8">
              <div className="max-w-3xl mx-auto space-y-8">
                <div className="text-center">
                  <div className="inline-block p-3 bg-emerald-100 text-emerald-600 rounded-2xl mb-4">
                    <Scale className="w-10 h-10" />
                  </div>
                  <h2 className="text-2xl font-black text-text-main tracking-tight">Pengaturan Mudharabah</h2>
                  <p className="text-sm text-text-muted mt-2">Sistem bagi hasil otomatis berbasis akad Mudharabah antara pemilik modal dan pengelola.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-panel-bg p-6 rounded-2xl border-2 border-emerald-50 shadow-sm relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:scale-110 transition-transform">
                      <ShieldCheck className="w-20 h-20" />
                    </div>
                    <h3 className="text-sm font-bold text-text-main flex items-center gap-2 mb-4">
                      <TrendingUp className="w-4 h-4 text-emerald-500" /> Nisbah Keuntungan
                    </h3>
                    <div className="space-y-4">
                      <div className="flex justify-between items-end border-b-2 border-dashed border-slate-100 pb-2">
                        <div className="text-[10px] font-black uppercase text-text-muted">Pengelola</div>
                        <div className="text-xl font-black text-emerald-600">40%</div>
                      </div>
                      <div className="flex justify-between items-end border-b-2 border-dashed border-slate-100 pb-2">
                        <div className="text-[10px] font-black uppercase text-text-muted">Pemilik (Sohibul Mal)</div>
                        <div className="text-xl font-black text-text-main">60%</div>
                      </div>
                    </div>
                    <button className="w-full mt-6 py-2 bg-slate-50 border border-border-main text-[11px] font-bold rounded-lg hover:bg-emerald-50 hover:text-emerald-700 transition-all flex items-center justify-center gap-2">
                      <Edit2 className="w-3 h-3" /> Sesuaikan Nisbah
                    </button>
                  </div>

                  <div className="bg-panel-bg p-6 rounded-2xl border-2 border-emerald-50 shadow-sm">
                    <h3 className="text-sm font-bold text-text-main flex items-center gap-2 mb-4">
                      <BrainCircuit className="w-4 h-4 text-emerald-500" /> Auditor Status
                    </h3>
                    <div className="p-4 bg-emerald-50/50 rounded-xl border border-emerald-100">
                      <div className="flex items-center gap-2 text-[10px] font-black text-emerald-700 uppercase mb-2">
                        <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
                        Monitoring Aktif
                      </div>
                      <p className="text-[11px] text-emerald-800 leading-relaxed">
                        Sistem sedang mengawasi setiap transaksi 'Mudharabah' untuk memastikan perhitungan bagi hasil sesuai dengan akad yang disepakati.
                      </p>
                    </div>
                    <div className="mt-4 space-y-2">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-text-muted italic">Kepatuhan Akad</span>
                        <span className="font-bold text-emerald-600">99.8%</span>
                      </div>
                      <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div className="w-[99.8%] h-full bg-emerald-500 rounded-full"></div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-slate-900 text-slate-100 p-6 rounded-2xl shadow-xl relative overflow-hidden">
                  <div className="relative z-10">
                    <h3 className="text-sm font-bold mb-2 flex items-center gap-2 text-emerald-400">
                      <Info className="w-4 h-4" /> Apa itu Akad Mudharabah?
                    </h3>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      Modul ini secara otomatis menghitung porsi keuntungan untuk produk titipan atau kerjasama dengan sistem bagi hasil. Sistem akan memisahkan modal pokok dan margin keuntungan secara real-time pada setiap transaksi seblak yang menggunakan tipe kontrak 'Mudharabah'.
                    </p>
                  </div>
                  <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 blur-3xl rounded-full translate-x-10 -translate-y-10"></div>
                </div>
              </div>
            </div>
          ) : activeTab === 'settings' ? (
            <div className="flex-1 overflow-y-auto bg-bg p-8">
              <div className="max-w-2xl mx-auto space-y-6">
                <div>
                  <h2 className="text-xl font-bold text-text-main flex items-center gap-2">
                    <Store className="w-6 h-6 text-accent" /> Pengaturan Toko
                  </h2>
                  <p className="text-xs text-text-muted mt-1">Kelola informasi dasar toko Anda untuk tampilan struk dan profil.</p>
                </div>

                <form onSubmit={saveStoreInfo} className="bg-panel-bg border border-border-main rounded-xl p-6 shadow-sm space-y-5">
                  <div className="space-y-2">
                    <label className="text-[11px] font-bold uppercase text-text-muted flex items-center gap-2">
                      <Store className="w-3 h-3" /> Nama Toko
                    </label>
                    <input 
                      type="text" 
                      value={storeInfo.name}
                      onChange={(e) => setStoreInfo({...storeInfo, name: e.target.value})}
                      className="w-full px-4 py-3 bg-slate-50 border border-border-main rounded-lg text-sm focus:ring-2 focus:ring-accent outline-none transition-all font-medium"
                      placeholder="Contoh: Toko Berkah UMKM"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-[11px] font-bold uppercase text-text-muted flex items-center gap-2">
                      <MapPin className="w-3 h-3" /> Lokasi / Alamat
                    </label>
                    <textarea 
                      value={storeInfo.location}
                      onChange={(e) => setStoreInfo({...storeInfo, location: e.target.value})}
                      className="w-full px-4 py-3 bg-slate-50 border border-border-main rounded-lg text-sm focus:ring-2 focus:ring-accent outline-none transition-all min-h-[80px]"
                      placeholder="Masukkan alamat lengkap toko"
                      required
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-[11px] font-bold uppercase text-text-muted flex items-center gap-2">
                        <Phone className="w-3 h-3" /> Kontak / WhatsApp
                      </label>
                      <input 
                        type="text" 
                        value={storeInfo.contact}
                        onChange={(e) => setStoreInfo({...storeInfo, contact: e.target.value})}
                        className="w-full px-4 py-3 bg-slate-50 border border-border-main rounded-lg text-sm focus:ring-2 focus:ring-accent outline-none transition-all"
                        placeholder="+62 ..."
                        required
                      />
                    </div>
                  <div className="space-y-2">
                    <label className="text-[11px] font-bold uppercase text-text-muted flex items-center gap-2">
                      <Info className="w-3 h-3" /> Deskripsi Singkat
                    </label>
                    <input 
                      type="text" 
                      value={storeInfo.description}
                      onChange={(e) => setStoreInfo({...storeInfo, description: e.target.value})}
                      className="w-full px-4 py-3 bg-slate-50 border border-border-main rounded-lg text-sm focus:ring-2 focus:ring-accent outline-none transition-all"
                      placeholder="Tagline toko"
                    />
                  </div>
                </div>

                <div className="pt-4 border-t border-border-main space-y-4">
                    <h3 className="text-xs font-black uppercase text-text-main tracking-widest flex items-center gap-2">
                      <Wallet className="w-4 h-4 text-accent" /> Rekening & E-Wallet Pembayaran
                    </h3>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Bank Details */}
                      <div className="p-4 bg-slate-50 border border-border-main rounded-xl space-y-3">
                        <div className="flex items-center gap-2 text-[10px] font-bold text-text-muted uppercase mb-1">
                          <Banknote className="w-3 h-3" /> Detail Bank
                        </div>
                        <div className="space-y-2">
                          <input 
                            type="text" 
                            value={storeInfo.bank_name || ''}
                            onChange={(e) => setStoreInfo({...storeInfo, bank_name: e.target.value})}
                            className="w-full px-3 py-2 bg-white border border-border-main rounded text-xs outline-none focus:ring-1 focus:ring-accent"
                            placeholder="Nama Bank (misal: BSI)"
                          />
                          <input 
                            type="text" 
                            value={storeInfo.bank_account_number || ''}
                            onChange={(e) => setStoreInfo({...storeInfo, bank_account_number: e.target.value})}
                            className="w-full px-3 py-2 bg-white border border-border-main rounded text-xs font-mono outline-none focus:ring-1 focus:ring-accent"
                            placeholder="Nomor Rekening"
                          />
                          <input 
                            type="text" 
                            value={storeInfo.bank_account_name || ''}
                            onChange={(e) => setStoreInfo({...storeInfo, bank_account_name: e.target.value})}
                            className="w-full px-3 py-2 bg-white border border-border-main rounded text-xs outline-none focus:ring-1 focus:ring-accent"
                            placeholder="Nama Pemilik Rekening"
                          />
                        </div>
                      </div>

                      {/* E-Wallet Details */}
                      <div className="p-4 bg-slate-50 border border-border-main rounded-xl space-y-3">
                        <div className="flex items-center gap-2 text-[10px] font-bold text-text-muted uppercase mb-1">
                          <CreditCard className="w-3 h-3" /> E-Wallet / QRIS
                        </div>
                        <div className="space-y-3">
                          <input 
                            type="text" 
                            value={storeInfo.wallet_name || ''}
                            onChange={(e) => setStoreInfo({...storeInfo, wallet_name: e.target.value})}
                            className="w-full px-3 py-2 bg-white border border-border-main rounded text-xs outline-none focus:ring-1 focus:ring-accent"
                            placeholder="Nama E-Wallet (misal: DANA)"
                          />
                          <input 
                            type="text" 
                            value={storeInfo.wallet_number || ''}
                            onChange={(e) => setStoreInfo({...storeInfo, wallet_number: e.target.value})}
                            className="w-full px-3 py-2 bg-white border border-border-main rounded text-xs font-mono outline-none focus:ring-1 focus:ring-accent"
                            placeholder="Nomor E-Wallet"
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {success && (activeTab === 'settings') && (
                    <motion.div 
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="p-3 bg-emerald-50 text-emerald-700 text-xs font-bold rounded-lg flex items-center gap-2 border border-emerald-100"
                    >
                      <CheckCircle2 className="w-4 h-4" /> {success}
                    </motion.div>
                  )}

                  <div className="pt-4 border-t border-border-main flex justify-end">
                    <button 
                      type="submit"
                      className="px-6 py-2.5 bg-accent text-white font-bold rounded-lg shadow-lg shadow-accent/20 flex items-center gap-2 hover:scale-[1.02] active:scale-[0.98] transition-all"
                    >
                      <Save className="w-4 h-4" /> Simpan Perubahan
                    </button>
                  </div>
                </form>
              </div>
            </div>
          ) : (
            <div className="flex-1 flex items-center justify-center bg-bg opacity-30 select-none">
              <div className="text-center">
                <RefreshCcw className="w-16 h-16 mx-auto mb-4 animate-spin-slow" />
                <p className="font-bold uppercase tracking-widest text-sm">Modul sedang dalam pengembangan</p>
                <p className="text-xs mt-2">Segera hadir pada pembaruan berikutnya</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Receipt Modal */}
      <AnimatePresence>
        {showReceipt && lastTransaction && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowReceipt(false)}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-sm bg-white rounded-2xl shadow-2xl overflow-hidden flex flex-col"
            >
              {/* Receipt Header */}
              <div className="p-6 text-center border-b border-dashed border-slate-200">
                <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-3">
                  <UtensilsCrossed className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-black text-slate-900 uppercase tracking-tight">{storeInfo.name}</h3>
                <p className="text-[10px] text-slate-500 mt-1 uppercase tracking-widest">{storeInfo.location}</p>
                <p className="text-[10px] text-slate-400 font-mono mt-0.5">ID: {lastTransaction.id} • {new Date(lastTransaction.date).toLocaleString()}</p>
              </div>

              {/* Receipt Items */}
              <div className="p-6 space-y-3 flex-1 overflow-y-auto max-h-[250px]">
                {lastTransaction.items.map((item, idx) => (
                  <div key={idx} className="flex justify-between text-xs">
                    <div className="flex-1">
                      <p className="font-bold text-slate-800">{item.product.name}</p>
                      <p className="text-slate-500 text-[10px]">{item.quantity}x Rp {item.product.price.toLocaleString()}</p>
                    </div>
                    <p className="font-bold text-slate-900 ml-4">Rp {(item.product.price * item.quantity).toLocaleString()}</p>
                  </div>
                ))}
              </div>

              {/* Payment Details (Dynamic based on method) */}
              <div className="px-6 py-4 bg-slate-50 border-t border-b border-dashed border-slate-200">
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
                  <p className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Detail Pembayaran</p>
                </div>

                {lastTransaction.paymentMethod === 'qris' && (
                  <div className="flex flex-col items-center text-center">
                    <div className="bg-white p-2 rounded-lg shadow-sm border border-slate-200 mb-2">
                      <img src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=UMKMOO-${storeInfo.wallet_number}-${lastTransaction.finalTotal}`} alt="QRIS" className="w-32 h-32" referrerPolicy="no-referrer" />
                    </div>
                    <p className="text-[10px] font-bold text-slate-700 uppercase">{storeInfo.wallet_name || 'SCAN UNTUK BAYAR'}</p>
                    <p className="text-[10px] font-mono text-emerald-600 mt-1">{storeInfo.wallet_number}</p>
                    <p className="text-[8px] text-slate-400 mt-1 max-w-[200px]">Bebas Riba, Maysir, dan Gharar sesuai Fatwa DSN MUI.</p>
                  </div>
                )}

                {lastTransaction.paymentMethod === 'transfer' && (
                  <div className="space-y-2">
                    <div className="p-3 bg-white rounded-xl border border-slate-200">
                      <p className="text-[9px] font-bold text-slate-400 uppercase">Rekening Bank Syariah</p>
                      <p className="text-sm font-black text-slate-900">{storeInfo.bank_name || 'Bank Syariah'}</p>
                      <p className="text-sm font-mono text-emerald-600 select-all tracking-wider">{storeInfo.bank_account_number || '-'}</p>
                      <p className="text-[10px] font-bold text-slate-600">an. {storeInfo.bank_account_name || storeInfo.name}</p>
                    </div>
                    <p className="text-[8px] text-slate-400">Gunakan prinsip amanah dalam pengiriman dana transfer.</p>
                  </div>
                )}

                {lastTransaction.paymentMethod === 'cash' && (
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-[11px]">
                      <span className="text-slate-500 font-medium">Tunai Diterima:</span>
                      <span className="font-black text-slate-900">Rp {(lastTransaction.cashReceived || 0).toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between text-[11px] border-t border-slate-200 pt-1.5">
                      <span className="text-slate-500 font-medium">Uang Kembali:</span>
                      <span className="font-black text-emerald-600">Rp {((lastTransaction.cashReceived || 0) - lastTransaction.finalTotal).toLocaleString()}</span>
                    </div>
                    <p className="text-[8px] text-slate-400 mt-1 italic">"Serahkan kembali yang hak & adil." (Prinsip Kejujuran Basmalah)</p>
                  </div>
                )}
              </div>

              {/* Receipt Totals */}
              <div className="p-6 bg-slate-50 border-t border-dashed border-slate-200">
                <div className="space-y-1.5 mb-4">
                  <div className="flex justify-between text-[11px] text-slate-600">
                    <span>Subtotal</span>
                    <span>Rp {lastTransaction.total.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-[11px] text-slate-600">
                    <span>PPN (11%)</span>
                    <span>Rp {lastTransaction.tax.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-base font-black text-slate-900 pt-2 border-t border-slate-200">
                    <span>TOTAL</span>
                    <span>Rp {lastTransaction.finalTotal.toLocaleString()}</span>
                  </div>
                </div>
                
                <div className="flex gap-2">
                  <button 
                    onClick={() => window.print()}
                    className="flex-1 py-2.5 bg-slate-900 text-white text-xs font-bold rounded-xl flex items-center justify-center gap-2 hover:bg-slate-800 transition-all"
                  >
                    <RefreshCcw className="w-3.5 h-3.5" /> Cetak Struk
                  </button>
                  <button 
                    onClick={() => setShowReceipt(false)}
                    className="flex-1 py-2.5 bg-emerald-100 text-emerald-700 text-xs font-bold rounded-xl hover:bg-emerald-200 transition-all border border-emerald-200"
                  >
                    Selesai
                  </button>
                </div>
              </div>
              
              <div className="py-3 bg-emerald-600 text-center">
                <p className="text-[9px] font-black text-white uppercase tracking-widest flex items-center justify-center gap-1">
                  <CheckCircle2 className="w-3 h-3" /> Terima Kasih Atas Kunjungan Anda
                </p>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

interface ProductCardProps {
  key?: React.Key;
  product: Product;
  onAdd: () => void | Promise<void>;
  isChecking: boolean;
  isValidating: boolean;
}

function ProductCard({ 
  product, 
  onAdd, 
  isChecking, 
  isValidating 
}: ProductCardProps) {
  const isOutOfStock = product.stock <= 0;

  return (
    <div 
      onClick={!isOutOfStock && !isChecking && !isValidating ? onAdd : undefined}
      className={cn(
        "bg-white border rounded-lg p-3 flex flex-col gap-2 transition-all cursor-pointer relative",
        isOutOfStock 
          ? "opacity-60 cursor-not-allowed bg-slate-50 border-border-main" 
          : "border-border-main hover:border-accent shadow-sm hover:shadow-md"
      )}
    >
      <div className="flex items-center justify-between">
        <span className={cn(
          "text-[10px] px-1.5 py-0.5 rounded font-bold uppercase tracking-tighter",
          isOutOfStock ? "bg-rose-100 text-rose-700" : "bg-emerald-100 text-emerald-700"
        )}>
          {isOutOfStock ? "Kosong" : (product.category === 'Level' || product.category === 'Rasa' || product.stock > 1000) ? "Selalu Tersedia" : `Tersedia (${product.stock})`}
        </span>
        {isValidating && <BrainCircuit className="w-3 h-3 text-accent animate-pulse" />}
      </div>

      <div>
        <h3 className="text-xs font-bold text-text-main line-clamp-1">{product.name}</h3>
        <p className="text-[10px] text-text-muted mt-0.5">
          {product.category} • {product.contract_type?.toUpperCase() || 'STANDARD'}
        </p>
      </div>

      <div className="mt-auto pt-2 flex items-center justify-between border-t border-slate-50">
        <span className="text-xs font-black text-accent">
          Rp {product.price.toLocaleString()}
        </span>
        {isChecking && <Loader2 className="w-3 h-3 animate-spin text-accent" />}
      </div>
      
      {isChecking && (
        <div className="absolute inset-0 bg-white/40 flex items-center justify-center rounded-lg">
          <Loader2 className="w-4 h-4 animate-spin text-accent" />
        </div>
      )}
    </div>
  );
}
