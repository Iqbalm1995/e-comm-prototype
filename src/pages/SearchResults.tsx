import { useState, useEffect, useMemo } from 'react'
import { Link, useSearchParams, useNavigate } from 'react-router-dom'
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
  ArrowUpDown
} from 'lucide-react'
import type { Product } from '../data/mockData'
import { 
  CATEGORIES, 
  ALL_PRODUCTS,
  getStoreForProduct
} from '../data/mockData'

interface CartItem {
  uniqueKey: string
  product: Product
  quantity: number
  selectedOptions?: PilihedOptionSummary[]
}

export default function SearchResults() {
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  
  // Extract initial query and category from URL search parameters
  const queryParam = searchParams.get('q') || ''
  const categoryParam = searchParams.get('category') || ''
  
  // Local state
  const [searchQuery, setSearchQuery] = useState(queryParam)
  const [isDarkMode, setIsDarkMode] = useState(true)
  const [isScrolled, setIsScrolled] = useState(false)
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false)
  const [quickAddProduct, setQuickAddProduct] = useState<Product | null>(null)
  
  // Filter states (initialized from URL if present)
  const [selectedKategori, setPilihedKategori] = useState<string[]>(
    categoryParam ? [categoryParam] : []
  )
  const [minPrice, setMinPrice] = useState<number | ''>('')
  const [maxPrice, setMaxPrice] = useState<number | ''>('')
  const [minRating, setMinRating] = useState<number | null>(null)
  const [sortBy, setSortBy] = useState<string>('relevance')
  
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

  // Sync state if query in URL changes
  useEffect(() => {
    setSearchQuery(queryParam)
  }, [queryParam])

  // Sync selected categories if categoryParam in URL changes
  useEffect(() => {
    if (categoryParam) {
      setPilihedKategori([categoryParam])
    } else {
      setPilihedKategori([])
    }
  }, [categoryParam])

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

  // Category selection handler
  const handleToggleCategory = (catId: string) => {
    setPilihedKategori(prev => {
      const next = prev.includes(catId) 
        ? prev.filter(c => c !== catId) 
        : [...prev, catId]
      
      // Sync with URL parameters
      const newParams = new URLSearchParams(searchParams)
      if (next.length === 1) {
        newParams.set('category', next[0])
      } else {
        newParams.delete('category')
      }
      setSearchParams(newParams)
      return next
    })
  }

  // Handle Submit Search
  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const newParams = new URLSearchParams(searchParams)
    if (searchQuery.trim()) {
      newParams.set('q', searchQuery.trim())
    } else {
      newParams.delete('q')
    }
    setSearchParams(newParams)
  }

  // Clear all filter settings
  const handleClearFilters = () => {
    setPilihedKategori([])
    setMinPrice('')
    setMaxPrice('')
    setMinRating(null)
    setSortBy('relevance')
    
    // Clear URL params
    const newParams = new URLSearchParams(searchParams)
    newParams.delete('category')
    setSearchParams(newParams)
  }

  // Filter and sort the complete product array
  const filteredProducts = useMemo(() => {
    // 1. Filter by search query
    let results = ALL_PRODUCTS.filter(product => {
      const query = queryParam.trim().toLowerCase()
      if (!query) return true
      return (
        product.name.toLowerCase().includes(query) || 
        product.category.toLowerCase().includes(query) ||
        product.description.toLowerCase().includes(query)
      )
    })

    // 2. Filter by categories
    if (selectedKategori.length > 0) {
      results = results.filter(product => selectedKategori.includes(product.category))
    }

    // 3. Filter by price bounds
    if (minPrice !== '') {
      results = results.filter(product => product.price >= minPrice)
    }
    if (maxPrice !== '') {
      results = results.filter(product => product.price <= maxPrice)
    }

    // 4. Filter by ratings
    if (minRating !== null) {
      results = results.filter(product => product.rating >= minRating)
    }

    // 5. Sort final results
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
  }, [queryParam, selectedKategori, minPrice, maxPrice, minRating, sortBy])

  // Framer Motion Animation Options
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
              className="text-xs font-bold uppercase tracking-wider text-slate-400 hover:text-brand-primary flex items-center gap-1 transition-colors"
            >
              <ChevronLeft className="w-4 h-4" /> Back to Shop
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

            {/* Profile tools */}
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
                        className={`absolute right-0 mt-3 w-52 rounded-2xl border shadow-2xl z-50 p-4 text-center ${
                          isDarkMode 
                            ? 'bg-[#180e25]/95 backdrop-blur-xl border-white/10 text-slate-100' 
                            : 'bg-white/95 backdrop-blur-xl border-[#31184D]/15 text-slate-800'
                        }`}
                      >
                        <h4 className="font-bold text-sm">John Doe</h4>
                        <div className="border-t border-slate-500/10 mt-3 pt-3 flex flex-col gap-1 text-left text-xs mb-2">
                          <Link to="/transactions" className="p-1.5 rounded-lg hover:bg-brand-primary/10 transition-colors">Riwayat Transaksi</Link>
                        </div>
                        <button 
                          onClick={() => {
                            setIsLoggedIn(false)
                            setIsProfileOpen(false)
                          }}
                          className="mt-2 w-full text-center py-1.5 rounded-lg bg-brand-rose/15 text-brand-rose text-xs font-bold cursor-pointer hover:bg-brand-rose/25"
                        >
                          Keluar
                        </button>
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

      {/* 2. TOP HEADER WITH LARGE SEARCH BAR */}
      <header className="relative pt-32 pb-8 px-4 md:px-8 max-w-7xl mx-auto flex flex-col items-center justify-center text-center gap-4">
        {/* Soft blur backgrounds */}
        <div className="absolute top-20 left-1/2 -translate-x-1/2 w-[70%] h-36 bg-gradient-to-r from-brand-primary/10 via-brand-secondary/5 to-brand-primary-light/5 blur-[80px] rounded-full pointer-events-none -z-10" />

        <div className="w-full max-w-2xl">
          <form onSubmit={handleSearchSubmit} className="relative w-full">
            <div className={`flex items-center gap-3 px-4 py-3 rounded-2xl border transition-all ${
              isDarkMode 
                ? 'bg-[#31184D]/15 border-white/8 focus-within:border-brand-primary focus-within:ring-4 focus-within:ring-brand-primary/10 shadow-2xl shadow-[#31184D]/5' 
                : 'bg-white border-[#31184D]/10 focus-within:border-brand-primary focus-within:ring-4 focus-within:ring-brand-primary/5 shadow-xl'
            }`}>
              <Search className="w-5 h-5 text-slate-400" />
              <input 
                type="text" 
                placeholder="Cari produk..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-transparent border-none outline-none w-full text-sm sm:text-base placeholder:text-slate-500"
              />
              {searchQuery && (
                <X className="w-5 h-5 text-slate-400 hover:text-slate-200 cursor-pointer" onClick={() => setSearchQuery('')} />
              )}
            </div>
          </form>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2 mt-2 text-xs sm:text-sm text-slate-400">
          <span>Hasil pencarian untuk:</span>
          {categoryParam ? (
            <>
              <span className="font-bold text-brand-primary">
                Category "{CATEGORIES.find(c => c.id === categoryParam)?.label || categoryParam}"
              </span>
              {queryParam && (
                <>
                  <span className="text-slate-500">with query</span>
                  <span className="font-bold text-brand-primary">"{queryParam}"</span>
                </>
              )}
            </>
          ) : (
            <span className="font-bold text-brand-primary">"{queryParam || 'All'}"</span>
          )}
          <span className="mx-1">•</span>
          <span className="font-semibold text-slate-200 dark:text-slate-300">{filteredProducts.length} items ditemukan</span>
        </div>
      </header>

      {/* 3. CORE CONTENT SPLIT (Left Sidebar Filter & Right Grid) */}
      <main className="max-w-7xl mx-auto px-4 md:px-8 grid grid-cols-1 lg:grid-cols-4 gap-8 items-start mt-6">
        
        {/* Mobile Filter Toggle Button */}
        <div className="lg:hidden w-full flex items-center justify-between p-3 rounded-xl border bg-[#31184D]/10 border-white/10 mb-2">
          <span className="text-xs font-bold text-slate-300">Saring Hasil Pencarian</span>
          <button 
            onClick={() => setIsMobileFilterOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-brand-primary text-white text-xs font-semibold cursor-pointer active:scale-95 transition-all"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" /> Filter
          </button>
        </div>

        {/* ================= LEFT SIDEBAR FILTER (25-30% on desktop) ================= */}
        <aside className="hidden lg:flex flex-col gap-6 p-6 rounded-2xl border bg-[#31184D]/10 border-white/5 text-left select-none sticky top-24 max-h-[80vh] overflow-y-auto scrollbar-thin">
          <div className="flex justify-between items-center border-b border-white/10 pb-3">
            <h3 className="font-extrabold text-base tracking-tight flex items-center gap-2">
              <Filter className="w-4 h-4 text-brand-primary" /> Opsi Filter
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
          <div className="flex flex-col gap-3">
            <label className="text-xs font-black uppercase text-slate-400 tracking-wider">Kategori</label>
            <div className="flex flex-col gap-2 max-h-40 overflow-y-auto pr-1">
              {CATEGORIES.filter(c => c.id !== 'all').map(cat => (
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
                  isDarkMode ? 'bg-slate-900 border-white/10' : 'bg-white border-slate-300'
                }`}
              />
              <span className="text-slate-400 text-xs">ke</span>
              <input 
                type="number" 
                placeholder="Max" 
                value={maxPrice} 
                onChange={(e) => setMaxPrice(e.target.value === '' ? '' : Number(e.target.value))}
                className={`w-full px-2 py-2 rounded-xl text-xs border outline-none text-center ${
                  isDarkMode ? 'bg-slate-900 border-white/10' : 'bg-white border-slate-300'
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
        <section className="lg:col-span-3">
          {filteredProducts.length === 0 ? (
            <div className="py-20 text-center rounded-3xl border border-white/5 bg-[#31184D]/5 p-8 max-w-lg mx-auto flex flex-col items-center gap-4">
              <span className="text-5xl">🔍</span>
              <h3 className="text-lg font-extrabold">Produk tidak ditemukan</h3>
              <p className="text-xs text-slate-400 max-w-sm leading-relaxed">
                Kami tidak dapat menemukan produk yang cocok dengan kata kunci atau filter Anda. Coba hapus filter atau masukkan kata kunci umum.
              </p>
              <button 
                onClick={handleClearFilters}
                className="mt-2 px-6 py-2 rounded-xl bg-brand-primary hover:bg-brand-primary-dark text-white font-semibold text-xs active:scale-95 transition-all cursor-pointer"
              >
                Atur Ulang Semua Filter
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
                  className={`rounded-2xl border p-4 flex flex-col gap-4 group transition-all duration-300 hover:-translate-y-1.5 ${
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
                      <h3 className="font-extrabold text-sm truncate group-hover:text-brand-primary transition-colors">{product.name}</h3>
                      <p className="text-[11px] text-slate-400 line-clamp-2 h-8 leading-normal mt-0.5">{product.description}</p>
                    </div>

                    {/* Rating & Price */}
                    <div className="flex items-center justify-between mt-auto">
                      <div className="flex items-center gap-1">
                        <Star className="w-3.5 h-3.5 fill-amber-400 stroke-amber-400" />
                        <span className="text-xs font-black">{product.rating}</span>
                        <span className="text-[10px] text-slate-500">({product.reviewsCount})</span>
                      </div>
                      <span className="text-base font-black text-brand-primary">Rp {product.price.toLocaleString('id-ID')}</span>
                    </div>
                  </Link>

                  {/* Cart Action Button */}
                  <button 
                    onClick={() => setQuickAddProduct(product)}
                    className="mt-2 w-full py-2.5 rounded-xl bg-gradient-to-r from-brand-secondary to-brand-secondary-light hover:from-brand-secondary-dark hover:to-brand-secondary text-white text-xs font-semibold shadow-md active:scale-95 transition-all cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <ShoppingCart className="w-3.5 h-3.5" /> Tambah ke Keranjang
                  </button>
                </motion.div>
              ))}
            </motion.div>
          )}
        </section>
      </main>

      {/* ================= MOBILE FILTER DRAWER OVERLAY ================= */}
      <AnimatePresence>
        {isMobileFilterOpen && (
          <div className="fixed inset-0 z-50 flex justify-end">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMobileFilterOpen(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-xs"
            />
            
            <motion.div 
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className={`relative w-80 h-full p-6 shadow-2xl overflow-y-auto flex flex-col gap-6 text-left ${
                isDarkMode ? 'bg-[#180e25] text-slate-200' : 'bg-white text-slate-800'
              }`}
            >
              <div className="flex justify-between items-center border-b border-slate-500/20 pb-3">
                <h3 className="font-extrabold text-base flex items-center gap-2">
                  <SlidersHorizontal className="w-4 h-4" /> Filter
                </h3>
                <button onClick={() => setIsMobileFilterOpen(false)} className="p-1 hover:text-brand-primary">
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Sort By */}
              <div className="flex flex-col gap-2">
                <label className="text-xs font-black uppercase text-slate-400 tracking-wider">Urutkan</label>
                <select 
                  value={sortBy} 
                  onChange={(e) => setSortBy(e.target.value)}
                  className={`w-full px-2 py-2.5 rounded-xl text-xs border outline-none cursor-pointer ${
                    isDarkMode ? 'bg-slate-900 border-white/10' : 'bg-slate-50 border-slate-300'
                  }`}
                >
                  <option value="relevance">Relevansi</option>
                  <option value="price-asc">Harga: Rendah ke Tinggi</option>
                  <option value="price-desc">Harga: Tinggi ke Rendah</option>
                  <option value="rating">Peringkat: Tinggi ke Rendah</option>
                  <option value="alphabetical">Nama: A ke Z</option>
                </select>
              </div>

              {/* Kategori */}
              <div className="flex flex-col gap-3">
                <label className="text-xs font-black uppercase text-slate-400 tracking-wider">Kategori</label>
                <div className="flex flex-col gap-2">
                  {CATEGORIES.filter(c => c.id !== 'all').map(cat => (
                    <label key={cat.id} className="flex items-center gap-2 text-xs cursor-pointer">
                      <input 
                        type="checkbox"
                        checked={selectedKategori.includes(cat.id)}
                        onChange={() => handleToggleCategory(cat.id)}
                        className="rounded text-brand-primary focus:ring-brand-primary w-4 h-4 bg-transparent cursor-pointer"
                      />
                      <span className="capitalize">{cat.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Price Bounds */}
              <div className="flex flex-col gap-3">
                <label className="text-xs font-black uppercase text-slate-400 tracking-wider">Rentang Harga (Rp)</label>
                <div className="flex items-center gap-2">
                  <input 
                    type="number" 
                    placeholder="Min" 
                    value={minPrice} 
                    onChange={(e) => setMinPrice(e.target.value === '' ? '' : Number(e.target.value))}
                    className={`w-full px-2 py-2.5 rounded-xl text-xs border outline-none text-center ${
                      isDarkMode ? 'bg-slate-900 border-white/10' : 'bg-slate-50 border-slate-300'
                    }`}
                  />
                  <span className="text-xs">ke</span>
                  <input 
                    type="number" 
                    placeholder="Max" 
                    value={maxPrice} 
                    onChange={(e) => setMaxPrice(e.target.value === '' ? '' : Number(e.target.value))}
                    className={`w-full px-2 py-2.5 rounded-xl text-xs border outline-none text-center ${
                      isDarkMode ? 'bg-slate-900 border-white/10' : 'bg-slate-50 border-slate-300'
                    }`}
                  />
                </div>
              </div>

              {/* Ratings */}
              <div className="flex flex-col gap-2">
                <label className="text-xs font-black uppercase text-slate-400 tracking-wider">Skor Peringkat</label>
                <div className="flex flex-col gap-1">
                  {[4.5, 4.0, 3.5].map(rating => (
                    <button
                      key={rating}
                      onClick={() => setMinRating(minRating === rating ? null : rating)}
                      className={`flex items-center gap-2 p-2.5 rounded-xl text-xs text-left cursor-pointer transition-all ${
                        minRating === rating
                          ? 'bg-brand-primary/20 border border-brand-primary/45 text-white font-bold'
                          : isDarkMode ? 'bg-slate-900 border border-transparent' : 'bg-slate-50 border border-transparent'
                      }`}
                    >
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                      <span>{rating} & ke atas</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col gap-2 mt-auto pt-6 border-t border-slate-500/20">
                <button 
                  onClick={handleClearFilters}
                  className="w-full py-2.5 rounded-xl border border-brand-primary text-brand-primary font-bold text-xs cursor-pointer text-center hover:bg-brand-primary/10"
                >
                  Hapus Filter
                </button>
                <button 
                  onClick={() => setIsMobileFilterOpen(false)}
                  className="w-full py-2.5 rounded-xl bg-gradient-to-r from-brand-primary to-brand-primary-light text-white font-bold text-xs cursor-pointer text-center shadow-lg"
                >
                  Terapkan Filter
                </button>
              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ================= LOGIN MODAL ================= */}
      <AnimatePresence>
        {isAuthModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsAuthModalOpen(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-xs animate-fade-in"
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className={`w-full max-w-md rounded-3xl border shadow-2xl relative z-10 p-6 sm:p-8 ${
                isDarkMode 
                  ? 'bg-[#180e25]/95 backdrop-blur-xl border-white/10 text-slate-100' 
                  : 'bg-white/95 backdrop-blur-xl border-[#31184D]/15 text-slate-800'
              }`}
            >
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold">Selamat Datang di Velvet</h3>
                <button onClick={() => setIsAuthModalOpen(false)} className="p-1 hover:text-brand-primary">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <form 
                onSubmit={(e) => {
                  e.preventDefault()
                  if (usernameInput.trim()) {
                    setIsLoggedIn(true)
                    setIsAuthModalOpen(false)
                    setUsernameInput('')
                  }
                }}
                className="flex flex-col gap-4 text-left"
              >
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold uppercase text-slate-400">Username</label>
                  <input 
                    type="text" 
                    required value={usernameInput}
                    onChange={(e) => setUsernameInput(e.target.value)}
                    placeholder="john@example.com" 
                    className={`px-3 py-2 text-sm border outline-none rounded-xl ${
                      isDarkMode ? 'bg-slate-900 border-white/10' : 'bg-slate-50 border-slate-300'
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
