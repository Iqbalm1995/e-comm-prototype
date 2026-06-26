import { useState, useEffect, useMemo, useRef, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Link, useNavigate } from 'react-router-dom'
import QuickAddModal, { type PilihedOptionSummary } from '../components/QuickAddModal'
import { 
  Search, 
  ShoppingCart, 
  User, 
  Sun, 
  Moon, 
  Star, 
  Percent, 
  TrendingUp, 
  Plus, 
  Minus, 
  Trash2,  
  X,
  ArrowRightLeft,
  Truck,
  ShieldCheck,
  RotateCcw
} from 'lucide-react'
import type { Product } from '../data/mockData'
import { 
  CATEGORIES, 
  PROMO_PRODUCTS, 
  POPULAR_PRODUCTS, 
  RECOMMENDED_PRODUCTS, 
  LIVE_STREAMS, 
  ALL_PRODUCTS,
  FOOD_PRODUCTS,
  getStoreForProduct
} from '../data/mockData'

interface CartItem {
  uniqueKey: string
  product: Product
  quantity: number
  selectedOptions?: PilihedOptionSummary[]
}

export default function Home() {
  const navigate = useNavigate()
  const [isDarkMode, setIsDarkMode] = useState(true)
  const [selectedCategory, setPilihedCategory] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [isSearchFocused, setIsSearchFocused] = useState(false)
  const [visibleRecItems, setVisibleRecItems] = useState(6)
  const [quickAddProduct, setQuickAddProduct] = useState<Product | null>(null)
  
  // Cart state
  const [cart, setCart] = useState<CartItem[]>(() => {
    const saved = localStorage.getItem('velvet_cart')
    if (saved) {
      try {
        return JSON.parse(saved)
      } catch (e) {
        console.error(e)
      }
    }
    return []
  })
  const [isCartOpen, setIsCartOpen] = useState(false)
  
  // Account/Auth state
  const [isLoggedIn, setIsLoggedIn] = useState(() => {
    return localStorage.getItem('velvet_logged_in') === 'true'
  })

  useEffect(() => {
    localStorage.setItem('velvet_logged_in', isLoggedIn ? 'true' : 'false')
  }, [isLoggedIn])

  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false)
  const [isProfileOpen, setIsProfileOpen] = useState(false)
  const [usernameInput, setUsernameInput] = useState('')
  const [passwordInput, setPasswordInput] = useState('')
  
  // Liquid glass sticky navbar trigger state
  const [isScrolled, setIsScrolled] = useState(false)
  
  const searchRef = useRef<HTMLDivElement>(null)

  // Sync cart changes to localStorage
  useEffect(() => {
    localStorage.setItem('velvet_cart', JSON.stringify(cart))
  }, [cart])

  // Listen to scrolls for Sticky Navbar transformation
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 20) {
        setIsScrolled(true)
      } else {
        setIsScrolled(false)
      }
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  // Auto-close search when clicking outside
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setIsSearchFocused(false)
      }
    }
    document.addEventListener('mousedown', handleOutsideClick)
    return () => document.removeEventListener('mousedown', handleOutsideClick)
  }, [])

  // Dynamic Autocomplete Results
  const autocompleteSuggestions = useMemo(() => {
    if (!searchQuery.trim()) return []
    return ALL_PRODUCTS.filter(p => 
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
      p.category.toLowerCase().includes(searchQuery.toLowerCase())
    ).slice(0, 5)
  }, [searchQuery])

  // Filter lists based on selected Category and Query
  const filterProductList = useCallback((products: Product[]) => {
    return products.filter(p => {
      const matchCategory = selectedCategory === 'all' || p.category === selectedCategory
      const matchSearch = !searchQuery.trim() || p.name.toLowerCase().includes(searchQuery.toLowerCase())
      return matchCategory && matchSearch
    })
  }, [selectedCategory, searchQuery])

  const filteredPromoProducts = useMemo(() => filterProductList(PROMO_PRODUCTS), [filterProductList])
  const filteredPopularProducts = useMemo(() => filterProductList(POPULAR_PRODUCTS), [filterProductList])
  const filteredRecProducts = useMemo(() => filterProductList(RECOMMENDED_PRODUCTS), [filterProductList])
  const filteredFoodProducts = useMemo(() => filterProductList(FOOD_PRODUCTS), [filterProductList])

  // Cart operations

  const handleQuickAddToCart = (product: Product, qty: number, selectedOptions: PilihedOptionSummary[]) => {
    setCart(prevCart => {
      const sortedOptionsKey = [...selectedOptions]
        .sort((a, b) => a.groupName.localeCompare(b.groupName) || a.itemName.localeCompare(b.itemName))
        .map(o => `${o.groupName}:${o.itemName}`)
        .join('|')
        
      const uniqueKey = `${product.id}-${sortedOptionsKey}`
      
      const newCart = [...prevCart]
      const existingIndex = newCart.findIndex(item => item.uniqueKey === uniqueKey)
      
      if (existingIndex >= 0) {
        newCart[existingIndex].quantity += qty
      } else {
        newCart.push({
          uniqueKey,
          product,
          quantity: qty,
          selectedOptions
        })
      }
      return newCart
    })
    setIsCartOpen(true)
  }

  const updateCartQuantity = (uniqueKey: string, delta: number) => {
    setCart(prevCart => {
      return prevCart.map(item => {
        if (item.uniqueKey === uniqueKey) {
          const newQty = item.quantity + delta
          return newQty > 0 ? { ...item, quantity: newQty } : null
        }
        return item
      }).filter((item): item is CartItem => item !== null)
    })
  }

  const removeFromCart = (uniqueKey: string) => {
    setCart(prevCart => prevCart.filter(item => item.uniqueKey !== uniqueKey))
  }

  const cartTotal = useMemo(() => {
    return cart.reduce((total, item) => {
      const surcharge = item.selectedOptions ? item.selectedOptions.reduce((s, o) => s + o.priceModifier, 0) : 0
      return total + ((item.product.price + surcharge) * item.quantity)
    }, 0)
  }, [cart])

  const cartCount = useMemo(() => {
    return cart.reduce((sum, item) => sum + item.quantity, 0)
  }, [cart])

  // Auth Operations
  const handleMasuk = (e: React.FormEvent) => {
    e.preventDefault()
    if (usernameInput.trim()) {
      setIsLoggedIn(true)
      setIsAuthModalOpen(false)
      setUsernameInput('')
      setPasswordInput('')
    }
  }

  const handleKeluar = () => {
    setIsLoggedIn(false)
    setIsProfileOpen(false)
  }

  // Framer Motion animation presets
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { 
      opacity: 1, 
      transition: { staggerChildren: 0.1, delayChildren: 0.1 } 
    }
  }

  const itemVariants = {
    hidden: { y: 25, opacity: 0 },
    visible: { 
      y: 0, 
      opacity: 1, 
      transition: { type: 'spring' as const, stiffness: 80, damping: 15 } 
    }
  }

  return (
    <div className={`min-h-screen font-sans antialiased transition-colors duration-500 selection:bg-brand-primary selection:text-white ${
      isDarkMode 
        ? 'bg-[#0a0410] text-[#f1e9f6] bg-gradient-to-tr from-[#160b24] via-[#0a0410] to-[#25103a]' 
        : 'bg-[#FAF7FD] text-[#24153a] bg-gradient-to-tr from-[#FAF7FD] via-[#FAF7FD] to-[#f4ebf8]'
    }`}>
      
      {/* 1. STICKY LIQUID GLASS NAVBAR */}
      <motion.nav 
        initial={{ y: -50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6 }}
        className={`fixed top-0 left-0 w-full z-40 transition-all duration-300 ${
          isScrolled 
            ? isDarkMode 
              ? 'py-3 px-4 md:px-8 bg-[#31184D]/45 backdrop-blur-xl border-b border-white/8 shadow-2xl shadow-[#31184D]/15' 
              : 'py-3 px-4 md:px-8 bg-white/45 backdrop-blur-xl border-b border-[#31184D]/8 shadow-lg shadow-[#31184D]/5'
            : 'py-5 px-4 md:px-8 bg-transparent'
        }`}
      >
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          {/* Brand Logo */}
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => setPilihedCategory('all')}>
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-primary to-brand-primary-light flex items-center justify-center shadow-lg shadow-brand-primary/20">
              <span className="text-white font-extrabold text-xl tracking-tight">V</span>
            </div>
            <span className="font-black text-xl tracking-tight hidden sm:block bg-gradient-to-r from-brand-primary to-brand-primary-light bg-clip-text text-transparent">
              VELVET
            </span>
          </div>


          {/* Action Tools: Theme, Cart, Masuk */}
          <div className="flex items-center gap-2 sm:gap-4">
            
            {/* Theme Toggle */}
            <button 
              onClick={() => setIsDarkMode(!isDarkMode)} 
              className={`p-2.5 rounded-xl border transition-all active:scale-95 cursor-pointer ${
                isDarkMode 
                  ? 'border-white/10 hover:bg-white/5 bg-[#31184D]/25' 
                  : 'border-[#31184D]/10 hover:bg-slate-100 bg-[#31184D]/5'
              }`}
            >
              {isDarkMode ? <Sun className="w-4 h-4 text-brand-primary-light" /> : <Moon className="w-4 h-4 text-brand-secondary" />}
            </button>

            {/* Cart Button */}
            <div className="sm:relative">
              <button 
                onClick={() => setIsCartOpen(!isCartOpen)}
                className={`p-2.5 rounded-xl border transition-all active:scale-95 cursor-pointer flex items-center gap-2 ${
                  isDarkMode 
                    ? 'border-white/10 hover:bg-white/5 bg-[#31184D]/25' 
                    : 'border-[#31184D]/10 hover:bg-slate-100 bg-[#31184D]/5'
                }`}
              >
                <ShoppingCart className="w-4 h-4" />
                {cartCount > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 bg-gradient-to-r from-brand-primary to-brand-primary-light text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center shadow-lg shadow-brand-primary/20">
                    {cartCount}
                  </span>
                )}
              </button>

              {/* Cart Quick Overlay */}
              <AnimatePresence>
                {isCartOpen && (
                  <motion.div 
                    initial={{ opacity: 0, y: 15, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 15, scale: 0.95 }}
                    className={`absolute top-full mt-3 right-4 left-4 sm:right-0 sm:left-auto sm:w-96 rounded-2xl border shadow-2xl z-50 p-4 ${
                      isDarkMode 
                        ? 'bg-[#180e25]/95 backdrop-blur-xl border-white/10 text-slate-100' 
                        : 'bg-white/95 backdrop-blur-xl border-[#31184D]/15 text-slate-800'
                    }`}
                  >
                    <div className="flex justify-between items-center border-b border-slate-500/20 pb-3">
                      <h3 className="font-bold text-base flex items-center gap-2">
                        <ShoppingCart className="w-4 h-4 text-brand-primary" /> Keranjang Belanja
                      </h3>
                      <button onClick={() => setIsCartOpen(false)} className="text-slate-400 hover:text-white cursor-pointer">
                        <X className="w-4 h-4" />
                      </button>
                    </div>

                    {cart.length === 0 ? (
                      <div className="py-10 text-center flex flex-col items-center gap-2">
                        <span className="text-3xl">🛍️</span>
                        <p className="text-sm font-semibold text-slate-400">Keranjang belanja Anda kosong.</p>
                      </div>
                    ) : (
                      <>
                        <div className="max-h-60 overflow-y-auto py-2 flex flex-col gap-3">
                          {cart.map(item => {
                            const surcharge = item.selectedOptions ? item.selectedOptions.reduce((s, o) => s + o.priceModifier, 0) : 0
                            const singleItemCost = item.product.price + surcharge
                            return (
                              <div key={item.uniqueKey} className="flex gap-3 items-start justify-between border-b border-slate-500/10 pb-2">
                                <div className="w-10 h-10 rounded-lg flex-shrink-0 mt-0.5" style={{ background: item.product.colorGradient }} />
                                <div className="flex-1 min-w-0">
                                  <h4 className="text-xs font-bold truncate">{item.product.name}</h4>
                                  {item.selectedOptions && item.selectedOptions.length > 0 && (
                                    <div className="flex flex-wrap gap-1 mt-0.5">
                                      {item.selectedOptions.map((o, idx) => (
                                        <span key={idx} className="text-[9px] bg-brand-primary/10 text-brand-primary-light px-1 py-0.2 rounded-md">
                                          {o.itemName}
                                        </span>
                                      ))}
                                    </div>
                                  )}
                                  <p className="text-[10px] text-slate-400 mt-1">Rp {singleItemCost.toLocaleString('id-ID')} masing-masing</p>
                                </div>
                                <div className="flex items-center gap-2 border border-slate-500/20 rounded-md p-1">
                                  <button onClick={() => updateCartQuantity(item.uniqueKey, -1)} className="p-0.5 hover:text-brand-primary">
                                    <Minus className="w-3 h-3" />
                                  </button>
                                  <span className="text-xs font-bold w-4 text-center">{item.quantity}</span>
                                  <button onClick={() => updateCartQuantity(item.uniqueKey, 1)} className="p-0.5 hover:text-brand-primary">
                                    <Plus className="w-3 h-3" />
                                  </button>
                                </div>
                                <button onClick={() => removeFromCart(item.uniqueKey)} className="p-1 hover:text-brand-primary text-slate-400 mt-1">
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            )
                          })}
                        </div>
                        
                        <div className="border-t border-slate-500/20 pt-3 mt-2">
                          <div className="flex justify-between items-center text-sm font-bold">
                            <span>Subtotal:</span>
                            <span className="text-brand-primary font-extrabold text-base">Rp {Number(cartTotal).toLocaleString('id-ID')}</span>
                          </div>
                          <button 
                            onClick={() => {
                              setIsCartOpen(false)
                              navigate('/checkout')
                            }}
                            className="mt-4 w-full py-2.5 rounded-xl bg-gradient-to-r from-brand-primary to-brand-primary-light hover:from-brand-primary-dark hover:to-brand-primary text-white text-xs font-semibold shadow-lg shadow-brand-primary/20 hover:shadow-brand-primary/30 transition-all cursor-pointer text-center"
                          >
                            Lanjutkan Pembayaran
                          </button>
                        </div>
                      </>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Account Info/Masuk */}
            <div className="relative">
              {isLoggedIn ? (
                <div>
                  <button 
                    onClick={() => setIsProfileOpen(!isProfileOpen)}
                    className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-secondary to-brand-secondary-light border border-brand-primary/30 flex items-center justify-center font-bold text-white shadow-lg active:scale-95 cursor-pointer"
                  >
                    U
                  </button>

                  <AnimatePresence>
                    {isProfileOpen && (
                      <motion.div 
                        initial={{ opacity: 0, y: 15, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 15, scale: 0.95 }}
                        className={`absolute right-0 mt-3 w-56 rounded-2xl border shadow-2xl z-50 p-4 text-center ${
                          isDarkMode 
                            ? 'bg-[#180e25]/95 backdrop-blur-xl border-white/10 text-slate-100' 
                            : 'bg-white/95 backdrop-blur-xl border-[#31184D]/15 text-slate-800'
                        }`}
                      >
                        <div className="w-12 h-12 rounded-full bg-brand-primary/10 border-2 border-brand-primary mx-auto flex items-center justify-center font-black text-brand-primary text-lg">
                          JD
                        </div>
                        <h4 className="font-bold text-sm mt-2">John Doe</h4>
                        <p className="text-[10px] text-slate-400">johndoe@gmail.com</p>
                        
                        <div className="border-t border-slate-500/10 mt-3 pt-3 flex flex-col gap-1 text-left text-xs">
                          <Link to="/transactions" className="p-1.5 rounded-lg hover:bg-brand-primary/10 transition-colors">Riwayat Transaksi</Link>
                          <a href="#profile" className="p-1.5 rounded-lg hover:bg-brand-primary/10 transition-colors">Pengaturan Akun</a>
                          <button 
                            onClick={handleKeluar}
                            className="mt-2 text-left p-1.5 rounded-lg hover:bg-brand-rose/10 text-brand-rose transition-colors cursor-pointer"
                          >
                            Keluar Akun
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ) : (
                <button 
                  onClick={() => setIsAuthModalOpen(true)}
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-brand-secondary to-brand-secondary-light border border-white/10 hover:from-brand-secondary-dark hover:to-brand-secondary text-white text-xs font-semibold shadow-lg transition-all active:scale-95 cursor-pointer flex items-center gap-1.5"
                >
                  <User className="w-3.5 h-3.5 text-brand-primary-light" />
                  <span>Masuk</span>
                </button>
              )}
            </div>

          </div>
        </div>
      </motion.nav>

      {/* 2. DYNAMIC HERO SECTION WITH ACTIVE SEARCH & CATEGORY TAGS */}
      <section className="relative pt-20 pb-16 md:pt-24 md:pb-20 w-full overflow-x-clip overflow-y-visible isolate">
        
        {/* SVG Grid Pattern Background with Gradient stroke - highly visible */}
        <div className="absolute inset-0 pointer-events-none -z-20" style={{ maskImage: 'radial-gradient(ellipse at center, black, transparent 80%)' }}>
          <svg className="w-full h-full" width="100%" height="100%">
            <defs>
              <linearGradient id="gridGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#FF1774" stopOpacity={isDarkMode ? 0.18 : 0.12} />
                <stop offset="100%" stopColor="#31184D" stopOpacity={isDarkMode ? 0.15 : 0.08} />
              </linearGradient>
              <pattern id="customGrid" width="30" height="30" patternUnits="userSpaceOnUse">
                <path d="M 30 0 L 0 0 0 30" fill="none" stroke="url(#gridGrad)" strokeWidth="1" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#customGrid)" />
          </svg>
        </div>

        {/* Animated Curved Waves / Waves Effect at Bottom */}
        <div className="absolute bottom-0 left-0 w-full overflow-hidden pointer-events-none -z-10 opacity-40 dark:opacity-50">
          <svg className="relative w-full h-[60px] min-h-[60px]" viewBox="0 24 150 28" preserveAspectRatio="none" shapeRendering="auto">
            <defs>
              <path id="gentle-wave" d="M-160 44c30 0 58-18 88-18s 58 18 88 18 58-18 88-18 58 18 88 18v44h-352z" />
            </defs>
            <g>
              <use href="#gentle-wave" x="48" y="0" fill={isDarkMode ? 'rgba(255,23,116,0.18)' : 'rgba(255,23,116,0.08)'} className="animate-wave-fast" />
              <use href="#gentle-wave" x="48" y="3" fill={isDarkMode ? 'rgba(49,24,77,0.22)' : 'rgba(49,24,77,0.12)'} className="animate-wave-medium" />
              <use href="#gentle-wave" x="48" y="5" fill={isDarkMode ? 'rgba(255,23,116,0.12)' : 'rgba(255,23,116,0.06)'} className="animate-wave-slow" />
            </g>
          </svg>
        </div>

        {/* Animated Shapes (Floating Rings & Spheres) */}
        <div className="absolute inset-0 pointer-events-none -z-10">
          {/* Floating Ring 1 */}
          <motion.div 
            animate={{ 
              y: [0, -20, 0],
              rotate: [0, 360],
              x: [0, 8, 0]
            }}
            transition={{
              duration: 9,
              repeat: Infinity,
              ease: "easeInOut"
            }}
            className="absolute top-1/4 left-[4%] sm:left-[8%] w-6 h-6 sm:w-10 sm:h-10 rounded-full border-2 border-brand-primary/35 dark:border-brand-primary/60"
          />

          {/* Floating Sphere 1 */}
          <motion.div 
            animate={{ 
              y: [0, 25, 0],
              scale: [1, 1.15, 1],
              x: [0, -10, 0]
            }}
            transition={{
              duration: 12,
              repeat: Infinity,
              ease: "easeInOut"
            }}
            className="absolute top-1/3 right-[4%] sm:right-[10%] w-8 h-8 sm:w-14 sm:h-14 rounded-full bg-gradient-to-br from-brand-primary/45 to-brand-primary-light/15 blur-[1px]"
          />

          {/* Rotating Square / Diamond 1 */}
          <motion.div 
            animate={{ 
              y: [0, -15, 0],
              rotate: [45, 225, 405],
            }}
            transition={{
              duration: 14,
              repeat: Infinity,
              ease: "easeInOut"
            }}
            className="absolute bottom-1/4 left-[8%] sm:left-[12%] w-5 h-5 sm:w-8 sm:h-8 border border-brand-secondary-light/40 dark:border-brand-secondary-light/75 rounded-lg"
          />

          {/* Big Glow Blob */}
          <motion.div 
            animate={{
              scale: [1, 1.15, 1],
              opacity: [0.8, 0.95, 0.8]
            }}
            transition={{
              duration: 10,
              repeat: Infinity,
              ease: "easeInOut"
            }}
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[70%] max-w-3xl h-60 bg-gradient-to-tr from-brand-primary/25 via-[#31184D]/15 to-brand-primary-light/10 blur-[110px] rounded-full pointer-events-none -z-10"
          />
        </div>

        <div className="max-w-7xl mx-auto px-4 md:px-8 flex flex-col items-center justify-center text-center gap-6 relative z-10">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6 }}
            className="flex flex-col gap-4 max-w-3xl"
          >
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-brand-primary/10 text-brand-primary border border-brand-primary/20 self-center">
              <Percent className="w-3.5 h-3.5" />
              Obral Besar Pertengahan Musim Diskon Hingga 65%
            </div>
            
            <h1 className="text-4xl sm:text-5xl md:text-7xl font-black tracking-tight leading-[1.1] text-transparent bg-clip-text bg-gradient-to-r from-[#FF1774] via-[#7B2CBF] to-[#240046] dark:bg-gradient-to-r dark:from-white dark:via-brand-primary-light dark:to-[#C60052] drop-shadow-sm">
              Toko Mewah Velvet Pilihan
            </h1>
            <p className="text-sm sm:text-base text-slate-400 max-w-2xl mx-auto leading-relaxed mt-2">
              Rasakan estetika glassmorphism lembut yang dipadukan dengan mekanika responsif. Mulai dari gadget audio premium hingga perlengkapan teknologi modern.
            </p>
          </motion.div>

          {/* Dynamic Search Product Container */}
          <motion.div 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.5 }}
            className="w-full max-w-2xl relative"
          >
            <form 
              onSubmit={(e) => {
                e.preventDefault()
                if (searchQuery.trim()) {
                  navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`)
                }
              }}
              className={`flex items-center gap-3 px-4 py-3.5 rounded-2xl border transition-all ${
                isDarkMode 
                  ? 'bg-[#31184D]/15 border-white/8 focus-within:border-brand-primary focus-within:ring-4 focus-within:ring-brand-primary/10 shadow-2xl' 
                  : 'bg-white border-[#31184D]/10 focus-within:border-brand-primary focus-within:ring-4 focus-within:ring-brand-primary/5 shadow-xl'
              }`}
            >
              <Search className="w-5 h-5 text-slate-400" />
              <input 
                type="text" 
                placeholder="Cari gadget, aksesori, buku, atau gaya..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={() => setIsSearchFocused(true)}
                className="bg-transparent border-none outline-none w-full text-sm sm:text-base placeholder:text-slate-500"
              />
              {searchQuery && (
                <X className="w-5 h-5 text-slate-400 hover:text-slate-200 cursor-pointer" onClick={() => setSearchQuery('')} />
              )}
            </form>

            {/* Autocomplete display for main search */}
            <AnimatePresence>
              {isSearchFocused && autocompleteSuggestions.length > 0 && (
                <motion.div 
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 15 }}
                  className={`absolute left-0 right-0 mt-3 p-3 rounded-2xl border shadow-2xl text-left z-50 ${
                    isDarkMode 
                      ? 'bg-[#180d26] border-white/10 text-slate-200 shadow-[#0a0410]/50' 
                      : 'bg-white border-[#31184D]/10 text-slate-800 shadow-[#31184D]/10'
                  }`}
                >
                  <div className="flex justify-between items-center px-3 py-1 mb-2 border-b border-slate-500/10">
                    <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Saran Otomatis</span>
                    <span className="text-[10px] text-brand-primary font-bold">{autocompleteSuggestions.length} ditemukan</span>
                  </div>
                  {autocompleteSuggestions.map(product => (
                    <div 
                      key={product.id}
                      onClick={() => {
                        setSearchQuery(product.name)
                        setIsSearchFocused(false)
                        navigate(`/search?q=${encodeURIComponent(product.name)}`)
                      }}
                      className={`flex items-center gap-4 p-2.5 rounded-xl cursor-pointer transition-all duration-200 ${
                        isDarkMode ? 'hover:bg-white/5' : 'hover:bg-slate-100'
                      }`}
                    >
                      <div className="w-8 h-8 rounded-lg" style={{ background: product.colorGradient }} />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold truncate">{product.name}</p>
                        <p className="text-xs text-slate-400 capitalize truncate">{product.category}</p>
                      </div>
                      <span className="font-extrabold text-sm text-brand-primary">Rp {product.price.toLocaleString('id-ID')}</span>
                    </div>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>

            {/* Category Tags right under search */}
            <div className="flex flex-wrap items-center justify-center gap-2 mt-4">
              <span className="text-xs text-slate-500 font-medium">Filter cepat:</span>
              {['Buds', 'Watch', 'Keyboard', 'HEPA', 'Mat', 'Slippers'].map(tag => (
                <button 
                  key={tag}
                  onClick={() => {
                    setSearchQuery(tag)
                    navigate(`/search?q=${encodeURIComponent(tag)}`)
                  }}
                  className={`px-3 py-1 text-xs rounded-full border transition-all cursor-pointer ${
                    searchQuery === tag 
                      ? 'bg-brand-primary border-brand-primary text-white' 
                      : isDarkMode 
                        ? 'border-white/5 hover:border-brand-primary/50 bg-[#31184D]/10 text-slate-400' 
                        : 'border-slate-300 hover:border-brand-primary/50 bg-slate-100 text-slate-600'
                  }`}
                >
                  #{tag}
                </button>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* 3. TOP CATEGORIES SLIDES / CARDS */}
      <section className="px-4 md:px-8 max-w-7xl mx-auto py-8">
        <div className="border-t border-slate-500/10 pt-10">
          <div className="text-left mb-6">
            <h2 className="text-xl font-bold tracking-tight flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-brand-primary" /> Top Kategori
            </h2>
            <p className="text-xs text-slate-400">Explore premium catalogs sorted by category classes</p>
          </div>

          <motion.div 
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-3"
          >
            {CATEGORIES.map(cat => {
              const IconComp = cat.icon
              const isPilihed = selectedCategory === cat.id
              return (
                <motion.div 
                  key={cat.id}
                  variants={itemVariants}
                  onClick={() => {
                    if (cat.id === 'all') {
                      navigate('/search')
                    } else {
                      navigate(`/search?category=${cat.id}`)
                    }
                  }}
                  className={`flex flex-col items-center justify-center p-4 rounded-2xl border cursor-pointer transition-all duration-300 ${
                    isPilihed 
                      ? 'bg-gradient-to-b from-brand-primary to-brand-primary-dark border-brand-primary shadow-xl shadow-brand-primary/20 text-white scale-[1.03]' 
                      : isDarkMode 
                        ? 'bg-[#31184D]/10 hover:bg-[#31184D]/25 border-white/5 hover:border-brand-primary/30 text-slate-300' 
                        : 'bg-white hover:bg-slate-50 border-[#31184D]/8 hover:border-brand-primary/30 text-slate-600'
                  }`}
                >
                  <IconComp className={`w-6 h-6 mb-2 ${isPilihed ? 'text-white' : 'text-brand-primary'}`} />
                  <span className="text-[11px] font-bold text-center tracking-tight capitalize leading-tight">{cat.label}</span>
                </motion.div>
              )
            })}
          </motion.div>
        </div>
      </section>

      {/* NEW: LIVE SHOPPING STREAMS SECTION */}
      <section className="px-4 md:px-8 max-w-7xl mx-auto py-10">
        <div className="flex justify-between items-center mb-6">
          <div className="text-left">
            <h2 className="text-2xl font-black tracking-tight flex items-center gap-2">
              <span className="w-2.5 h-6 rounded bg-brand-primary block" /> Siaran Langsung Toko Mitra
            </h2>
            <p className="text-xs text-slate-400">Watch our verified shop partners review products live</p>
          </div>
          <span className="text-xs px-2.5 py-1.5 rounded-lg bg-brand-primary/10 text-brand-primary font-bold">Terbatas 10 Produk</span>
        </div>

        <div className="flex gap-4 overflow-x-auto pb-6 pt-2 scrollbar-thin scrollbar-thumb-brand-primary/20 scrollbar-track-transparent">
          {LIVE_STREAMS.slice(0, 10).map((stream, idx) => (
            <motion.a 
              key={stream.id}
              href={stream.link}
              target="_blank"
              rel="noopener noreferrer"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05, duration: 0.4 }}
              className={`w-48 sm:w-52 md:w-56 aspect-[9/16] flex-shrink-0 relative rounded-2xl overflow-hidden shadow-lg border group hover:scale-[1.03] transition-all duration-300 ${
                isDarkMode 
                  ? 'border-white/10 hover:border-brand-primary/40 hover:shadow-brand-primary/10' 
                  : 'border-[#31184D]/10 hover:border-brand-primary/40 hover:shadow-[#31184D]/5'
              }`}
              style={{ background: stream.colorGradient }}
            >
              {/* Soft Gradient Overlay for text contrast */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-black/20" />

              {/* Status Badge (LIVE / VIDEO) */}
              <div className="absolute top-3.5 left-3.5 flex items-center gap-1.5">
                <span className={`px-2.5 py-0.5 rounded text-[10px] sm:text-[11px] font-black tracking-wider uppercase text-white flex items-center gap-1 ${
                  stream.type === 'LIVE' 
                    ? 'bg-gradient-to-r from-red-600 to-rose-500 shadow-md shadow-red-500/20' 
                    : 'bg-slate-700/85 backdrop-blur-sm'
                }`}>
                  {stream.type === 'LIVE' && (
                    <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                  )}
                  {stream.type}
                </span>
              </div>

              {/* Partner Logo / Label Top Right */}
              <div className="absolute top-3.5 right-3.5">
                <span className="px-2 py-0.5 rounded text-[9px] sm:text-[10px] font-black uppercase text-slate-100 bg-[#31184D]/60 border border-white/10 backdrop-blur-sm">
                  {stream.platform}
                </span>
              </div>

              {/* Simulated Live Interface Decoration (Camera overlay, scanline, or grid) */}
              <div className="absolute inset-0 pointer-events-none border border-white/5 rounded-2xl m-1.5" />
              {stream.type === 'LIVE' && (
                <div className="absolute top-10 right-3.5 flex flex-col gap-0.5 pointer-events-none opacity-60">
                  <div className="w-1 h-1 rounded-full bg-white/80" />
                  <div className="w-1 h-1 rounded-full bg-white/80" />
                  <div className="w-1 h-1 rounded-full bg-white/80" />
                </div>
              )}

              {/* Stream Title and Info (Bottom content) */}
              <div className="absolute bottom-0 left-0 w-full p-4 flex flex-col gap-2 text-left">
                {/* Streamer Avatar + Nama */}
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full bg-white/10 border border-white/20 flex items-center justify-center text-[10px] font-bold text-white uppercase">
                    {stream.streamer.charAt(0)}
                  </div>
                  <span className="text-[11px] sm:text-xs font-extrabold text-white truncate max-w-[130px]">
                    {stream.streamer}
                  </span>
                </div>

                {/* Caption */}
                <p className="text-xs sm:text-sm font-semibold text-slate-200 line-clamp-2 h-10 leading-tight tracking-tight group-hover:text-white transition-colors">
                  {stream.caption}
                </p>

                {/* Click action indicator */}
                <span className="text-[10px] sm:text-xs font-bold text-brand-primary-light flex items-center gap-1 mt-1 group-hover:underline">
                  Tonton Video <span>→</span>
                </span>
              </div>
            </motion.a>
          ))}
        </div>
      </section>

      {/* 4. PROMO SALES SLIDER (LIMIT 10) */}
      <section className="px-4 md:px-8 max-w-7xl mx-auto py-10">
        <div className="flex justify-between items-center mb-6">
          <div className="text-left">
            <h2 className="text-2xl font-black tracking-tight flex items-center gap-2">
              <span className="w-2.5 h-6 rounded bg-brand-primary block" /> Promo Penjualan Terbatas
            </h2>
            <p className="text-xs text-slate-400">Hot items offering maximum discounts</p>
          </div>
          <span className="text-xs px-2.5 py-1.5 rounded-lg bg-brand-primary/10 text-brand-primary font-bold">Terbatas 10 Produk</span>
        </div>

        {filteredPromoProducts.length === 0 ? (
          <div className="py-12 text-center text-slate-400 bg-slate-900/10 rounded-2xl border border-slate-500/10">
            Tidak ada produk yang cocok di Promo Penjualan.
          </div>
        ) : (
          <div className="flex gap-5 overflow-x-auto pb-6 pt-2 scrollbar-thin scrollbar-thumb-brand-primary/20 scrollbar-track-transparent">
            {filteredPromoProducts.slice(0, 10).map((product, idx) => (
              <motion.div 
                key={product.id}
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.05, duration: 0.4 }}
                className={`w-72 flex-shrink-0 rounded-2xl border overflow-hidden p-4 flex flex-col gap-4 group transition-all duration-300 hover:-translate-y-1.5 ${
                  isDarkMode 
                    ? 'bg-[#31184D]/10 hover:bg-[#31184D]/25 border-white/5 hover:border-brand-primary/30 hover:shadow-xl hover:shadow-brand-primary/10' 
                    : 'bg-white hover:bg-slate-50 border-[#31184D]/8 hover:border-brand-primary/30 hover:shadow-lg hover:shadow-[#31184D]/5'
                }`}
              >
                <Link to={`/product/${product.id}`} className="flex flex-col gap-4 flex-1 cursor-pointer">
                  {/* Product Image placeholder gradient */}
                  <div 
                    className="w-full h-44 rounded-xl relative flex items-center justify-center overflow-hidden transition-transform duration-300 group-hover:scale-[1.02]"
                    style={{ background: product.colorGradient }}
                  >
                    {/* Floating sale tag with primary colors */}
                    <span className="absolute top-3 left-3 bg-gradient-to-r from-brand-primary to-brand-primary-light text-white text-[9px] font-black px-2.5 py-1 rounded-full shadow-lg shadow-brand-primary/30">
                      {product.tag}
                    </span>
                    
                    {/* Soft Overlay */}
                    <div className="absolute inset-0 bg-black/10 mix-blend-overlay" />
                    <span className="text-white/80 font-black text-2xl drop-shadow">VELVET</span>
                  </div>

                  <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-[10px] text-brand-primary uppercase font-bold tracking-wider capitalize">{product.category}</span>
                      <span className="text-[10px] text-slate-500">•</span>
                      <span 
                        onClick={(e) => {
                          e.preventDefault()
                          e.stopPropagation()
                          navigate(`/store/${getStoreForProduct(product).id}`)
                        }}
                        className="text-[9px] bg-brand-primary/10 text-brand-primary hover:bg-brand-primary/20 hover:scale-105 transition-all font-extrabold px-1.5 py-0.5 rounded-md flex items-center gap-1 cursor-pointer"
                      >
                        🏪 {getStoreForProduct(product).name}
                      </span>
                    </div>
                    <h3 className="font-extrabold text-base truncate">{product.name}</h3>
                    <p className="text-[11px] text-slate-400 line-clamp-2 h-8 leading-normal mt-0.5">{product.description}</p>
                  </div>

                  <div className="flex items-center gap-1">
                    <Star className="w-3.5 h-3.5 fill-amber-400 stroke-amber-400" />
                    <span className="text-xs font-black">{product.rating}</span>
                    <span className="text-[10px] text-slate-400">({product.reviewsCount} reviews)</span>
                  </div>

                  <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-500/10 w-full">
                    <div className="flex flex-col">
                      <span className="text-[10px] text-slate-400 line-through">Rp {product.originalPrice?.toLocaleString('id-ID')}</span>
                      <span className="text-lg font-black text-brand-primary">Rp {product.price.toLocaleString('id-ID')}</span>
                    </div>
                  </div>
                </Link>
                  <button 
                    onClick={() => setQuickAddProduct(product)}
                    className="px-4 py-2 rounded-xl bg-gradient-to-r from-brand-secondary to-brand-secondary-light hover:from-brand-secondary-dark hover:to-brand-secondary text-white text-xs font-semibold shadow-md active:scale-95 transition-all cursor-pointer"
                  >
                    Tambah ke Keranjang
                  </button>
              </motion.div>
            ))}
          </div>
        )}
      </section>

      {/* 5. POPULAR / TOP SALES SLIDER (LIMIT 10) */}
      <section className="px-4 md:px-8 max-w-7xl mx-auto py-10">
        <div className="flex justify-between items-center mb-6">
          <div className="text-left">
            <h2 className="text-2xl font-black tracking-tight flex items-center gap-2">
              <span className="w-2.5 h-6 rounded bg-brand-primary block" /> Penjualan Terpopuler
            </h2>
            <p className="text-xs text-slate-400">Produk yang paling banyak dibeli secara global</p>
          </div>
          <span className="text-xs px-2.5 py-1.5 rounded-lg bg-brand-primary/10 text-brand-primary font-bold">Terbatas 10 Produk</span>
        </div>

        {filteredPopularProducts.length === 0 ? (
          <div className="py-12 text-center text-slate-400 bg-slate-900/10 rounded-2xl border border-slate-500/10">
            Tidak ada produk yang cocok di Penjualan Terpopuler.
          </div>
        ) : (
          <div className="flex gap-5 overflow-x-auto pb-6 pt-2 scrollbar-thin scrollbar-thumb-brand-primary/20 scrollbar-track-transparent">
            {filteredPopularProducts.slice(0, 10).map((product, idx) => (
              <motion.div 
                key={product.id}
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.05, duration: 0.4 }}
                className={`w-72 flex-shrink-0 rounded-2xl border overflow-hidden p-4 flex flex-col gap-4 group transition-all duration-300 hover:-translate-y-1.5 ${
                  isDarkMode 
                    ? 'bg-[#31184D]/10 hover:bg-[#31184D]/25 border-white/5 hover:border-brand-primary/30 hover:shadow-xl hover:shadow-brand-primary/10' 
                    : 'bg-white hover:bg-slate-50 border-[#31184D]/8 hover:border-brand-primary/30 hover:shadow-lg hover:shadow-[#31184D]/5'
                }`}
              >
                <Link to={`/product/${product.id}`} className="flex flex-col gap-4 flex-1 cursor-pointer">
                  {/* Product Image placeholder gradient */}
                  <div 
                    className="w-full h-44 rounded-xl relative flex items-center justify-center overflow-hidden transition-transform duration-300 group-hover:scale-[1.02]"
                    style={{ background: product.colorGradient }}
                  >
                    {/* Floating sale tag with primary colors */}
                    <span className="absolute top-3 left-3 bg-gradient-to-r from-[#31184D] to-[#4F2B76] text-white text-[9px] font-black px-2.5 py-1 rounded-full shadow-lg border border-white/10">
                      {product.tag}
                    </span>
                    
                    <div className="absolute inset-0 bg-black/10 mix-blend-overlay" />
                    <span className="text-white/80 font-black text-2xl drop-shadow">VELVET</span>
                  </div>

                  <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-[10px] text-brand-primary uppercase font-bold tracking-wider capitalize">{product.category}</span>
                      <span className="text-[10px] text-slate-500">•</span>
                      <span 
                        onClick={(e) => {
                          e.preventDefault()
                          e.stopPropagation()
                          navigate(`/store/${getStoreForProduct(product).id}`)
                        }}
                        className="text-[9px] bg-brand-primary/10 text-brand-primary hover:bg-brand-primary/20 hover:scale-105 transition-all font-extrabold px-1.5 py-0.5 rounded-md flex items-center gap-1 cursor-pointer"
                      >
                        🏪 {getStoreForProduct(product).name}
                      </span>
                    </div>
                    <h3 className="font-extrabold text-base truncate">{product.name}</h3>
                    <p className="text-[11px] text-slate-400 line-clamp-2 h-8 leading-normal mt-0.5">{product.description}</p>
                  </div>

                  <div className="flex items-center gap-1">
                    <Star className="w-3.5 h-3.5 fill-amber-400 stroke-amber-400" />
                    <span className="text-xs font-black">{product.rating}</span>
                    <span className="text-[10px] text-slate-400">({product.reviewsCount} reviews)</span>
                  </div>

                  <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-500/10 w-full">
                    <div className="flex flex-col">
                      <span className="text-[10px] text-slate-400">Harga tetap</span>
                      <span className="text-lg font-black text-brand-primary">Rp {product.price.toLocaleString('id-ID')}</span>
                    </div>
                  </div>
                </Link>
                  <button 
                    onClick={() => setQuickAddProduct(product)}
                    className="px-4 py-2 rounded-xl bg-gradient-to-r from-brand-secondary to-brand-secondary-light hover:from-brand-secondary-dark hover:to-brand-secondary text-white text-xs font-semibold shadow-md active:scale-95 transition-all cursor-pointer"
                  >
                    Tambah ke Keranjang
                  </button>
              </motion.div>
            ))}
          </div>
        )}
      </section>

      {/* 5.5 FOOD POPULAR SALES SLIDER (LIMIT 10) */}
      <section className="px-4 md:px-8 max-w-7xl mx-auto py-10">
        <div className="flex justify-between items-center mb-6">
          <div className="text-left">
            <h2 className="text-2xl font-black tracking-tight flex items-center gap-2">
              <span className="w-2.5 h-6 rounded bg-brand-primary block" /> Kuliner Populer Velvet
            </h2>
            <p className="text-xs text-slate-400">Makanan gourmet dan minuman kekinian buatan koki mitra</p>
          </div>
          <span className="text-xs px-2.5 py-1.5 rounded-lg bg-brand-primary/10 text-brand-primary font-bold">Terbatas 10 Produk</span>
        </div>

        {filteredFoodProducts.length === 0 ? (
          <div className="py-12 text-center text-slate-400 bg-slate-900/10 rounded-2xl border border-slate-500/10">
            Tidak ada hidangan yang cocok di Kuliner Velvet.
          </div>
        ) : (
          <div className="flex gap-5 overflow-x-auto pb-6 pt-2 scrollbar-thin scrollbar-thumb-brand-primary/20 scrollbar-track-transparent">
            {filteredFoodProducts.slice(0, 10).map((product, idx) => (
              <motion.div 
                key={product.id}
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.05, duration: 0.4 }}
                className={`w-72 flex-shrink-0 rounded-2xl border overflow-hidden p-4 flex flex-col gap-4 group transition-all duration-300 hover:-translate-y-1.5 ${
                  isDarkMode 
                    ? 'bg-[#31184D]/10 hover:bg-[#31184D]/25 border-white/5 hover:border-brand-primary/30 hover:shadow-xl hover:shadow-brand-primary/10' 
                    : 'bg-white hover:bg-slate-50 border-[#31184D]/8 hover:border-brand-primary/30 hover:shadow-lg hover:shadow-[#31184D]/5'
                }`}
              >
                <Link to={`/product/${product.id}`} className="flex flex-col gap-4 flex-1 cursor-pointer">
                  {/* Product Image placeholder gradient */}
                  <div 
                    className="w-full h-44 rounded-xl relative flex items-center justify-center overflow-hidden transition-transform duration-300 group-hover:scale-[1.02]"
                    style={{ background: product.colorGradient }}
                  >
                    {/* Floating sale tag with primary colors */}
                    {product.tag && (
                      <span className="absolute top-3 left-3 bg-gradient-to-r from-brand-primary to-brand-primary-light text-white text-[9px] font-black px-2.5 py-1 rounded-full shadow-lg shadow-brand-primary/30">
                        {product.tag}
                      </span>
                    )}
                    
                    {/* Soft Overlay */}
                    <div className="absolute inset-0 bg-black/10 mix-blend-overlay" />
                    <span className="text-white/80 font-black text-2xl drop-shadow">VELVET</span>
                  </div>

                  <div className="flex flex-col gap-1 text-left">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-[10px] text-brand-primary uppercase font-bold tracking-wider capitalize">{product.category}</span>
                      <span className="text-[10px] text-slate-500">•</span>
                      <span 
                        onClick={(e) => {
                          e.preventDefault()
                          e.stopPropagation()
                          navigate(`/store/${getStoreForProduct(product).id}`)
                        }}
                        className="text-[9px] bg-brand-primary/10 text-brand-primary hover:bg-brand-primary/20 hover:scale-105 transition-all font-extrabold px-1.5 py-0.5 rounded-md flex items-center gap-1 cursor-pointer"
                      >
                        🏪 {getStoreForProduct(product).name}
                      </span>
                    </div>
                    <h3 className="font-extrabold text-base truncate">{product.name}</h3>
                    <p className="text-[11px] text-slate-400 line-clamp-2 h-8 leading-normal mt-0.5">{product.description}</p>
                  </div>

                  <div className="flex items-center gap-1">
                    <Star className="w-3.5 h-3.5 fill-amber-400 stroke-amber-400" />
                    <span className="text-xs font-black">{product.rating}</span>
                    <span className="text-[10px] text-slate-400">({product.reviewsCount} reviews)</span>
                  </div>

                  <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-500/10 w-full">
                    <div className="flex flex-col text-left">
                      {product.originalPrice && (
                        <span className="text-[10px] text-slate-400 line-through">Rp {product.originalPrice?.toLocaleString('id-ID')}</span>
                      )}
                      <span className="text-lg font-black text-brand-primary">Rp {product.price.toLocaleString('id-ID')}</span>
                    </div>
                  </div>
                </Link>
                <button 
                  onClick={() => setQuickAddProduct(product)}
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-brand-secondary to-brand-secondary-light hover:from-brand-secondary-dark hover:to-brand-secondary text-white text-xs font-semibold shadow-md active:scale-95 transition-all cursor-pointer"
                >
                  Tambah ke Keranjang
                </button>
              </motion.div>
            ))}
          </div>
        )}
      </section>

      {/* MID PAGE BANNER */}
      <section className="px-4 md:px-8 max-w-7xl mx-auto py-6">
        <motion.div 
          initial={{ opacity: 0, scale: 0.98 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          className="rounded-3xl p-8 md:p-12 relative overflow-hidden flex flex-col md:flex-row items-center gap-6 justify-between text-left"
          style={{ background: 'linear-gradient(135deg, #31184D 0%, #1F0E32 50%, #FF1774 100%)' }}
        >
          <div className="absolute inset-0 bg-black/10 mix-blend-overlay" />
          <div className="flex flex-col gap-3 max-w-xl text-white z-10">
            <span className="text-xs font-extrabold px-3 py-1 bg-white/10 border border-white/20 rounded-full self-start">KEUNTUNGAN EKSKLUSIF</span>
            <h2 className="text-3xl sm:text-4xl font-black tracking-tight leading-tight">Jadilah Pemegang Kartu Premium Velvet</h2>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Dapatkan gratis ongkir kurir global, cashback saat pembayaran, dukungan layanan prioritas, dan pratinjau khusus undangan untuk koleksi fesyen terbaru.
            </p>
          </div>
          <button className="z-10 px-8 py-3.5 rounded-xl bg-gradient-to-r from-brand-primary to-brand-primary-light hover:from-brand-primary-dark hover:to-brand-primary text-white font-bold text-sm shadow-xl shadow-brand-primary/20 hover:shadow-brand-primary/45 transition-all duration-300 cursor-pointer">
            Daftar Premium
          </button>
        </motion.div>
      </section>

      {/* 6. RECOMMENDED PRODUCT ITEMS (GRID WITH LOAD MORE) */}
      <section className="px-4 md:px-8 max-w-7xl mx-auto py-12">
        <div className="text-center md:text-left mb-8">
          <h2 className="text-2xl font-black tracking-tight flex items-center justify-center md:justify-start gap-2">
            <span className="w-2.5 h-6 rounded bg-brand-primary block" /> Rekomendasi Untuk Anda
          </h2>
          <p className="text-xs text-slate-400">Saran produk yang disesuaikan dengan minat Anda</p>
        </div>

        {filteredRecProducts.length === 0 ? (
          <div className="py-16 text-center text-slate-400 bg-slate-900/10 rounded-2xl border border-slate-500/10">
            Tidak ada rekomendasi produk yang cocok.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {filteredRecProducts.slice(0, visibleRecItems).map((product, idx) => (
              <motion.div 
                key={product.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: (idx % 3) * 0.08, duration: 0.5 }}
                className={`rounded-2xl border p-4 flex flex-col gap-4 group transition-all duration-300 hover:-translate-y-1.5 ${
                  isDarkMode 
                    ? 'bg-[#31184D]/10 hover:bg-[#31184D]/25 border-white/5 hover:border-brand-primary/30 hover:shadow-xl hover:shadow-brand-primary/10' 
                    : 'bg-white hover:bg-slate-50 border-[#31184D]/8 hover:border-brand-primary/30 hover:shadow-lg hover:shadow-[#31184D]/5'
                }`}
              >
                <Link to={`/product/${product.id}`} className="flex flex-col gap-4 flex-1 cursor-pointer">
                  <div 
                    className="w-full h-48 rounded-xl relative flex items-center justify-center overflow-hidden transition-transform duration-300 group-hover:scale-[1.02]"
                    style={{ background: product.colorGradient }}
                  >
                    <div className="absolute inset-0 bg-black/10 mix-blend-overlay" />
                    <span className="text-white/80 font-black text-2xl drop-shadow">VELVET</span>
                  </div>

                  <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-[10px] text-brand-primary uppercase font-bold tracking-wider capitalize">{product.category}</span>
                      <span className="text-[10px] text-slate-500">•</span>
                      <span 
                        onClick={(e) => {
                          e.preventDefault()
                          e.stopPropagation()
                          navigate(`/store/${getStoreForProduct(product).id}`)
                        }}
                        className="text-[9px] bg-brand-primary/10 text-brand-primary hover:bg-brand-primary/20 hover:scale-105 transition-all font-extrabold px-1.5 py-0.5 rounded-md flex items-center gap-1 cursor-pointer"
                      >
                        🏪 {getStoreForProduct(product).name}
                      </span>
                    </div>
                    <h3 className="font-extrabold text-base truncate group-hover:text-brand-primary transition-colors">{product.name}</h3>
                    <p className="text-[11px] text-slate-400 line-clamp-2 h-8 leading-normal mt-0.5">{product.description}</p>
                  </div>

                  <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-500/10 w-full">
                    <div className="flex items-center gap-1">
                      <Star className="w-3.5 h-3.5 fill-amber-400 stroke-amber-400" />
                      <span className="text-xs font-black">{product.rating}</span>
                    </div>
                    <span className="text-lg font-black text-brand-primary">Rp {product.price.toLocaleString('id-ID')}</span>
                  </div>
                </Link>

                <button 
                  onClick={() => setQuickAddProduct(product)}
                  className="mt-2 w-full py-2.5 rounded-xl bg-gradient-to-r from-brand-secondary to-brand-secondary-light hover:from-brand-secondary-dark hover:to-brand-secondary text-white text-xs font-semibold shadow-md active:scale-95 transition-all cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <ShoppingCart className="w-3.5 h-3.5" /> Tambah ke Keranjang
                </button>
              </motion.div>
            ))}
          </div>
        )}

        {/* Load More Button */}
        {filteredRecProducts.length > visibleRecItems && (
          <div className="flex justify-center mt-12">
            <button 
              onClick={() => setVisibleRecItems(prev => prev + 6)}
              className="px-8 py-3 rounded-xl border border-brand-primary text-brand-primary font-bold text-xs tracking-wider uppercase hover:bg-brand-primary hover:text-white transition-all duration-300 active:scale-95 cursor-pointer shadow-lg shadow-brand-primary/5 hover:shadow-brand-primary/20"
            >
              Load More Products
            </button>
          </div>
        )}
      </section>

      {/* ADVANTAGE FLAGS SECTION */}
      <section className="px-4 md:px-8 max-w-7xl mx-auto py-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 border-t border-b border-slate-500/10 py-10 mt-6">
          <div className="flex items-center gap-3 text-left">
            <div className="p-3 rounded-xl bg-brand-primary/10 border border-brand-primary/20 text-brand-primary">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-sm">Bebas Ongkir Global</h4>
              <p className="text-[10px] text-slate-400">Untuk semua keranjang belanja di atas Rp 1.500.000</p>
            </div>
          </div>
          
          <div className="flex items-center gap-3 text-left">
            <div className="p-3 rounded-xl bg-brand-primary/10 border border-brand-primary/20 text-brand-primary">
              <RotateCcw className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-sm">Garansi 30 Hari Pengembalian</h4>
              <p className="text-[10px] text-slate-400">Dukungan pengembalian mudah dan tanpa repot</p>
            </div>
          </div>

          <div className="flex items-center gap-3 text-left">
            <div className="p-3 rounded-xl bg-brand-primary/10 border border-brand-primary/20 text-brand-primary">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-sm">100% Pembayaran Aman</h4>
              <p className="text-[10px] text-slate-400">Dilindungi oleh enkripsi SSL 256-bit</p>
            </div>
          </div>

          <div className="flex items-center gap-3 text-left">
            <div className="p-3 rounded-xl bg-brand-primary/10 border border-brand-primary/20 text-brand-primary">
              <ArrowRightLeft className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-sm">Garansi Produk</h4>
              <p className="text-[10px] text-slate-400">Dukungan penuh penggantian suku cadang pabrikan</p>
            </div>
          </div>
        </div>
      </section>

      {/* 7. FOOTER FOR LINKED PAGES, PAYMENTS, COURIERS */}
      <footer className={`border-t transition-colors ${
        isDarkMode ? 'bg-[#06020a]/80 border-white/5 text-slate-400' : 'bg-slate-100 border-[#31184D]/5 text-slate-600'
      }`}>
        <div className="max-w-7xl mx-auto px-4 md:px-8 py-12 md:py-16 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8">
          
          {/* Brand/About */}
          <div className="flex flex-col gap-4 text-left">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-brand-primary to-brand-primary-light flex items-center justify-center">
                <span className="text-white font-extrabold text-base">V</span>
              </div>
              <span className="font-black tracking-tight text-lg text-slate-200 dark:text-white">VELVET</span>
            </div>
            <p className="text-xs leading-relaxed max-w-xs text-slate-400">
              Antarmuka pengguna kelas atas yang dirancang khusus untuk meningkatkan mekanisme belanja digital ke standar tertinggi.
            </p>
          </div>

          {/* Quick links */}
          <div className="flex flex-col gap-3 text-left">
            <h4 className="font-bold text-sm text-slate-200 dark:text-white uppercase tracking-wider">Tautan Informasi</h4>
            <div className="flex flex-col gap-2 text-xs">
              <a href="#faq" className="hover:text-brand-primary transition-colors">Pertanyaan yang Sering Diajukan (FAQ)</a>
              <a href="#terms" className="hover:text-brand-primary transition-colors">Syarat dan Ketentuan</a>
              <a href="#privacy" className="hover:text-brand-primary transition-colors">Kebijakan Privasi dan Cookie</a>
              <a href="#returns" className="hover:text-brand-primary transition-colors">Kebijakan Pengembalian dan Pengembalian Dana</a>
              <a href="#careers" className="hover:text-brand-primary transition-colors">Karir di Velvet</a>
            </div>
          </div>

          {/* Payment partners */}
          <div className="flex flex-col gap-3 text-left">
            <h4 className="font-bold text-sm text-slate-200 dark:text-white uppercase tracking-wider">Metode Pembayaran</h4>
            <p className="text-xs text-slate-400 mb-1">Kami menerima transaksi aman menggunakan:</p>
            <div className="flex flex-wrap gap-2">
              {['Visa', 'Mastercard', 'Paypal', 'ApplePay', 'Stripe', 'GooglePay'].map(pay => (
                <span key={pay} className={`text-[10px] font-bold px-2 py-1 rounded border ${
                  isDarkMode ? 'border-white/5 bg-white/5 text-slate-300' : 'border-slate-300 bg-white text-slate-600'
                }`}>
                  {pay}
                </span>
              ))}
            </div>
          </div>

          {/* Courier send partners */}
          <div className="flex flex-col gap-3 text-left">
            <h4 className="font-bold text-sm text-slate-200 dark:text-white uppercase tracking-wider">Mitra Pengiriman</h4>
            <p className="text-xs text-slate-400 mb-1">Pembaruan pelacakan kurir cepat:</p>
            <div className="flex flex-wrap gap-2">
              {['FedEx Ekspres', 'DHL Priority', 'UPS Worldwide', 'Velvet Courier'].map(courier => (
                <span key={courier} className={`text-[10px] font-bold px-2.5 py-1.5 rounded-full border ${
                  isDarkMode ? 'border-brand-primary/10 bg-brand-primary/5 text-brand-primary-light' : 'border-slate-300 bg-white text-slate-600'
                }`}>
                  🚚 {courier}
                </span>
              ))}
            </div>
          </div>

        </div>

        <div className={`border-t py-6 text-center text-xs ${
          isDarkMode ? 'border-white/5 text-slate-500' : 'border-slate-300 text-slate-500'
        }`}>
          <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
            <p>&copy; {new Date().getFullYear()} Velvet E-Commerce Studio. Hak cipta dilindungi undang-undang.</p>
            <div className="flex gap-4">
              <a href="#facebook" className="hover:text-brand-primary">Facebook</a>
              <a href="#instagram" className="hover:text-brand-primary">Instagram</a>
              <a href="#twitter" className="hover:text-brand-primary">Twitter</a>
            </div>
          </div>
        </div>
      </footer>

      {/* 8. AUTH/LOGIN OVERLAY MODAL */}
      <AnimatePresence>
        {isAuthModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsAuthModalOpen(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />

            {/* Modal Body */}
            <motion.div 
              initial={{ scale: 0.9, opacity: 0, y: 30 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 30 }}
              className={`w-full max-w-md rounded-3xl border shadow-2xl relative z-10 p-6 sm:p-8 overflow-hidden ${
                isDarkMode 
                  ? 'bg-[#180e25]/95 backdrop-blur-xl border-white/10 text-slate-100' 
                  : 'bg-white/95 backdrop-blur-xl border-[#31184D]/15 text-slate-800'
              }`}
            >
              {/* Soft Gradient Blob in Modal */}
              <div className="absolute -top-10 -right-10 w-28 h-28 rounded-full bg-brand-primary/20 blur-2xl" />

              <div className="flex justify-between items-center mb-6">
                <div>
                  <h3 className="text-xl font-bold">Selamat Datang di Velvet</h3>
                  <p className="text-xs text-slate-400 mt-1">Akses pesanan, pelacakan & keuntungan premium</p>
                </div>
                <button 
                  onClick={() => setIsAuthModalOpen(false)}
                  className="p-1.5 rounded-lg hover:bg-slate-500/10 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleMasuk} className="flex flex-col gap-4 mt-2">
                <div className="flex flex-col gap-1.5 text-left">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Nama Pengguna / Email</label>
                  <input 
                    type="text" 
                    required placeholder="johndoe@gmail.com" 
                    value={usernameInput}
                    onChange={(e) => setUsernameInput(e.target.value)}
                    className={`px-3 py-2.5 rounded-xl text-sm border outline-none ${
                      isDarkMode 
                        ? 'bg-slate-900/60 border-white/10 focus:border-brand-primary' 
                        : 'bg-slate-50 border-slate-300 focus:border-brand-primary'
                    }`}
                  />
                </div>

                <div className="flex flex-col gap-1.5 text-left">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Kata Sandi</label>
                  <input 
                    type="password" 
                    required placeholder="••••••••" 
                    value={passwordInput}
                    onChange={(e) => setPasswordInput(e.target.value)}
                    className={`px-3 py-2.5 rounded-xl text-sm border outline-none ${
                      isDarkMode 
                        ? 'bg-slate-900/60 border-white/10 focus:border-brand-primary' 
                        : 'bg-slate-50 border-slate-300 focus:border-brand-primary'
                    }`}
                  />
                </div>

                <button 
                  type="submit"
                  className="mt-2 py-3 rounded-xl bg-gradient-to-r from-brand-primary to-brand-primary-light hover:from-brand-primary-dark hover:to-brand-primary text-white text-sm font-bold shadow-lg shadow-brand-primary/20 hover:shadow-brand-primary/35 transition-all duration-300 cursor-pointer text-center"
                >
                  Masuk Aman
                </button>
              </form>

              <div className="text-center mt-6 text-xs text-slate-400">
                Belum punya akun? <a href="#register" className="text-brand-primary font-bold hover:underline">Daftar sekarang</a>
              </div>

              <div className="border-t border-slate-500/10 mt-6 pt-4 flex flex-col gap-2">
                <button 
                  onClick={() => {
                    setIsLoggedIn(true)
                    setIsAuthModalOpen(false)
                  }}
                  className="w-full py-2.5 rounded-xl bg-[#31184D]/10 hover:bg-[#31184D]/25 border border-brand-primary/20 text-brand-primary text-xs font-bold transition-all cursor-pointer"
                >
                  Masuk Cepat Demo (Lewati input)
                </button>
              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <QuickAddModal 
        product={quickAddProduct}
        isOpen={quickAddProduct !== null}
        onClose={() => setQuickAddProduct(null)}
        onAddToCart={handleQuickAddToCart}
        isDarkMode={isDarkMode}
      />

    </div>
  )
}
