import { useState, useEffect, useMemo } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import QuickAddModal, { type PilihedOptionSummary } from '../components/QuickAddModal'
import { 
  Search, 
  ShoppingCart, 
  User, 
  Sun, 
  Moon, 
  Star, 
  X, 
  ChevronLeft, 
  SlidersHorizontal,
  Plus, 
  Minus, 
  Trash2,
  Filter,
  ArrowUpDown,
  MapPin,
  Calendar
} from 'lucide-react'
import type { Product } from '../data/mockData'
import { 
  CATEGORIES, 
  ALL_PRODUCTS, 
  STORES
} from '../data/mockData'

interface CartItem {
  uniqueKey: string
  product: Product
  quantity: number
  selectedOptions?: PilihedOptionSummary[]
}

export default function StoreDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()

  // Find store profile
  const store = useMemo(() => {
    return STORES.find(s => s.id === id) || null
  }, [id])

  // All products belonging to this specific store
  const storeProducts = useMemo(() => {
    if (!id) return []
    return ALL_PRODUCTS.filter(p => p.storeId === id)
  }, [id])

  // Get categories that this store actually sells
  const storeKategori = useMemo(() => {
    const categoriesSet = new Set(storeProducts.map(p => p.category))
    return CATEGORIES.filter(cat => categoriesSet.has(cat.id))
  }, [storeProducts])

  // Page layout / Theme states
  const [isDarkMode, setIsDarkMode] = useState(true)
  const [isScrolled, setIsScrolled] = useState(false)
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false)

  // Search and Filter states
  const [storeSearchQuery, setStoreSearchQuery] = useState('')
  const [selectedKategori, setPilihedKategori] = useState<string[]>([])
  const [minPrice, setMinPrice] = useState<number | ''>('')
  const [maxPrice, setMaxPrice] = useState<number | ''>('')
  const [minRating, setMinRating] = useState<number | null>(null)
  const [sortBy, setSortBy] = useState<string>('relevance')

  // Quick Add Configurator Modal state
  const [quickAddProduct, setQuickAddProduct] = useState<Product | null>(null)

  // Cart state sync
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

  // Sync cart changes to localStorage
  useEffect(() => {
    localStorage.setItem('velvet_cart', JSON.stringify(cart))
  }, [cart])

  // Profile/Auth state
  const [isLoggedIn, setIsLoggedIn] = useState(() => {
    return localStorage.getItem('velvet_logged_in') === 'true'
  })

  useEffect(() => {
    localStorage.setItem('velvet_logged_in', isLoggedIn ? 'true' : 'false')
  }, [isLoggedIn])

  const [isProfileOpen, setIsProfileOpen] = useState(false)
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false)
  const [usernameInput, setUsernameInput] = useState('')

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

  // Cart operations
  const handleAddToCart = (product: Product, quantity: number, options: PilihedOptionSummary[]) => {
    setCart(prevCart => {
      const optionsKey = [...options]
        .sort((a, b) => a.groupName.localeCompare(b.groupName) || a.itemName.localeCompare(b.itemName))
        .map(o => `${o.groupName}:${o.itemName}`)
        .join('|')
      
      const uniqueKey = `${product.id}-${optionsKey}`
      const newCart = [...prevCart]
      const existingIndex = newCart.findIndex(item => item.uniqueKey === uniqueKey)
      
      if (existingIndex >= 0) {
        newCart[existingIndex].quantity += quantity
      } else {
        newCart.push({
          uniqueKey,
          product,
          quantity,
          selectedOptions: options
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
      const optionSurcharges = item.selectedOptions 
        ? item.selectedOptions.reduce((sum, opt) => sum + opt.priceModifier, 0)
        : 0
      return total + (item.product.price + optionSurcharges) * item.quantity
    }, 0)
  }, [cart])

  const cartCount = useMemo(() => {
    return cart.reduce((sum, item) => sum + item.quantity, 0)
  }, [cart])

  // Masuk handlers
  const handleMasukSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (usernameInput.trim()) {
      setIsLoggedIn(true)
      setIsAuthModalOpen(false)
      setUsernameInput('')
    }
  }

  const handleKeluar = () => {
    setIsLoggedIn(false)
    setIsProfileOpen(false)
  }

  // Filter and Sort execution
  const filteredProducts = useMemo(() => {
    let results = [...storeProducts]

    // Search query specific to store
    if (storeSearchQuery.trim()) {
      const q = storeSearchQuery.toLowerCase()
      results = results.filter(p => 
        p.name.toLowerCase().includes(q) || 
        p.description.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
      )
    }

    // Category filter
    if (selectedKategori.length > 0) {
      results = results.filter(p => selectedKategori.includes(p.category))
    }

    // Price range min
    if (minPrice !== '') {
      results = results.filter(p => p.price >= minPrice)
    }

    // Price range max
    if (maxPrice !== '') {
      results = results.filter(p => p.price <= maxPrice)
    }

    // Rating filter
    if (minRating !== null) {
      results = results.filter(p => p.rating >= minRating)
    }

    // Sorting
    if (sortBy === 'price-asc') {
      results.sort((a, b) => a.price - b.price)
    } else if (sortBy === 'price-desc') {
      results.sort((a, b) => b.price - a.price)
    } else if (sortBy === 'rating') {
      results.sort((a, b) => b.rating - a.rating)
    } else if (sortBy === 'alphabetical') {
      results.sort((a, b) => a.name.localeCompare(b.name))
    }

    return results
  }, [storeProducts, storeSearchQuery, selectedKategori, minPrice, maxPrice, minRating, sortBy])

  // Toggle category helper
  const handleToggleCategory = (catId: string) => {
    setPilihedKategori(prev => 
      prev.includes(catId) ? prev.filter(c => c !== catId) : [...prev, catId]
    )
  }

  const handleClearFilters = () => {
    setPilihedKategori([])
    setMinPrice('')
    setMaxPrice('')
    setMinRating(null)
    setSortBy('relevance')
    setStoreSearchQuery('')
  }

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { 
      opacity: 1,
      transition: { staggerChildren: 0.05 }
    }
  } as const

  const cardVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 100, damping: 15 } }
  } as const

  if (!store) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-[#0a0410] text-[#f1e9f6] p-4">
        <div className="max-w-md text-center p-8 rounded-3xl border border-white/5 bg-[#31184D]/10">
          <span className="text-6xl mb-4 block">🔍</span>
          <h2 className="text-xl font-bold mb-2">Store Not Found</h2>
          <p className="text-xs text-slate-400 mb-6">The partner vendor you are looking for does not exist or has been removed.</p>
          <Link to="/" className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-brand-primary text-white font-bold text-xs tracking-wider uppercase active:scale-95 transition-all">
            <ChevronLeft className="w-4 h-4" /> Back to Store
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className={`min-h-screen font-sans antialiased transition-colors duration-500 pb-20 ${
      isDarkMode 
        ? 'bg-[#0a0410] text-[#f1e9f6] bg-gradient-to-tr from-[#160b24] via-[#0a0410] to-[#25103a]' 
        : 'bg-[#FAF7FD] text-[#24153a] bg-gradient-to-tr from-[#FAF7FD] via-[#FAF7FD] to-[#f4ebf8]'
    }`}>
      
      {/* 1. LIQUID GLASS NAVBAR */}
      <nav className={`fixed top-0 left-0 w-full z-45 transition-all duration-300 ${
        isScrolled 
          ? isDarkMode 
            ? 'py-3 px-4 md:px-8 bg-[#31184D]/45 backdrop-blur-xl border-b border-white/8 shadow-2xl shadow-[#31184D]/15' 
            : 'py-3 px-4 md:px-8 bg-white/45 backdrop-blur-xl border-b border-[#31184D]/8 shadow-lg shadow-[#31184D]/5'
          : 'py-5 px-4 md:px-8 bg-transparent'
      }`}>
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2 cursor-pointer">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-primary to-brand-primary-light flex items-center justify-center shadow-lg shadow-brand-primary/20">
              <span className="text-white font-extrabold text-xl tracking-tight">V</span>
            </div>
            <span className="font-black text-xl tracking-tight hidden sm:block bg-gradient-to-r from-brand-primary to-brand-primary-light bg-clip-text text-transparent">
              VELVET
            </span>
          </Link>

          <div className="flex items-center gap-4">
            <Link 
              to="/" 
              className="flex items-center gap-1 text-xs font-bold text-slate-400 hover:text-brand-primary transition-all cursor-pointer bg-slate-500/10 px-3 py-1.5 rounded-lg border border-white/5 active:scale-95"
            >
              <ChevronLeft className="w-4 h-4" /> Kembali ke Toko
            </Link>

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

              {/* Cart Drawer */}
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
                            <span className="text-brand-primary font-extrabold text-base">Rp {cartTotal.toLocaleString('id-ID')}</span>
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
      </nav>

      {/* 2. PREMIUM STORE HEADER PROFILE */}
      <header className="relative pt-32 pb-12 px-4 md:px-8 overflow-x-clip overflow-y-visible">
        {/* Soft blur gradients */}
        <div className="absolute top-20 left-1/2 -translate-x-1/2 w-[70%] h-44 bg-gradient-to-r from-brand-primary/10 via-brand-secondary/5 to-brand-primary-light/5 blur-[90px] rounded-full pointer-events-none -z-10" />

        <div className="max-w-7xl mx-auto">
          <div className={`p-6 sm:p-8 rounded-3xl border shadow-2xl text-left select-none relative z-10 ${
            isDarkMode 
              ? 'bg-[#180e25]/60 backdrop-blur-xl border-white/10 text-slate-100 shadow-[#0a0410]/50' 
              : 'bg-white/80 backdrop-blur-xl border-[#31184D]/15 text-slate-800 shadow-[#31184D]/5'
          }`}>
            
            <div className="flex flex-col md:flex-row gap-6 md:items-center justify-between">
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
                {/* Store Initials Avatar with custom gradient */}
                <div 
                  className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl flex items-center justify-center font-black text-white text-3xl shadow-xl flex-shrink-0 border border-white/15"
                  style={{ background: store.logoGradient }}
                >
                  {store.logoText}
                </div>

                <div className="flex flex-col">
                  <div className="flex flex-wrap items-center gap-2">
                    <h1 className="text-2xl sm:text-3xl font-black tracking-tight">{store.name}</h1>
                    <span className="bg-gradient-to-r from-brand-primary to-brand-primary-light text-white text-[10px] font-black px-2.5 py-0.5 rounded-md uppercase tracking-wider">
                      Partner Seller
                    </span>
                  </div>

                  <p className="text-xs text-slate-400 mt-1.5 max-w-xl leading-relaxed">
                    {store.description}
                  </p>

                  <div className="flex flex-wrap items-center gap-4 mt-3 text-xs text-slate-400">
                    <div className="flex items-center gap-1">
                      <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                      <span className="font-extrabold text-slate-200 dark:text-slate-100">{store.rating}</span>
                      <span>/ 5.0 Rating</span>
                    </div>
                    <span>•</span>
                    <span className="flex items-center gap-1 font-medium">
                      <MapPin className="w-3.5 h-3.5 text-slate-400" /> {store.location}
                    </span>
                    <span>•</span>
                    <span className="flex items-center gap-1 font-medium">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" /> Bergabung sejak {store.joinedYear}
                    </span>
                  </div>
                </div>
              </div>

              {/* Store Statistics Widget */}
              <div className={`p-4 rounded-2xl border flex items-center gap-6 self-start md:self-center ${
                isDarkMode ? 'bg-[#31184D]/15 border-white/5' : 'bg-slate-50 border-[#31184D]/8'
              }`}>
                <div className="text-center">
                  <span className="text-[10px] text-slate-400 block uppercase font-bold tracking-wider">Total Produk</span>
                  <span className="text-lg font-black text-brand-primary">{storeProducts.length}</span>
                </div>
                <div className="w-px h-8 bg-slate-500/20" />
                <div className="text-center">
                  <span className="text-[10px] text-slate-400 block uppercase font-bold tracking-wider">Ulasan</span>
                  <span className="text-lg font-black text-brand-primary-light">{store.reviewsCount}+</span>
                </div>
              </div>
            </div>

            {/* Store search bar integrated inside store banner */}
            <div className="mt-8 border-t border-slate-500/10 pt-6 max-w-xl">
              <form 
                onSubmit={(e) => e.preventDefault()} 
                className={`flex items-center gap-3 px-4 py-2.5 rounded-xl border transition-all ${
                  isDarkMode 
                    ? 'bg-[#31184D]/25 border-white/8 focus-within:border-brand-primary' 
                    : 'bg-white border-slate-300 focus-within:border-brand-primary'
                }`}
              >
                <Search className="w-4.5 h-4.5 text-slate-400" />
                <input 
                  type="text" 
                  placeholder={`Cari di dalam ${store.name}...`}
                  value={storeSearchQuery}
                  onChange={(e) => setStoreSearchQuery(e.target.value)}
                  className="bg-transparent border-none outline-none w-full text-xs sm:text-sm placeholder:text-slate-500 text-slate-200 dark:text-slate-100"
                />
                {storeSearchQuery && (
                  <X className="w-4 h-4 text-slate-400 hover:text-slate-200 cursor-pointer" onClick={() => setStoreSearchQuery('')} />
                )}
              </form>
            </div>

          </div>
        </div>
      </header>

      {/* 3. CORE SPLIT GRID (Filters & Products) */}
      <main className="max-w-7xl mx-auto px-4 md:px-8 grid grid-cols-1 lg:grid-cols-4 gap-8 items-start">
        
        {/* Mobile Filter Toggle Button */}
        <div className="lg:hidden w-full flex items-center justify-between p-3 rounded-xl border bg-[#31184D]/10 border-white/10 mb-2 text-left">
          <div className="flex flex-col gap-0.5">
            <span className="text-xs font-bold">Product Filters</span>
            <span className="text-[10px] text-slate-400">{filteredProducts.length} items matching</span>
          </div>
          <button 
            onClick={() => setMobileFilterOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-brand-primary text-white text-xs font-semibold cursor-pointer active:scale-95 transition-all"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" /> Filter
          </button>
        </div>

        {/* ================= LEFT SIDEBAR FILTER (25-30% on desktop) ================= */}
        <aside className="hidden lg:flex flex-col gap-6 p-6 rounded-2xl border bg-[#31184D]/10 border-white/5 text-left select-none sticky top-24 max-h-[80vh] overflow-y-auto scrollbar-thin">
          <div className="flex justify-between items-center border-b border-white/10 pb-3">
            <h3 className="font-extrabold text-base tracking-tight flex items-center gap-2">
              <Filter className="w-4 h-4 text-brand-primary" /> Filter Toko
            </h3>
            <button 
              onClick={handleClearFilters}
              className="text-[11px] font-bold text-brand-primary-light hover:underline cursor-pointer"
            >
              Hapus Semua
            </button>
          </div>

          {/* Sort By Option */}
          <div className="flex flex-col gap-2">
            <label className="text-xs font-black uppercase text-slate-400 tracking-wider flex items-center gap-1">
              <ArrowUpDown className="w-3 h-3" /> Urutkan
            </label>
            <select 
              value={sortBy} 
              onChange={(e) => setSortBy(e.target.value)}
              className={`w-full px-2 py-2 rounded-xl text-xs border outline-none cursor-pointer ${
                isDarkMode 
                  ? 'bg-slate-900 border-white/10 focus:border-brand-primary' 
                  : 'bg-white border-slate-300 focus:border-brand-primary'
              }`}
            >
              <option value="relevance">Relevansi</option>
              <option value="price-asc">Harga: Rendah ke Tinggi</option>
              <option value="price-desc">Harga: Tinggi ke Rendah</option>
              <option value="rating">Peringkat: Tinggi ke Rendah</option>
              <option value="alphabetical">Nama: A ke Z</option>
            </select>
          </div>

          {/* Category Filter Checkboxes */}
          {storeKategori.length > 0 && (
            <div className="flex flex-col gap-3">
              <label className="text-xs font-black uppercase text-slate-400 tracking-wider">Kategori</label>
              <div className="flex flex-col gap-2 max-h-40 overflow-y-auto pr-1">
                {storeKategori.map(cat => (
                  <label key={cat.id} className="flex items-center gap-2.5 text-xs text-slate-300 cursor-pointer hover:text-white transition-colors">
                    <input 
                      type="checkbox"
                      checked={selectedKategori.includes(cat.id)}
                      onChange={() => handleToggleCategory(cat.id)}
                      className="rounded border-white/20 text-brand-primary focus:ring-brand-primary w-4 h-4 bg-transparent cursor-pointer"
                    />
                    <span className="capitalize">{cat.label}</span>
                  </label>
                ))}
              </div>
            </div>
          )}

          {/* Rentang Harga Filter */}
          <div className="flex flex-col gap-3">
            <label className="text-xs font-black uppercase text-slate-400 tracking-wider">Rentang Harga (Rp)</label>
            <div className="flex items-center gap-2">
              <input 
                type="number" 
                placeholder="Min" 
                value={minPrice} 
                onChange={(e) => setMinPrice(e.target.value === '' ? '' : Number(e.target.value))}
                className={`w-full px-2 py-2 rounded-xl text-xs border outline-none text-center ${
                  isDarkMode ? 'bg-slate-900 border-white/10 text-white' : 'bg-white border-slate-300 text-slate-700'
                }`}
              />
              <span className="text-slate-400 text-xs">ke</span>
              <input 
                type="number" 
                placeholder="Max" 
                value={maxPrice} 
                onChange={(e) => setMaxPrice(e.target.value === '' ? '' : Number(e.target.value))}
                className={`w-full px-2 py-2 rounded-xl text-xs border outline-none text-center ${
                  isDarkMode ? 'bg-slate-900 border-white/10 text-white' : 'bg-white border-slate-300 text-slate-700'
                }`}
              />
            </div>
          </div>

          {/* Skor Peringkat Pilihion */}
          <div className="flex flex-col gap-2">
            <label className="text-xs font-black uppercase text-slate-400 tracking-wider">Skor Peringkat</label>
            <div className="flex flex-col gap-1">
              {[4.5, 4.0, 3.5].map(rating => (
                <button
                  key={rating}
                  onClick={() => setMinRating(minRating === rating ? null : rating)}
                  className={`flex items-center gap-2 p-2 rounded-xl text-xs text-left cursor-pointer transition-all ${
                    minRating === rating
                      ? 'bg-brand-primary/20 border border-brand-primary/40 text-white font-bold'
                      : isDarkMode
                        ? 'hover:bg-white/5 border border-transparent text-slate-300'
                        : 'hover:bg-slate-100 border border-transparent text-slate-600'
                  }`}
                >
                  <div className="flex items-center text-amber-400">
                    <Star className="w-3.5 h-3.5 fill-current" />
                  </div>
                  <span>{rating} & ke atas</span>
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* ================= RIGHT PRODUCT GRID RESULT (70-75% on desktop) ================= */}
        <section className="lg:col-span-3 w-full">
          {filteredProducts.length === 0 ? (
            <div className="py-20 text-center rounded-3xl border border-white/5 bg-[#31184D]/5 p-8 max-w-lg mx-auto flex flex-col items-center gap-4">
              <span className="text-5xl">📦</span>
              <h3 className="font-extrabold text-base">Produk Tidak Ditemukan</h3>
              <p className="text-xs text-slate-400">Try adjusting your filters, sorting methods, or typing a different search query.</p>
              <button 
                onClick={handleClearFilters}
                className="px-5 py-2.5 bg-brand-primary hover:bg-brand-primary-light text-white text-xs font-bold tracking-wider uppercase rounded-xl transition-all cursor-pointer shadow-md"
              >
                Atur Ulang Filter
              </button>
            </div>
          ) : (
            <motion.div 
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6"
            >
              {filteredProducts.map(product => (
                <motion.div 
                  key={product.id}
                  variants={cardVariants}
                  className={`rounded-2xl border p-4 flex flex-col gap-4 group transition-all duration-300 hover:-translate-y-1.5 text-left ${
                    isDarkMode 
                      ? 'bg-[#31184D]/10 hover:bg-[#31184D]/25 border-white/5 hover:border-brand-primary/30 hover:shadow-xl hover:shadow-brand-primary/10' 
                      : 'bg-white hover:bg-slate-50 border-[#31184D]/8 hover:border-brand-primary/30 hover:shadow-lg hover:shadow-[#31184D]/5'
                  }`}
                >
                  <Link to={`/product/${product.id}`} className="flex flex-col gap-4 flex-1 cursor-pointer">
                    {/* Aspect Product Image */}
                    <div 
                      className="w-full h-44 rounded-xl relative flex items-center justify-center overflow-hidden transition-transform duration-300 group-hover:scale-[1.02]"
                      style={{ background: product.colorGradient }}
                    >
                      <div className="absolute inset-0 bg-black/10 mix-blend-overlay" />
                      {product.tag && (
                        <span className="absolute top-2.5 left-2.5 bg-gradient-to-r from-brand-primary to-brand-primary-light text-white text-[9px] font-black px-2.5 py-1 rounded-full">
                          {product.tag}
                        </span>
                      )}
                      <span className="text-white/80 font-black text-2xl drop-shadow">VELVET</span>
                    </div>

                    {/* Product Details */}
                    <div className="flex flex-col gap-1">
                      <span className="text-[10px] text-brand-primary uppercase font-bold tracking-wider capitalize">{product.category}</span>
                      <h3 className="font-extrabold text-sm truncate group-hover:text-brand-primary transition-colors">{product.name}</h3>
                      <p className="text-[11px] text-slate-400 line-clamp-2 h-8 leading-normal mt-0.5">{product.description}</p>
                    </div>

                    {/* Price and Rating summary */}
                    <div className="flex items-center justify-between mt-auto pt-2 border-t border-slate-500/10 w-full">
                      <div className="flex items-center gap-1">
                        <Star className="w-3.5 h-3.5 fill-amber-400 stroke-amber-400" />
                        <span className="text-xs font-black">{product.rating}</span>
                      </div>
                      <span className="text-base font-black text-brand-primary">Rp {product.price.toLocaleString('id-ID')}</span>
                    </div>
                  </Link>

                  {/* Tambah ke Keranjang button */}
                  <button 
                    onClick={() => setQuickAddProduct(product)}
                    className="w-full py-2.5 rounded-xl bg-gradient-to-r from-brand-secondary to-brand-secondary-light hover:from-brand-secondary-dark hover:to-brand-secondary text-white text-xs font-semibold shadow-md active:scale-95 transition-all cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <ShoppingCart className="w-3.5 h-3.5" /> Tambah ke Keranjang
                  </button>
                </motion.div>
              ))}
            </motion.div>
          )}
        </section>
      </main>

      {/* ================= MOBILE BOTTOM-SHEET FILTER PANEL ================= */}
      <AnimatePresence>
        {mobileFilterOpen && (
          <div className="fixed inset-0 z-50 flex items-end justify-center lg:hidden">
            {/* Backdrop */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileFilterOpen(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-xs"
            />
            
            {/* Bottom Sheet Card */}
            <motion.div 
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 220 }}
              className={`w-full max-h-[85vh] overflow-y-auto rounded-t-3xl border-t p-5 text-left select-none relative z-10 ${
                isDarkMode 
                  ? 'bg-[#180e25]/95 backdrop-blur-xl border-white/10 text-slate-100 shadow-[#0a0410]/50' 
                  : 'bg-white/95 backdrop-blur-xl border-[#31184D]/15 text-slate-800 shadow-[#31184D]/10'
              }`}
            >
              <div className="flex justify-between items-center border-b border-slate-500/20 pb-3 mb-4">
                <h3 className="font-extrabold text-base flex items-center gap-1.5">
                  <Filter className="w-4 h-4 text-brand-primary" /> Filter Toko
                </h3>
                <div className="flex items-center gap-3">
                  <button 
                    onClick={handleClearFilters}
                    className="text-xs font-bold text-brand-primary-light hover:underline"
                  >
                    Reset
                  </button>
                  <button 
                    onClick={() => setMobileFilterOpen(false)}
                    className="p-1 text-slate-400 hover:text-white"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              <div className="flex flex-col gap-6">
                {/* Mobile Sort By */}
                <div className="flex flex-col gap-2">
                  <label className="text-xs font-black uppercase text-slate-400 tracking-wider flex items-center gap-1">
                    <ArrowUpDown className="w-3.5 h-3.5" /> Urutkan
                  </label>
                  <select 
                    value={sortBy} 
                    onChange={(e) => setSortBy(e.target.value)}
                    className={`w-full px-3 py-2.5 rounded-xl text-xs border outline-none ${
                      isDarkMode ? 'bg-slate-900 border-white/10' : 'bg-slate-100 border-slate-300'
                    }`}
                  >
                    <option value="relevance">Relevansi</option>
                    <option value="price-asc">Harga: Rendah ke Tinggi</option>
                    <option value="price-desc">Harga: Tinggi ke Rendah</option>
                    <option value="rating">Peringkat: Tinggi ke Rendah</option>
                    <option value="alphabetical">Nama: A ke Z</option>
                  </select>
                </div>

                {/* Mobile Category Filters */}
                {storeKategori.length > 0 && (
                  <div className="flex flex-col gap-3">
                    <label className="text-xs font-black uppercase text-slate-400 tracking-wider">Kategori</label>
                    <div className="flex flex-wrap gap-2">
                      {storeKategori.map(cat => {
                        const isPilihed = selectedKategori.includes(cat.id)
                        return (
                          <button
                            key={cat.id}
                            onClick={() => handleToggleCategory(cat.id)}
                            className={`px-3 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                              isPilihed
                                ? 'bg-brand-primary/20 border-brand-primary text-brand-primary-light'
                                : isDarkMode
                                  ? 'bg-slate-950/20 border-white/5 text-slate-400'
                                  : 'bg-slate-50 border-slate-300 text-slate-650'
                            }`}
                          >
                            {cat.label}
                          </button>
                        )
                      })}
                    </div>
                  </div>
                )}

                {/* Mobile Rentang Harga */}
                <div className="flex flex-col gap-3">
                  <label className="text-xs font-black uppercase text-slate-400 tracking-wider">Rentang Harga (Rp)</label>
                  <div className="flex items-center gap-2">
                    <input 
                      type="number" 
                      placeholder="Min" 
                      value={minPrice} 
                      onChange={(e) => setMinPrice(e.target.value === '' ? '' : Number(e.target.value))}
                      className={`w-full px-3 py-2 rounded-xl text-xs border outline-none text-center ${
                        isDarkMode ? 'bg-slate-900 border-white/10 text-white' : 'bg-slate-55 border-slate-300'
                      }`}
                    />
                    <span className="text-slate-400 text-xs">ke</span>
                    <input 
                      type="number" 
                      placeholder="Max" 
                      value={maxPrice} 
                      onChange={(e) => setMaxPrice(e.target.value === '' ? '' : Number(e.target.value))}
                      className={`w-full px-3 py-2 rounded-xl text-xs border outline-none text-center ${
                        isDarkMode ? 'bg-slate-900 border-white/10 text-white' : 'bg-slate-55 border-slate-300'
                      }`}
                    />
                  </div>
                </div>

                {/* Mobile Skor Peringkat */}
                <div className="flex flex-col gap-2">
                  <label className="text-xs font-black uppercase text-slate-400 tracking-wider">Skor Peringkat</label>
                  <div className="grid grid-cols-3 gap-2">
                    {[4.5, 4.0, 3.5].map(rating => {
                      const isPilihed = minRating === rating
                      return (
                        <button
                          key={rating}
                          onClick={() => setMinRating(minRating === rating ? null : rating)}
                          className={`flex items-center justify-center gap-1.5 p-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                            isPilihed
                              ? 'bg-brand-primary/20 border-brand-primary text-white'
                              : isDarkMode
                                ? 'bg-slate-950/20 border-white/5 text-slate-400'
                                : 'bg-slate-50 border-slate-305 text-slate-650'
                          }`}
                        >
                          <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                          <span>{rating}+</span>
                        </button>
                      )
                    })}
                  </div>
                </div>

                <button
                  onClick={() => setMobileFilterOpen(false)}
                  className="w-full py-3 bg-gradient-to-r from-brand-primary to-brand-primary-light hover:from-brand-primary-dark hover:to-brand-primary text-white font-bold text-xs uppercase rounded-xl tracking-wider shadow-lg shadow-brand-primary/20 mt-4 cursor-pointer"
                >
                  Terapkan Filter
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ================= LOGIN MODAL OVERLAY ================= */}
      <AnimatePresence>
        {isAuthModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsAuthModalOpen(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-xs"
            />
            
            {/* Modal Box */}
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className={`w-full max-w-md rounded-3xl border shadow-2xl relative z-10 p-6 sm:p-8 overflow-hidden ${
                isDarkMode 
                  ? 'bg-[#180e25]/95 backdrop-blur-xl border-white/10 text-slate-100 shadow-[#0a0410]/50' 
                  : 'bg-white/95 backdrop-blur-xl border-[#31184D]/15 text-slate-800 shadow-[#31184D]/10'
              }`}
            >
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold">Selamat Datang di Velvet</h3>
                <button onClick={() => setIsAuthModalOpen(false)} className="p-1 hover:text-brand-primary">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleMasukSubmit} className="flex flex-col gap-4 text-left">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold uppercase text-slate-400">Nama Pengguna / Email</label>
                  <input 
                    type="text" 
                    required value={usernameInput}
                    onChange={(e) => setUsernameInput(e.target.value)}
                    placeholder="john@example.com" 
                    className={`px-3 py-2 text-sm border outline-none rounded-xl ${
                      isDarkMode 
                        ? 'bg-slate-900 border-white/10 text-white focus:border-brand-primary' 
                        : 'bg-slate-50 border-slate-300 text-slate-800 focus:border-brand-primary'
                    }`}
                  />
                </div>
                <button 
                  type="submit" 
                  className="mt-2 py-2.5 rounded-xl bg-gradient-to-r from-brand-primary to-brand-primary-light text-white font-bold text-xs tracking-wider uppercase shadow-lg shadow-brand-primary/20 hover:shadow-brand-primary/30 transition-all cursor-pointer text-center"
                >
                  Masuk Aman
                </button>
              </form>

              <button 
                onClick={() => {
                  setIsLoggedIn(true)
                  setIsAuthModalOpen(false)
                }}
                className="w-full mt-3 py-2 rounded-xl border border-white/10 bg-brand-secondary/35 text-slate-300 hover:text-white text-[11px] font-bold transition-all cursor-pointer"
              >
                Masuk Demo Instan
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ================= CONFIGURATOR QUICK ADD MODAL ================= */}
      <QuickAddModal 
        product={quickAddProduct}
        isOpen={quickAddProduct !== null}
        onClose={() => setQuickAddProduct(null)}
        onAddToCart={handleAddToCart}
        isDarkMode={isDarkMode}
      />

    </div>
  )
}
