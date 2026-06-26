import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  ChevronLeft, 
  Sun, 
  Moon, 
  Trash2, 
  Lock, 
  ArrowRight, 
  Eye
} from 'lucide-react'

interface PilihedOptionSummary {
  groupName: string;
  itemName: string;
  priceModifier: number;
}

interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  originalPrice?: number;
  image: string;
}

interface CartItem {
  uniqueKey: string;
  product: Product;
  quantity: number;
  selectedOptions: PilihedOptionSummary[];
}

interface OrderData {
  orderId: string;
  items: CartItem[];
  shipping: {
    addressName: string;
    receiverName: string;
    receiverPhone: string;
    detailedAddress: string;
    coordinates: string;
    courier: string;
  };
  payment: {
    method: string;
    isPaid: boolean;
  };
  pricing: {
    subtotal: number;
    shippingFee: number;
    serviceFee: number;
    discount: number;
    total: number;
  };
  status: 'order_received' | 'driver_assigned' | 'delivering' | 'delivered';
  createdAt: string;
}

export default function TransactionHistory() {
  const navigate = useNavigate()

  // Theme support
  const [isDarkMode, setIsDarkMode] = useState(() => {
    return localStorage.getItem('velvet_theme') !== 'light'
  })

  // Global login state
  const [isLoggedIn, setIsLoggedIn] = useState(() => {
    return localStorage.getItem('velvet_logged_in') === 'true'
  })

  const [usernameInput, setUsernameInput] = useState('')
  const [passwordInput, setPasswordInput] = useState('')

  // Orders state loaded from localStorage
  const [orders, setOrders] = useState<OrderData[]>(() => {
    const saved = localStorage.getItem('velvet_orders')
    return saved ? JSON.parse(saved) : []
  })

  // Sync theme
  useEffect(() => {
    localStorage.setItem('velvet_theme', isDarkMode ? 'dark' : 'light')
  }, [isDarkMode])

  // Sync login status
  useEffect(() => {
    localStorage.setItem('velvet_logged_in', isLoggedIn ? 'true' : 'false')
  }, [isLoggedIn])

  // Handle Login form
  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault()
    if (usernameInput.trim()) {
      setIsLoggedIn(true)
      // Load orders in case they were generated while logged out, or just refresh
      const saved = localStorage.getItem('velvet_orders')
      setOrders(saved ? JSON.parse(saved) : [])
    }
  }

  const handleDemoLogin = () => {
    setIsLoggedIn(true)
    const saved = localStorage.getItem('velvet_orders')
    setOrders(saved ? JSON.parse(saved) : [])
  }

  const handleLogout = () => {
    setIsLoggedIn(false)
  }

  // Clear single transaction from history
  const handleDeleteOrder = (orderId: string) => {
    if (window.confirm('Hapus transaksi ini dari riwayat?')) {
      const updated = orders.filter(o => o.orderId !== orderId)
      setOrders(updated)
      localStorage.setItem('velvet_orders', JSON.stringify(updated))
    }
  }

  return (
    <div className={`min-h-screen font-sans antialiased transition-colors duration-500 pb-20 select-none ${
      isDarkMode ? 'bg-[#0a0410] text-[#f1e9f6]' : 'bg-slate-50 text-slate-900'
    }`}>
      {/* Background radial glow */}
      <div className="absolute top-0 left-0 right-0 h-[500px] bg-gradient-to-b from-brand-primary/10 via-[#31184D]/5 to-transparent pointer-events-none -z-10" />

      {/* TOP HEADER */}
      <nav className={`sticky top-0 z-40 backdrop-blur-md transition-colors border-b ${
        isDarkMode ? 'bg-[#0a0410]/80 border-white/5' : 'bg-white/80 border-slate-200'
      }`}>
        <div className="max-w-7xl mx-auto px-4 md:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link 
              to="/" 
              className="flex items-center gap-1 text-xs font-bold text-slate-400 hover:text-brand-primary transition-all cursor-pointer bg-slate-500/10 px-3 py-1.5 rounded-lg border border-white/5 active:scale-95"
            >
              <ChevronLeft className="w-4 h-4" /> Beranda
            </Link>
          </div>

          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-brand-primary to-brand-primary-light flex items-center justify-center">
              <span className="text-white font-extrabold text-sm">V</span>
            </div>
            <span className="font-black tracking-tight text-sm">RIWAYAT TRANSAKSI</span>
          </div>

          <div className="flex items-center gap-2">
            <button 
              onClick={() => setIsDarkMode(!isDarkMode)} 
              className={`p-2.5 rounded-xl border transition-all active:scale-95 cursor-pointer ${
                isDarkMode 
                  ? 'border-white/5 bg-[#31184D]/15 text-brand-primary-light hover:border-brand-primary/30' 
                  : 'border-slate-350 bg-white text-slate-600 hover:border-brand-primary/30'
              }`}
            >
              {isDarkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </nav>

      {/* RENDER LOGIN IF NOT LOGGED IN */}
      <AnimatePresence mode="wait">
        {!isLoggedIn ? (
          <motion.div 
            key="login-prompt"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="max-w-md mx-auto px-4 mt-20 text-left"
          >
            <div className={`p-8 rounded-3xl border shadow-2xl relative overflow-hidden ${
              isDarkMode 
                ? 'bg-[#180e25]/95 backdrop-blur-xl border-white/10 text-slate-100 shadow-[#0a0410]/50' 
                : 'bg-white/95 backdrop-blur-xl border-[#31184D]/15 text-slate-800 shadow-[#31184D]/10'
            }`}>
              <div className="absolute -top-10 -right-10 w-28 h-28 rounded-full bg-brand-primary/20 blur-2xl" />

              <div className="flex flex-col items-center text-center gap-4 mb-6">
                <div className="w-12 h-12 rounded-2xl bg-brand-primary/10 border border-brand-primary/25 flex items-center justify-center text-brand-primary-light">
                  <Lock className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-xl font-bold">Akses Riwayat Transaksi</h3>
                  <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">Anda wajib masuk ke akun Velvet Anda terlebih dahulu untuk melihat catatan transaksi Anda.</p>
                </div>
              </div>

              <form onSubmit={handleLogin} className="flex flex-col gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-450">Nama Pengguna / Email</label>
                  <input 
                    type="text" 
                    required 
                    value={usernameInput}
                    onChange={(e) => setUsernameInput(e.target.value)}
                    placeholder="johndoe@gmail.com" 
                    className={`px-3.5 py-2.5 text-xs font-semibold border outline-none rounded-xl ${
                      isDarkMode 
                        ? 'bg-slate-900 border-white/10 text-white focus:border-brand-primary' 
                        : 'bg-slate-50 border-slate-300 text-slate-800 focus:border-brand-primary'
                    }`}
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-450">Kata Sandi</label>
                  <input 
                    type="password" 
                    required 
                    value={passwordInput}
                    onChange={(e) => setPasswordInput(e.target.value)}
                    placeholder="••••••••" 
                    className={`px-3.5 py-2.5 text-xs font-semibold border outline-none rounded-xl ${
                      isDarkMode 
                        ? 'bg-slate-900 border-white/10 text-white focus:border-brand-primary' 
                        : 'bg-slate-50 border-slate-300 text-slate-800 focus:border-brand-primary'
                    }`}
                  />
                </div>

                <button 
                  type="submit" 
                  className="mt-2 py-3 rounded-xl bg-gradient-to-r from-brand-primary to-brand-primary-light text-white font-bold text-xs uppercase tracking-wider shadow-lg shadow-brand-primary/25 cursor-pointer text-center"
                >
                  Masuk Aman
                </button>
              </form>

              <button 
                onClick={handleDemoLogin}
                className="w-full mt-3 py-2.5 rounded-xl border border-white/5 bg-[#31184D]/10 hover:bg-[#31184D]/25 text-brand-primary text-xs font-black transition-all cursor-pointer text-center"
              >
                Masuk Cepat Demo (Lewati input)
              </button>
            </div>
          </motion.div>
        ) : (
          /* RENDER TRANSACTION HISTORY IF LOGGED IN */
          <motion.div 
            key="history-panel"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="max-w-4xl mx-auto px-4 md:px-8 mt-8 text-left"
          >
            {/* User Profile Summary Bar */}
            <div className={`p-5 rounded-3xl border flex flex-col sm:flex-row items-center gap-4 justify-between mb-8 ${
              isDarkMode ? 'bg-[#180e25]/90 border-white/5 shadow-xl' : 'bg-white border-slate-200 shadow-sm'
            }`}>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-brand-secondary to-brand-secondary-light border border-brand-primary/20 flex items-center justify-center font-black text-white text-lg">
                  JD
                </div>
                <div>
                  <h4 className="font-extrabold text-sm text-slate-200 dark:text-white">John Doe</h4>
                  <p className="text-xs text-slate-400 mt-0.5">johndoe@gmail.com • Velvet Member Premium</p>
                </div>
              </div>
              <button 
                onClick={handleLogout}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-brand-rose/15 text-brand-rose border border-brand-rose/10 hover:bg-brand-rose/25 cursor-pointer active:scale-95 transition-all"
              >
                Keluar Akun
              </button>
            </div>

            {/* Title Section */}
            <h2 className="text-xl font-black mb-6 flex items-center gap-2">
              <span className="w-2.5 h-5 rounded bg-brand-primary block" /> Riwayat Transaksi Anda
            </h2>

            {/* List of transactions */}
            <div className="flex flex-col gap-6">
              {orders.length === 0 ? (
                <div className={`py-16 text-center rounded-3xl border p-8 flex flex-col items-center gap-4 ${
                  isDarkMode ? 'bg-[#180e25]/60 border-white/5' : 'bg-white border-slate-200'
                }`}>
                  <span className="text-5xl">🛍️</span>
                  <h3 className="text-base font-bold">Belum Ada Transaksi</h3>
                  <p className="text-xs text-slate-400 max-w-sm leading-relaxed">
                    Anda belum melakukan pemesanan apa pun di Velvet. Mulai jelajahi produk premium dan kuliner terpopuler kami.
                  </p>
                  <Link 
                    to="/"
                    className="mt-2 px-6 py-2.5 rounded-xl bg-brand-primary hover:bg-brand-primary-light text-white font-bold text-xs shadow-md shadow-brand-primary/20 active:scale-95 transition-all"
                  >
                    Belanja Sekarang <ArrowRight className="inline-block w-3.5 h-3.5 ml-1" />
                  </Link>
                </div>
              ) : (
                orders.map((ord) => (
                  <motion.div 
                    key={ord.orderId}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`p-6 rounded-3xl border flex flex-col gap-4 ${
                      isDarkMode ? 'bg-[#180e25]/90 border-white/5 shadow-xl hover:border-white/10' : 'bg-white border-slate-200 shadow-md hover:border-brand-primary/20'
                    }`}
                  >
                    {/* Order metadata header */}
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-500/10 pb-3 text-xs">
                      <div className="flex items-center gap-2">
                        <span className="font-extrabold text-slate-300 dark:text-white font-mono">{ord.orderId}</span>
                        <span className="text-slate-500">•</span>
                        <span className="text-slate-400 font-semibold">{new Date(ord.createdAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        <span className={`text-[10px] font-black px-2.5 py-1 rounded-md border uppercase tracking-wider ${
                          ord.status === 'delivered'
                            ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400'
                            : 'bg-brand-primary/15 border-brand-primary/30 text-brand-primary-light'
                        }`}>
                          {ord.status === 'order_received' && 'Diproses'}
                          {ord.status === 'driver_assigned' && 'Kurir Ditunjuk'}
                          {ord.status === 'delivering' && 'Sedang Dikirim'}
                          {ord.status === 'delivered' && 'Selesai'}
                        </span>
                      </div>
                    </div>

                    {/* Order items summary list */}
                    <div className="flex flex-col gap-3">
                      {ord.items.map((item, itemIdx) => {
                        const optionSurcharges = item.selectedOptions 
                          ? item.selectedOptions.reduce((sum, opt) => sum + opt.priceModifier, 0)
                          : 0
                        const itemSinglePrice = item.product.price + optionSurcharges

                        return (
                          <div key={itemIdx} className="flex gap-4 items-center">
                            <img 
                              src={item.product.image} 
                              alt={item.product.name} 
                              className="w-12 h-12 rounded-xl object-cover border border-slate-500/15 bg-slate-950"
                            />
                            <div className="flex-1 min-w-0">
                              <h4 className="text-xs font-black truncate text-slate-200 dark:text-white leading-normal">{item.product.name}</h4>
                              
                              {item.selectedOptions && item.selectedOptions.length > 0 && (
                                <p className="text-[9px] text-slate-500 truncate mt-0.5">
                                  {item.selectedOptions.map(o => o.itemName).join(', ')}
                                </p>
                              )}

                              <p className="text-[10px] text-slate-400 mt-1 font-semibold">
                                {item.quantity} x Rp {itemSinglePrice.toLocaleString('id-ID')}
                              </p>
                            </div>
                          </div>
                        )
                      })}
                    </div>

                    {/* Order pricing summary footer & actions */}
                    <div className="border-t border-slate-500/10 pt-4 flex flex-col sm:flex-row gap-4 items-center justify-between text-xs">
                      <div>
                        <span className="text-slate-450 font-bold">Total Transaksi: </span>
                        <strong className="text-sm font-black text-brand-primary-light ml-1">Rp {ord.pricing.total.toLocaleString('id-ID')}</strong>
                        <span className="text-[9px] bg-slate-500/20 text-slate-400 px-1.5 py-0.5 rounded ml-2 font-mono">{ord.payment.method}</span>
                      </div>

                      <div className="flex items-center gap-2 w-full sm:w-auto">
                        <button 
                          onClick={() => handleDeleteOrder(ord.orderId)}
                          className="p-2.5 rounded-xl border border-brand-rose/25 text-brand-rose hover:bg-brand-rose/10 active:scale-95 transition-all cursor-pointer"
                          title="Hapus Transaksi"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>

                        <button 
                          onClick={() => navigate(`/track/${ord.orderId}`)}
                          className="flex-1 sm:flex-none px-4 py-2 rounded-xl bg-gradient-to-r from-brand-primary to-brand-primary-light hover:from-brand-primary-dark hover:to-brand-primary text-white font-black text-xs uppercase tracking-wider shadow-md shadow-brand-primary/10 flex items-center justify-center gap-1 cursor-pointer active:scale-95 transition-all"
                        >
                          <Eye className="w-3.5 h-3.5" /> Lacak & Invoice
                        </button>
                      </div>
                    </div>

                  </motion.div>
                ))
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  )
}
