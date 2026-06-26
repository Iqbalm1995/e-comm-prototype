import { useState, useEffect, useMemo } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  ShoppingCart, 
  User, 
  Sun, 
  Moon, 
  Star, 
  X, 
  ChevronLeft, 
  Plus, 
  Minus, 
  Trash2,
  ShoppingBag,
  ThumbsUp
} from 'lucide-react'
import type { Product, Review } from '../data/mockData'
import { CATEGORIES, ALL_PRODUCTS, getStoreForProduct } from '../data/mockData'

interface PilihedOptionSummary {
  groupName: string
  itemName: string
  priceModifier: number
}

interface CartItem {
  uniqueKey: string
  product: Product
  quantity: number
  selectedOptions: PilihedOptionSummary[]
}

export default function ProductDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  
  // Find product in database
  const product = useMemo(() => {
    return ALL_PRODUCTS.find(p => p.id === id)
  }, [id])

  // If product not ditemukan, fallback handles it
  
  // Theme and UI state
  const [isDarkMode, setIsDarkMode] = useState(true)
  const [isScrolled, setIsScrolled] = useState(false)
  const [cart, setCart] = useState<CartItem[]>([])
  const [isCartOpen, setIsCartOpen] = useState(false)
  
  // Auth state
  const [isLoggedIn, setIsLoggedIn] = useState(() => {
    return localStorage.getItem('velvet_logged_in') === 'true'
  })

  useEffect(() => {
    localStorage.setItem('velvet_logged_in', isLoggedIn ? 'true' : 'false')
  }, [isLoggedIn])

  const [isProfileOpen, setIsProfileOpen] = useState(false)
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false)
  const [usernameInput, setUsernameInput] = useState('')
  
  // Product Detail Pilihion States
  const [quantity, setQuantity] = useState(1)
  
  // Thing variant selections: key is group name, value is option name
  const [selectedVariants, setPilihedVariants] = useState<Record<string, string>>({})
  
  // Food & drink selections: key is option group name, value is array of selected option names
  const [selectedFoodOptions, setPilihedFoodOptions] = useState<Record<string, string[]>>({})
  
  // Local Ulasan State (allows adding comments live)
  const [reviewsList, setUlasanList] = useState<Review[]>([])
  const [newComment, setNewComment] = useState('')
  const [newRating, setNewRating] = useState(5)
  const [newUsername, setNewUsername] = useState('')
  const [reviewSuccessMsg, setReviewSuccessMsg] = useState(false)

  // Sync scroll for Liquid Glass Navbar
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20)
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  // Sync Cart with localStorage
  useEffect(() => {
    const savedCart = localStorage.getItem('velvet_cart')
    if (savedCart) {
      try {
        setCart(JSON.parse(savedCart))
      } catch (e) {
        console.error('Error loading cart:', e)
      }
    }
  }, [])

  const saveCartToStorage = (newCart: CartItem[]) => {
    setCart(newCart)
    localStorage.setItem('velvet_cart', JSON.stringify(newCart))
  }

  // Initialize selections when product changes
  useEffect(() => {
    if (!product) return
    
    // Set reviews list
    setUlasanList(product.comments || [])
    setQuantity(1)
    setReviewSuccessMsg(false)
    setNewComment('')
    setNewUsername('')
    
    if (product.productType === 'food_drink' && product.foodOptions) {
      const initialFood: Record<string, string[]> = {}
      product.foodOptions.forEach(opt => {
        if (opt.required && opt.items.length > 0) {
          initialFood[opt.name] = [opt.items[0].name]
        } else {
          initialFood[opt.name] = []
        }
      })
      setPilihedFoodOptions(initialFood)
      setPilihedVariants({})
    } else {
      // Default to "thing" style variants
      const initialVariants: Record<string, string> = {}
      if (product.variants) {
        product.variants.forEach(v => {
          if (v.options.length > 0) {
            initialVariants[v.name] = v.options[0].name
          }
        })
      }
      setPilihedVariants(initialVariants)
      setPilihedFoodOptions({})
    }
  }, [product])

  // Summarize chosen configurations
  const activePilihedOptions = useMemo((): PilihedOptionSummary[] => {
    if (!product) return []
    const summaries: PilihedOptionSummary[] = []
    
    if (product.productType === 'food_drink' && product.foodOptions) {
      // Collect Food & Drink Surcharges
      Object.entries(selectedFoodOptions).forEach(([groupName, selections]) => {
        const group = product.foodOptions?.find(g => g.name === groupName)
        if (!group) return
        
        selections.forEach(selNama => {
          const item = group.items.find(i => i.name === selNama)
          if (item) {
            summaries.push({
              groupName,
              itemName: selNama,
              priceModifier: item.priceModifier || 0
            })
          }
        })
      })
    } else if (product.variants) {
      // Collect Thing Variant Surcharges
      Object.entries(selectedVariants).forEach(([groupName, selectedValue]) => {
        const variantGroup = product.variants?.find(v => v.name === groupName)
        if (!variantGroup) return
        
        const option = variantGroup.options.find(opt => opt.name === selectedValue)
        if (option) {
          summaries.push({
            groupName,
            itemName: selectedValue,
            priceModifier: option.priceModifier || 0
          })
        }
      })
    }
    
    return summaries
  }, [product, selectedVariants, selectedFoodOptions])

  // Dynamically calculate final per-item price
  const basePrice = product?.price || 0
  const surchargesSum = useMemo(() => {
    return activePilihedOptions.reduce((sum, item) => sum + item.priceModifier, 0)
  }, [activePilihedOptions])
  
  const finalSingleItemPrice = basePrice + surchargesSum
  const finalTotalPrice = finalSingleItemPrice * quantity

  // Cart operations
  const handleAddToCart = () => {
    if (!product) return
    
    // Generate a unique configuration key
    const sortedOptionsKey = [...activePilihedOptions]
      .sort((a, b) => a.groupName.localeCompare(b.groupName) || a.itemName.localeCompare(b.itemName))
      .map(o => `${o.groupName}:${o.itemName}`)
      .join('|')
      
    const uniqueKey = `${product.id}-${sortedOptionsKey}`
    
    const newCart = [...cart]
    const existingIndex = newCart.findIndex(item => item.uniqueKey === uniqueKey)
    
    if (existingIndex >= 0) {
      newCart[existingIndex].quantity += quantity
    } else {
      newCart.push({
        uniqueKey,
        product,
        quantity,
        selectedOptions: activePilihedOptions
      })
    }
    
    saveCartToStorage(newCart)
    setIsCartOpen(true)
  }

  const updateCartQuantity = (uniqueKey: string, delta: number) => {
    const newCart = cart.map(item => {
      if (item.uniqueKey === uniqueKey) {
        const newQty = item.quantity + delta
        return newQty > 0 ? { ...item, quantity: newQty } : null
      }
      return item
    }).filter((item): item is CartItem => item !== null)
    
    saveCartToStorage(newCart)
  }

  const removeFromCart = (uniqueKey: string) => {
    const newCart = cart.filter(item => item.uniqueKey !== uniqueKey)
    saveCartToStorage(newCart)
  }

  const cartTotal = useMemo(() => {
    return cart.reduce((total, item) => {
      const itemSurcharge = item.selectedOptions.reduce((s, o) => s + o.priceModifier, 0)
      return total + ((item.product.price + itemSurcharge) * item.quantity)
    }, 0)
  }, [cart])

  const cartCount = useMemo(() => {
    return cart.reduce((sum, item) => sum + item.quantity, 0)
  }, [cart])

  // Food & drink toggling selection
  const handlePilihFoodOption = (groupName: string, itemName: string, maxSelections: number) => {
    setPilihedFoodOptions(prev => {
      const current = prev[groupName] || []
      
      // If single selection (maxSelections === 1)
      if (maxSelections === 1) {
        return {
          ...prev,
          [groupName]: [itemName]
        }
      }
      
      // If multi-selection
      if (current.includes(itemName)) {
        return {
          ...prev,
          [groupName]: current.filter(x => x !== itemName)
        }
      }
      
      if (current.length < maxSelections) {
        return {
          ...prev,
          [groupName]: [...current, itemName]
        }
      }
      
      return prev
    })
  }

  // Handle Review Submission
  const handleAddReview = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newComment.trim() || !newUsername.trim()) return
    
    const newReview: Review = {
      id: `rev-local-${Date.now()}`,
      username: newUsername.trim(),
      rating: newRating,
      date: new Date().toISOString().split('T')[0],
      comment: newComment.trim(),
      avatarColor: ['#FF1774', '#31184D', '#8b5cf6', '#14b8a6', '#f43f5e'][Math.floor(Math.random() * 5)]
    }
    
    const updatedUlasan = [newReview, ...reviewsList]
    setUlasanList(updatedUlasan)
    
    setNewComment('')
    setNewUsername('')
    setReviewSuccessMsg(true)
    setTimeout(() => setReviewSuccessMsg(false), 3000)
  }

  // Related products recommendation
  const relatedProducts = useMemo(() => {
    if (!product) return []
    return ALL_PRODUCTS
      .filter(p => p.category === product.category && p.id !== product.id)
      .slice(0, 4)
  }, [product])

  if (!product) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-[#0a0410] text-[#f1e9f6] p-4">
        <div className="max-w-md text-center p-8 rounded-3xl border border-white/5 bg-[#31184D]/10">
          <span className="text-6xl mb-4 block">🔍</span>
          <h2 className="text-xl font-bold mb-2">Product Not Found</h2>
          <p className="text-xs text-slate-400 mb-6">The catalog item you are looking for might have been moved or removed.</p>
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
              className="text-xs font-bold uppercase tracking-wider text-slate-400 hover:text-brand-primary flex items-center gap-1 transition-colors"
            >
              <ChevronLeft className="w-4 h-4" /> Shop Catalog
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
                        <div className="max-h-64 overflow-y-auto py-2 flex flex-col gap-3">
                          {cart.map(item => {
                            const surcharge = item.selectedOptions.reduce((s, o) => s + o.priceModifier, 0)
                            const singleItemCost = item.product.price + surcharge
                            return (
                              <div key={item.uniqueKey} className="flex gap-3 items-start justify-between border-b border-slate-500/10 pb-2">
                                <div className="w-10 h-10 rounded-lg flex-shrink-0 mt-0.5" style={{ background: item.product.colorGradient }} />
                                <div className="flex-1 min-w-0">
                                  <h4 className="text-xs font-bold truncate">{item.product.name}</h4>
                                  {item.selectedOptions.length > 0 && (
                                    <div className="flex flex-wrap gap-1 mt-0.5">
                                      {item.selectedOptions.map((o, idx) => (
                                        <span key={idx} className="text-[9px] bg-brand-primary/10 text-brand-primary-light px-1.5 py-0.5 rounded-md">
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

      {/* 2. MAIN DETAIL LAYOUT */}
      <main className="max-w-6xl mx-auto px-4 md:px-8 pt-36 grid grid-cols-1 md:grid-cols-2 gap-10 items-start">
        
        {/* LEFT COLUMN: VISUAL GRADIENT PRODUCT SHOWCASE */}
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ type: 'spring', stiffness: 100 }}
          className="w-full flex flex-col gap-4"
        >
          <div 
            className="w-full h-80 sm:h-96 md:h-[450px] rounded-3xl relative flex items-center justify-center overflow-hidden shadow-2xl border border-white/10 group select-none"
            style={{ background: product.colorGradient }}
          >
            {/* Blurry glow */}
            <div className="absolute inset-0 bg-black/10 mix-blend-overlay" />
            <div className="absolute top-6 left-6 flex flex-col items-start gap-2">
              <span className="bg-white/20 backdrop-blur-md text-white text-xs font-black px-3.5 py-1.5 rounded-full uppercase tracking-wider">
                {product.category}
              </span>
              {product.tag && (
                <span className="bg-gradient-to-r from-brand-primary to-brand-primary-light text-white text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-wide">
                  {product.tag}
                </span>
              )}
            </div>
            
            <h1 className="text-white/80 font-black text-5xl tracking-widest drop-shadow-2xl group-hover:scale-105 transition-transform duration-500">
              VELVET
            </h1>
            
            {/* Floating geometric overlay element */}
            <div className="absolute bottom-6 right-6 w-16 h-16 rounded-full border border-white/20 bg-white/5 backdrop-blur-md flex items-center justify-center shadow-lg animate-bounce duration-3000">
              <ShoppingBag className="w-6 h-6 text-white/70" />
            </div>
          </div>
          
          {/* Quick Info Badges */}
          <div className="grid grid-cols-3 gap-3">
            <div className={`p-3 rounded-2xl border text-center ${isDarkMode ? 'bg-[#31184D]/10 border-white/5' : 'bg-white border-[#31184D]/8'}`}>
              <span className="text-[10px] text-slate-400 block uppercase font-black">Skor Peringkat</span>
              <div className="flex items-center justify-center gap-1 mt-1">
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                <span className="text-xs font-black">{product.rating}</span>
              </div>
            </div>
            <div className={`p-3 rounded-2xl border text-center ${isDarkMode ? 'bg-[#31184D]/10 border-white/5' : 'bg-white border-[#31184D]/8'}`}>
              <span className="text-[10px] text-slate-400 block uppercase font-black">Popularitas</span>
              <span className="text-xs font-black mt-1 block text-brand-primary">
                {product.soldCount ? `${product.soldCount}+ Sold` : `${product.reviewsCount * 4 + 10}+ Sold`}
              </span>
            </div>
            <div className={`p-3 rounded-2xl border text-center ${isDarkMode ? 'bg-[#31184D]/10 border-white/5' : 'bg-white border-[#31184D]/8'}`}>
              <span className="text-[10px] text-slate-400 block uppercase font-black">Pengiriman</span>
              <span className="text-xs font-black mt-1 block text-slate-300 dark:text-slate-200">Ekspres</span>
            </div>
          </div>
        </motion.div>

        {/* RIGHT COLUMN: CONFIGURATOR AND SHOP DETAILS */}
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ type: 'spring', stiffness: 100 }}
          className="flex flex-col gap-6 text-left"
        >
          {/* Header Info */}
          <div className="flex flex-col gap-1.5">
            <span className="text-xs text-brand-primary uppercase font-black tracking-widest">
              {CATEGORIES.find(c => c.id === product.category)?.label || product.category}
            </span>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight">{product.name}</h2>
            
            <div className="flex flex-wrap items-center gap-3 mt-1 text-xs text-slate-400">
              <div className="flex items-center text-amber-400">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star 
                    key={star} 
                    className={`w-3.5 h-3.5 ${star <= Math.round(product.rating) ? 'fill-current' : 'opacity-30'}`} 
                  />
                ))}
              </div>
              <span className="font-bold text-slate-300 dark:text-slate-200">{product.rating} / 5</span>
              <span>•</span>
              <a href="#reviews" className="hover:text-brand-primary transition-colors hover:underline font-semibold">
                {reviewsList.length} Ulasan Pelanggan
              </a>
              <span>•</span>
              <span className="font-semibold bg-brand-primary/10 text-brand-primary px-2.5 py-0.5 rounded-full text-[10px]">
                Total Terjual: {product.soldCount || 250} items
              </span>
            </div>
          </div>

          {/* Pricing Block */}
          <div className="flex items-baseline gap-3 py-2 border-y border-slate-500/10">
            <span className="text-3xl font-black text-brand-primary">Rp {finalSingleItemPrice.toLocaleString('id-ID')}</span>
            {product.originalPrice && (
              <span className="text-sm font-semibold line-through text-slate-500">
                Rp {(product.originalPrice + surchargesSum).toLocaleString('id-ID')}
              </span>
            )}
            {product.originalPrice && (
              <span className="text-xs font-bold text-emerald-500 bg-emerald-500/10 px-2 py-0.5 rounded-md">
                Hemat Rp {(product.originalPrice - product.price).toLocaleString('id-ID')}
              </span>
            )}
          </div>

          {/* Product Description */}
          <div className="flex flex-col gap-1">
            <h4 className="text-xs font-black uppercase text-slate-400 tracking-wider">Deskripsi Produk</h4>
            <p className="text-xs sm:text-sm text-slate-300 dark:text-slate-300 leading-relaxed">
              {product.description}
            </p>
          </div>

          {/* Store Info Card */}
          {(() => {
            const store = getStoreForProduct(product)
            return (
              <div className={`p-4 rounded-2xl border flex flex-col gap-3 transition-all ${
                isDarkMode 
                  ? 'bg-[#31184D]/15 border-white/5 text-slate-100' 
                  : 'bg-white border-[#31184D]/8 text-slate-800'
              }`}>
                <div className="flex items-center justify-between gap-3">
                  <Link to={`/store/${store.id}`} className="flex items-center gap-3 hover:opacity-90 group transition-all cursor-pointer">
                    <div 
                      className="w-11 h-11 rounded-xl flex items-center justify-center font-black text-white text-xs shadow-md border border-white/10 group-hover:scale-[1.03] transition-transform"
                      style={{ background: store.logoGradient }}
                    >
                      {store.logoText}
                    </div>
                    <div className="flex flex-col">
                      <h4 className="font-extrabold text-sm flex items-center gap-1.5 group-hover:text-brand-primary transition-colors">
                        {store.name}
                        <span className="text-[9px] bg-brand-primary/10 text-brand-primary px-1.5 py-0.2 rounded-md font-bold">Toko Mitra</span>
                      </h4>
                      <div className="flex items-center gap-1 mt-0.5 text-xs text-slate-400">
                        <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                        <span className="font-black text-slate-200 dark:text-slate-200">{store.rating}</span>
                        <span>({store.reviewsCount} sales reviews)</span>
                      </div>
                    </div>
                  </Link>
                  <Link 
                    to={`/search?category=${product.category}`}
                    className="text-[10px] uppercase font-black tracking-wider text-brand-primary hover:text-brand-primary-light transition-colors hover:underline"
                  >
                    Semua Produk
                  </Link>
                </div>
                <p className="text-[11px] text-slate-400 leading-normal border-t border-slate-500/10 pt-2.5">
                  {store.description}
                </p>
                <div className="flex items-center justify-between text-[9px] text-slate-500 font-semibold mt-1">
                  <span>📍 {store.location}</span>
                  <span>Bergabung sejak {store.joinedYear}</span>
                </div>
              </div>
            )
          })()}

          {/* ================= OPTION CONFIGURATORS (DYNAMIC BY TYPE) ================= */}
          
          {/* FOOD OR DRINK CONFIGURATOR */}
          {product.productType === 'food_drink' && product.foodOptions && (
            <div className="flex flex-col gap-5 border-t border-slate-500/10 pt-4">
              {product.foodOptions.map((optGroup, idx) => (
                <div key={idx} className="flex flex-col gap-2">
                  <div className="flex justify-between items-baseline">
                    <h4 className="text-xs font-black uppercase text-slate-400 tracking-wider flex items-center gap-1.5">
                      <span>Lv 1: {optGroup.name}</span>
                      {optGroup.required && (
                        <span className="text-[10px] lowercase font-bold text-brand-primary px-1.5 py-0.2 bg-brand-primary/10 rounded-sm">
                          wajib
                        </span>
                      )}
                    </h4>
                    <span className="text-[10px] text-slate-500">
                      {optGroup.maxSelections === 1 ? 'Pilih 1 option' : `Pilih up to ${optGroup.maxSelections}`}
                    </span>
                  </div>

                  {/* Lv 2 Items Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-1">
                    {optGroup.items.map((item, itemIdx) => {
                      const isPilihed = (selectedFoodOptions[optGroup.name] || []).includes(item.name)
                      const isMaxed = !isPilihed && (selectedFoodOptions[optGroup.name] || []).length >= optGroup.maxSelections
                      
                      return (
                        <button
                          key={itemIdx}
                          disabled={isMaxed}
                          onClick={() => handlePilihFoodOption(optGroup.name, item.name, optGroup.maxSelections)}
                          className={`flex items-center justify-between p-3 rounded-xl border text-xs font-bold text-left transition-all active:scale-98 cursor-pointer ${
                            isPilihed 
                              ? 'bg-gradient-to-r from-brand-primary/10 to-brand-primary-light/5 border-brand-primary text-brand-primary-light shadow-md shadow-brand-primary/5' 
                              : isMaxed
                                ? 'opacity-40 border-slate-500/10 cursor-not-allowed bg-slate-900/10'
                                : isDarkMode
                                  ? 'bg-[#31184D]/10 border-white/5 hover:border-white/20 text-slate-300'
                                  : 'bg-white border-slate-300 hover:border-brand-primary/30 text-slate-600'
                          }`}
                        >
                          <span className="truncate">Lv 2: {item.name}</span>
                          {item.priceModifier && item.priceModifier > 0 ? (
                            <span className="text-[10px] font-black text-brand-primary-light bg-brand-primary/10 px-2 py-0.5 rounded-md">
                              + Rp {item.priceModifier.toLocaleString('id-ID')}
                            </span>
                          ) : (
                            <span className="text-[9px] text-slate-500">Standar</span>
                          )}
                        </button>
                      )
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* STANDARD "THING" CONFIGURATOR */}
          {(!product.productType || product.productType === 'thing') && product.variants && (
            <div className="flex flex-col gap-4 border-t border-slate-500/10 pt-4">
              {product.variants.map((vGroup, idx) => (
                <div key={idx} className="flex flex-col gap-2">
                  <h4 className="text-xs font-black uppercase text-slate-400 tracking-wider">
                    Pilih {vGroup.name}
                  </h4>
                  
                  <div className="flex flex-wrap gap-2 mt-1">
                    {vGroup.options.map((opt, optIdx) => {
                      const isPilihed = selectedVariants[vGroup.name] === opt.name
                      return (
                        <button
                          key={optIdx}
                          onClick={() => setPilihedVariants(prev => ({ ...prev, [vGroup.name]: opt.name }))}
                          className={`px-4 py-2.5 rounded-xl border text-xs font-bold transition-all cursor-pointer active:scale-95 ${
                            isPilihed
                              ? 'bg-gradient-to-r from-brand-primary to-brand-primary-light border-brand-primary text-white shadow-lg shadow-brand-primary/15'
                              : isDarkMode
                                ? 'bg-[#31184D]/15 border-white/5 text-slate-300 hover:border-white/20'
                                : 'bg-white border-slate-300 text-slate-600 hover:border-brand-primary/30'
                          }`}
                        >
                          <span>{opt.name}</span>
                          {opt.priceModifier && opt.priceModifier > 0 ? (
                            <span className="ml-1.5 text-[9px] bg-white/20 text-white px-1.5 py-0.5 rounded-md">
                              Rp {(opt.priceModifier).toLocaleString('id-ID')}
                            </span>
                          ) : null}
                        </button>
                      )
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* QUANTITY & ACTIONS */}
          <div className="flex flex-col gap-3 mt-2 border-t border-slate-500/10 pt-4">
            <h4 className="text-xs font-black uppercase text-slate-400 tracking-wider">Pilih Jumlah</h4>
            
            <div className="flex items-center gap-4">
              {/* Quantity Changer */}
              <div className="flex items-center border border-slate-500/20 rounded-xl p-1.5 max-w-fit">
                <button 
                  onClick={() => setQuantity(q => Math.max(1, q - 1))}
                  className="p-1 hover:text-brand-primary transition-colors cursor-pointer"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="text-sm font-black w-10 text-center select-none">{quantity}</span>
                <button 
                  onClick={() => setQuantity(q => q + 1)}
                  className="p-1 hover:text-brand-primary transition-colors cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              {/* Display dynamic sum inside Tambah ke Keranjang */}
              <button 
                onClick={handleAddToCart}
                className="flex-1 py-3.5 rounded-xl bg-gradient-to-r from-brand-primary to-brand-primary-light hover:from-brand-primary-dark hover:to-brand-primary text-white text-xs tracking-wider uppercase font-black shadow-lg shadow-brand-primary/20 hover:shadow-brand-primary/30 transition-all cursor-pointer text-center flex items-center justify-center gap-2"
              >
                <ShoppingCart className="w-4 h-4" />
                <span>Tambah ke Keranjang — Rp {finalTotalPrice.toLocaleString('id-ID')}</span>
              </button>
            </div>
          </div>
        </motion.div>
      </main>

      {/* 3. REVIEWS & COMMENTS SECTION */}
      <section id="reviews" className="max-w-6xl mx-auto px-4 md:px-8 mt-20 text-left border-t border-slate-500/10 pt-16">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 items-start">
          
          {/* REVIEW STATS & FORM */}
          <div className="lg:col-span-1 flex flex-col gap-6">
            <div>
              <h3 className="text-xl font-bold tracking-tight">Ulasan Pelanggan</h3>
              <p className="text-xs text-slate-400 mt-1">Read feedback from our validated velvet buyers.</p>
            </div>

            {/* Ratings Summary */}
            <div className={`p-5 rounded-3xl border flex flex-col items-center gap-2 text-center ${
              isDarkMode ? 'bg-[#31184D]/10 border-white/5' : 'bg-white border-[#31184D]/8'
            }`}>
              <span className="text-4xl font-black text-brand-primary">{product.rating}</span>
              <div className="flex items-center text-amber-400 gap-0.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star 
                    key={star} 
                    className={`w-4 h-4 ${star <= Math.round(product.rating) ? 'fill-current' : 'opacity-30'}`} 
                  />
                ))}
              </div>
              <span className="text-[10px] text-slate-500 uppercase tracking-widest font-black">
                {reviewsList.length} Customer opinions
              </span>
            </div>

            {/* Review Form */}
            <form onSubmit={handleAddReview} className={`p-5 rounded-3xl border flex flex-col gap-4 ${
              isDarkMode ? 'bg-[#31184D]/10 border-white/5' : 'bg-white border-[#31184D]/8'
            }`}>
              <h4 className="text-xs font-black uppercase text-slate-300 dark:text-slate-400">Bagikan Pengalaman Anda</h4>
              
              <div className="flex flex-col gap-1">
                <label className="text-[10px] uppercase font-bold text-slate-500">Nama</label>
                <input 
                  type="text" 
                  placeholder="e.g. Jenny_D"
                  required value={newUsername}
                  onChange={(e) => setNewUsername(e.target.value)}
                  className={`px-3 py-2 text-xs border outline-none rounded-xl ${
                    isDarkMode ? 'bg-slate-900 border-white/10 text-white' : 'bg-slate-50 border-slate-300 text-slate-800'
                  }`}
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[10px] uppercase font-bold text-slate-500">Peringkat Skor</label>
                <div className="flex items-center gap-1.5 mt-1">
                  {[1, 2, 3, 4, 5].map(num => (
                    <button
                      key={num}
                      type="button"
                      onClick={() => setNewRating(num)}
                      className="text-amber-400 transition-transform active:scale-125 cursor-pointer"
                    >
                      <Star className={`w-6 h-6 ${num <= newRating ? 'fill-current' : 'opacity-35'}`} />
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[10px] uppercase font-bold text-slate-500">Komentar Ulasan</label>
                <textarea 
                  placeholder="Tell us what you liked or how we can improve..."
                  required rows={3}
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  className={`px-3 py-2 text-xs border outline-none rounded-xl resize-none ${
                    isDarkMode ? 'bg-slate-900 border-white/10 text-white' : 'bg-slate-50 border-slate-300 text-slate-800'
                  }`}
                />
              </div>

              {reviewSuccessMsg && (
                <div className="text-[11px] font-semibold text-emerald-500 bg-emerald-500/10 p-2.5 rounded-xl text-center">
                  ✨ Review berhasil dikirim! Terima kasih.
                </div>
              )}

              <button 
                type="submit"
                className="py-2.5 rounded-xl bg-gradient-to-r from-brand-secondary to-brand-secondary-light text-white font-bold text-xs uppercase shadow-md active:scale-95 transition-all cursor-pointer text-center"
              >
                Kirim Ulasan
              </button>
            </form>
          </div>

          {/* COMMENTS LIST */}
          <div className="lg:col-span-2 flex flex-col gap-4 max-h-[500px] overflow-y-auto pr-2 scrollbar-thin">
            <h3 className="text-sm font-bold text-slate-400 mb-2">Ulasan Terverifikasi ({reviewsList.length})</h3>
            
            {reviewsList.length === 0 ? (
              <div className="text-center py-10 border border-slate-500/10 rounded-3xl bg-[#31184D]/5">
                <span className="text-3xl block">⭐</span>
                <p className="text-xs text-slate-400 mt-2 font-medium">Belum ada ulasan. Jadilah yang pertama membeli dan berbagi!</p>
              </div>
            ) : (
              reviewsList.map(rev => (
                <div 
                  key={rev.id} 
                  className={`p-4 rounded-2xl border flex flex-col gap-2.5 transition-all duration-300 hover:border-brand-primary/30 ${
                    isDarkMode ? 'bg-[#31184D]/5 border-white/5' : 'bg-white border-[#31184D]/8'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div 
                        className="w-8 h-8 rounded-full font-black text-white text-xs flex items-center justify-center"
                        style={{ backgroundColor: rev.avatarColor || '#FF1774' }}
                      >
                        {rev.username.charAt(0).toUpperCase()}
                      </div>
                      <div className="flex flex-col">
                        <span className="text-xs font-bold text-slate-200 dark:text-slate-300">{rev.username}</span>
                        <span className="text-[9px] text-slate-500">{rev.date}</span>
                      </div>
                    </div>
                    
                    {/* Stars */}
                    <div className="flex items-center text-amber-400">
                      {[1, 2, 3, 4, 5].map(starIdx => (
                        <Star 
                          key={starIdx} 
                          className={`w-3 h-3 ${starIdx <= rev.rating ? 'fill-current' : 'opacity-20'}`} 
                        />
                      ))}
                    </div>
                  </div>
                  
                  <p className="text-xs leading-relaxed text-slate-300 dark:text-slate-400">
                    {rev.comment}
                  </p>
                  
                  <div className="flex items-center gap-1.5 mt-1 text-[10px] text-slate-500">
                    <button className="flex items-center gap-1 hover:text-brand-primary cursor-pointer">
                      <ThumbsUp className="w-3 h-3" /> Bermanfaat (2)
                    </button>
                    <span>•</span>
                    <span>Pembelian Terverifikasi</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </section>

      {/* 4. RELATED PRODUCTS RECOMMENDATIONS */}
      {relatedProducts.length > 0 && (
        <section className="max-w-6xl mx-auto px-4 md:px-8 mt-20 text-left border-t border-slate-500/10 pt-16">
          <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-brand-primary" /> Mungkin Anda Juga Suka
          </h3>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
            {relatedProducts.map(p => (
              <Link 
                to={`/product/${p.id}`}
                key={p.id}
                className={`rounded-2xl border p-4 flex flex-col gap-4 group transition-all duration-300 hover:-translate-y-1.5 ${
                  isDarkMode 
                    ? 'bg-[#31184D]/10 hover:bg-[#31184D]/25 border-white/5 hover:border-brand-primary/30 hover:shadow-xl hover:shadow-brand-primary/10' 
                    : 'bg-white hover:bg-slate-50 border-[#31184D]/8 hover:border-brand-primary/30 hover:shadow-lg hover:shadow-[#31184D]/5'
                }`}
              >
                <div 
                  className="w-full h-36 rounded-xl relative flex items-center justify-center overflow-hidden transition-transform duration-300 group-hover:scale-[1.02]"
                  style={{ background: p.colorGradient }}
                >
                  <div className="absolute inset-0 bg-black/10 mix-blend-overlay" />
                  <span className="text-white/80 font-black text-lg drop-shadow">VELVET</span>
                </div>
                
                <div className="flex flex-col gap-1">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-[9px] text-brand-primary uppercase font-bold tracking-wider">{p.category}</span>
                    <span className="text-[9px] text-slate-500">•</span>
                    <span 
                      onClick={(e) => {
                        e.preventDefault()
                        e.stopPropagation()
                        navigate(`/store/${getStoreForProduct(p).id}`)
                      }}
                      className="text-[8px] bg-brand-primary/10 text-brand-primary hover:bg-brand-primary/20 hover:scale-105 transition-all font-extrabold px-1.5 py-0.2 rounded-md cursor-pointer"
                    >
                      {getStoreForProduct(p).name}
                    </span>
                  </div>
                  <h4 className="font-extrabold text-xs truncate group-hover:text-brand-primary transition-colors mt-0.5">{p.name}</h4>
                  <div className="flex justify-between items-center mt-2">
                    <span className="text-xs font-black text-brand-primary">Rp {p.price.toLocaleString('id-ID')}</span>
                    <div className="flex items-center gap-0.5 text-xs">
                      <Star className="w-3 h-3 fill-amber-400 stroke-amber-400" />
                      <span className="font-bold text-[10px]">{p.rating}</span>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* ================= LOGIN MODAL OVERLAY ================= */}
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

    </div>
  )
}
