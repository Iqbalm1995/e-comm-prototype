import { useState, useEffect, useMemo } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  ChevronLeft, 
  MapPin, 
  Truck, 
  CreditCard, 
  ShoppingBag, 
  Check, 
  Sun, 
  Moon, 
  Loader2,
  Phone,
  User,
  Map,
  Lock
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
  rating: number;
  reviewsCount: number;
  image: string;
  description: string;
  tags: string[];
  productType?: 'thing' | 'food_drink';
}

interface CartItem {
  uniqueKey: string;
  product: Product;
  quantity: number;
  selectedOptions: PilihedOptionSummary[];
}

export default function Checkout() {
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

  // Cart state loaded from localStorage
  const [cart] = useState<CartItem[]>(() => {
    const saved = localStorage.getItem('velvet_cart')
    return saved ? JSON.parse(saved) : []
  })

  // Address Details state
  const [addressName, setAddressName] = useState('Rumah Utama')
  const [receiverName, setReceiverName] = useState('Budi Santoso')
  const [receiverPhone, setReceiverPhone] = useState('+62 812-9876-5432')
  const [detailedAddress, setDetailedAddress] = useState('Jl. Kemang Raya No. 45, RT.8/RW.2, Kemang, Mampang Prapatan, Jakarta Selatan, DKI Jakarta, 12730')
  const [isMapModalOpen, setIsMapModalOpen] = useState(false)
  const [isPinningLocation, setIsPinningLocation] = useState(false)
  const [pinCoordinates, setPinCoordinates] = useState('S -6.27384, E 106.81932')

  // Shipping Courier Option
  const [selectedCourier, setSelectedCourier] = useState<'cod_kurir' | 'express' | 'economy'>('cod_kurir')

  // Payment Method
  const [paymentMethod, setPaymentMethod] = useState<'cod' | 'gopay' | 'va'>('cod')

  // Checkout process simulator loading
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Sync theme to document body & save
  useEffect(() => {
    localStorage.setItem('velvet_theme', isDarkMode ? 'dark' : 'light')
  }, [isDarkMode])

  // Sync login status
  useEffect(() => {
    localStorage.setItem('velvet_logged_in', isLoggedIn ? 'true' : 'false')
  }, [isLoggedIn])

  // Calculations
  const cartSubtotal = useMemo(() => {
    return cart.reduce((total, item) => {
      const optionSurcharges = item.selectedOptions 
        ? item.selectedOptions.reduce((sum, opt) => sum + opt.priceModifier, 0)
        : 0
      return total + (item.product.price + optionSurcharges) * item.quantity
    }, 0)
  }, [cart])

  const shippingCost = useMemo(() => {
    if (selectedCourier === 'cod_kurir') return 15000
    if (selectedCourier === 'express') return 25000
    return 8000
  }, [selectedCourier])

  const serviceFee = 2000

  const discountAmount = useMemo(() => {
    return cart.reduce((total, item) => {
      if (item.product.originalPrice) {
        const optionSurcharges = item.selectedOptions 
          ? item.selectedOptions.reduce((sum, opt) => sum + opt.priceModifier, 0)
          : 0
        const itemOriginalTotal = (item.product.originalPrice + optionSurcharges) * item.quantity
        const itemDiscountedTotal = (item.product.price + optionSurcharges) * item.quantity
        return total + Math.max(0, itemOriginalTotal - itemDiscountedTotal)
      }
      return total;
    }, 0)
  }, [cart])

  const totalPayment = useMemo(() => {
    return cartSubtotal + shippingCost + serviceFee
  }, [cartSubtotal, shippingCost])

  // Redirect if cart is empty
  useEffect(() => {
    if (cart.length === 0 && !isSubmitting) {
      navigate('/')
    }
  }, [cart, navigate, isSubmitting])

  const handleSimulatePinLocation = () => {
    setIsPinningLocation(true)
    setTimeout(() => {
      const randomOffsetLat = (Math.random() - 0.5) * 0.01
      const randomOffsetLng = (Math.random() - 0.5) * 0.01
      const lat = (-6.27384 + randomOffsetLat).toFixed(5)
      const lng = (106.81932 + randomOffsetLng).toFixed(5)
      setPinCoordinates(`S ${lat}, E ${lng}`)
      setIsPinningLocation(false)
      setIsMapModalOpen(false)
    }, 1500)
  }

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (usernameInput.trim()) {
      setIsLoggedIn(true)
    }
  }

  const handleConfirmOrder = () => {
    setIsSubmitting(true)
    
    // Generate Order details
    const orderId = `VLT-${Date.now().toString().slice(-8)}`
    const currentOrder = {
      orderId,
      items: cart,
      shipping: {
        addressName,
        receiverName,
        receiverPhone,
        detailedAddress,
        coordinates: pinCoordinates,
        courier: selectedCourier === 'cod_kurir' ? 'Kurir Instan COD' : selectedCourier === 'express' ? 'Sicepat Ekspres' : 'Kargo Hemat'
      },
      payment: {
        method: paymentMethod === 'cod' ? 'Cash on Delivery (COD)' : paymentMethod === 'gopay' ? 'GoPay E-Wallet' : 'BCA Virtual Account',
        isPaid: false
      },
      pricing: {
        subtotal: cartSubtotal,
        shippingFee: shippingCost,
        serviceFee,
        discount: discountAmount,
        total: totalPayment
      },
      status: 'order_received',
      createdAt: new Date().toISOString()
    }

    setTimeout(() => {
      // Save current order details
      localStorage.setItem('velvet_current_order', JSON.stringify(currentOrder))
      
      // Save into list of transaction history
      const existingOrdersJson = localStorage.getItem('velvet_orders')
      const existingOrders = existingOrdersJson ? JSON.parse(existingOrdersJson) : []
      existingOrders.unshift(currentOrder)
      localStorage.setItem('velvet_orders', JSON.stringify(existingOrders))
      
      // Empty the cart
      localStorage.removeItem('velvet_cart')
      
      // Redirect to Order tracking page
      navigate(`/track/${orderId}`)
      setIsSubmitting(false)
    }, 2000)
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
              <ChevronLeft className="w-4 h-4" /> Kembali Belanja
            </Link>
          </div>

          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-brand-primary to-brand-primary-light flex items-center justify-center">
              <span className="text-white font-extrabold text-sm">V</span>
            </div>
            <span className="font-black tracking-tight text-sm">VELVET CHECKOUT</span>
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

      {/* FLOW STEPS BANNER */}
      <div className="max-w-7xl mx-auto px-4 md:px-8 mt-6">
        <div className={`p-4 rounded-2xl border text-center flex justify-center items-center gap-3 text-xs font-extrabold ${
          isDarkMode ? 'bg-[#180e25]/60 border-white/5' : 'bg-white border-slate-200 shadow-sm'
        }`}>
          <span className="text-slate-400">Keranjang</span>
          <span className="text-slate-400">→</span>
          <span className="text-brand-primary-light bg-brand-primary/10 px-3 py-1 rounded-full border border-brand-primary/20">Konfirmasi Checkout</span>
          <span className="text-slate-450">→</span>
          <span className="text-slate-400">Lacak Pengiriman</span>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {!isLoggedIn ? (
          /* LOGIN CARD GUARD */
          <motion.div 
            key="login-prompt"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="max-w-md mx-auto px-4 mt-12 text-left"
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
                  <h3 className="text-xl font-bold">Masuk Untuk Checkout</h3>
                  <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">Anda wajib masuk ke akun Velvet Anda terlebih dahulu sebelum dapat melanjutkan transaksi.</p>
                </div>
              </div>

              <form onSubmit={handleLoginSubmit} className="flex flex-col gap-4">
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
                  Masuk & Lanjutkan
                </button>
              </form>

              <button 
                onClick={() => setIsLoggedIn(true)}
                className="w-full mt-3 py-2.5 rounded-xl border border-white/5 bg-[#31184D]/10 hover:bg-[#31184D]/25 text-brand-primary text-xs font-black transition-all cursor-pointer text-center"
              >
                Masuk Cepat Demo (Lewati input)
              </button>
            </div>
          </motion.div>
        ) : (
          /* CORE CHECKOUT FLOW WRAPPER */
          <motion.div 
            key="checkout-content"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="max-w-7xl mx-auto px-4 md:px-8 mt-8 grid grid-cols-1 lg:grid-cols-3 gap-8 items-start"
          >
            
            {/* LEFT COLUMN: FORM DETAILS (Address, Courier, Payment) */}
            <div className="lg:col-span-2 flex flex-col gap-6 text-left">
              
              {/* Section 1: Address & Location Pin */}
              <div className={`p-6 rounded-3xl border flex flex-col gap-5 ${
                isDarkMode ? 'bg-[#180e25]/90 border-white/5 shadow-2xl shadow-black/40' : 'bg-white border-slate-200 shadow-lg'
              }`}>
                <div className="flex items-center gap-2 pb-3 border-b border-slate-500/10">
                  <div className="p-1.5 rounded-lg bg-brand-primary/10 text-brand-primary-light">
                    <MapPin className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-black">Alamat Pengiriman</h3>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-black text-slate-450 uppercase tracking-wider">Nama Label Alamat</label>
                    <input 
                      type="text" 
                      value={addressName}
                      onChange={(e) => setAddressName(e.target.value)}
                      className={`px-3.5 py-2.5 rounded-xl text-xs font-bold border outline-none ${
                        isDarkMode ? 'bg-slate-900 border-white/10 text-white' : 'bg-slate-55 border-slate-300'
                      }`}
                      placeholder="Contoh: Rumah Utama, Kantor"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-black text-slate-450 uppercase tracking-wider">Nama Penerima</label>
                    <div className="relative">
                      <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-550" />
                      <input 
                        type="text" 
                        value={receiverName}
                        onChange={(e) => setReceiverName(e.target.value)}
                        className={`w-full pl-10 pr-3.5 py-2.5 rounded-xl text-xs font-bold border outline-none ${
                          isDarkMode ? 'bg-slate-900 border-white/10 text-white' : 'bg-slate-55 border-slate-300'
                        }`}
                        placeholder="Masukkan nama lengkap"
                      />
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-black text-slate-450 uppercase tracking-wider">Nomor Telepon Penerima</label>
                    <div className="relative">
                      <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-555" />
                      <input 
                        type="text" 
                        value={receiverPhone}
                        onChange={(e) => setReceiverPhone(e.target.value)}
                        className={`w-full pl-10 pr-3.5 py-2.5 rounded-xl text-xs font-bold border outline-none ${
                          isDarkMode ? 'bg-slate-900 border-white/10 text-white' : 'bg-slate-55 border-slate-300'
                        }`}
                        placeholder="Contoh: +62 812..."
                      />
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-black text-slate-450 uppercase tracking-wider">Titik Koordinat Peta</label>
                    <div className="flex gap-2">
                      <input 
                        type="text" 
                        readOnly
                        value={pinCoordinates}
                        className={`flex-1 px-3.5 py-2.5 rounded-xl text-xs font-mono font-semibold border outline-none ${
                          isDarkMode ? 'bg-slate-900/60 border-white/5 text-brand-primary-light' : 'bg-slate-100 border-slate-300 text-brand-primary'
                        }`}
                      />
                      <button 
                        onClick={() => setIsMapModalOpen(true)}
                        className="px-3 rounded-xl bg-brand-primary hover:bg-brand-primary-light text-white text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1 active:scale-95 shadow-md shadow-brand-primary/10"
                      >
                        <Map className="w-3.5 h-3.5" /> Peta
                      </button>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col gap-1.5 mt-1">
                  <label className="text-[10px] font-black text-slate-450 uppercase tracking-wider">Alamat Lengkap & Rumah Detail</label>
                  <textarea 
                    rows={3}
                    value={detailedAddress}
                    onChange={(e) => setDetailedAddress(e.target.value)}
                    className={`px-3.5 py-3 rounded-xl text-xs font-semibold border outline-none leading-relaxed resize-none ${
                      isDarkMode ? 'bg-slate-900 border-white/10 text-white' : 'bg-slate-55 border-slate-300'
                    }`}
                    placeholder="Tuliskan nama jalan, nomor rumah, RT/RW, kelurahan, kecamatan, patokan jalan"
                  />
                </div>
              </div>

              {/* Section 2: Courier Shipping Options */}
              <div className={`p-6 rounded-3xl border flex flex-col gap-4 ${
                isDarkMode ? 'bg-[#180e25]/90 border-white/5 shadow-2xl shadow-black/40' : 'bg-white border-slate-200 shadow-lg'
              }`}>
                <div className="flex items-center gap-2 pb-3 border-b border-slate-500/10">
                  <div className="p-1.5 rounded-lg bg-brand-primary/10 text-brand-primary-light">
                    <Truck className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-black">Opsi Pengiriman</h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {/* COD Courier option */}
                  <button 
                    onClick={() => setSelectedCourier('cod_kurir')}
                    className={`p-4 rounded-2xl border text-left flex flex-col justify-between gap-3 transition-all cursor-pointer ${
                      selectedCourier === 'cod_kurir'
                        ? 'border-brand-primary bg-gradient-to-br from-brand-primary/15 to-brand-primary-light/5 shadow-md shadow-brand-primary/10'
                        : isDarkMode 
                          ? 'border-white/5 bg-slate-900/40 hover:border-white/20' 
                          : 'border-slate-300 bg-white hover:border-brand-primary/30'
                    }`}
                  >
                    <div className="flex justify-between items-start w-full">
                      <span className={`text-[10px] font-black px-2 py-0.5 rounded-md uppercase tracking-wider ${
                        selectedCourier === 'cod_kurir' ? 'bg-brand-primary text-white' : 'bg-[#500028]/25 text-slate-400'
                      }`}>
                        Tercepat
                      </span>
                      {selectedCourier === 'cod_kurir' && <div className="w-3.5 h-3.5 rounded-full bg-brand-primary flex items-center justify-center text-white"><Check className="w-2.5 h-2.5 stroke-[4px]" /></div>}
                    </div>
                    <div>
                      <h4 className="text-xs font-black">Kurir Instan COD</h4>
                      <p className="text-[10px] text-slate-400 mt-1 leading-snug">Estimasi tiba hari ini (1-3 Jam)</p>
                    </div>
                    <span className="text-xs font-black text-brand-primary-light mt-1">Rp 15.000</span>
                  </button>

                  {/* Express option */}
                  <button 
                    onClick={() => setSelectedCourier('express')}
                    className={`p-4 rounded-2xl border text-left flex flex-col justify-between gap-3 transition-all cursor-pointer ${
                      selectedCourier === 'express'
                        ? 'border-brand-primary bg-gradient-to-br from-brand-primary/15 to-brand-primary-light/5 shadow-md shadow-brand-primary/10'
                        : isDarkMode 
                          ? 'border-white/5 bg-slate-900/40 hover:border-white/20' 
                          : 'border-slate-300 bg-white hover:border-brand-primary/30'
                    }`}
                  >
                    <div className="flex justify-between items-start w-full">
                      <span className="text-[10px] font-black px-2 py-0.5 rounded-md bg-[#500028]/25 text-slate-400 uppercase tracking-wider">
                        Eksklusif
                      </span>
                      {selectedCourier === 'express' && <div className="w-3.5 h-3.5 rounded-full bg-brand-primary flex items-center justify-center text-white"><Check className="w-2.5 h-2.5 stroke-[4px]" /></div>}
                    </div>
                    <div>
                      <h4 className="text-xs font-black">Sicepat Ekspres</h4>
                      <p className="text-[10px] text-slate-400 mt-1 leading-snug">Estimasi tiba Besok (1 Hari)</p>
                    </div>
                    <span className="text-xs font-black text-brand-primary-light mt-1">Rp 25.000</span>
                  </button>

                  {/* Economy option */}
                  <button 
                    onClick={() => setSelectedCourier('economy')}
                    className={`p-4 rounded-2xl border text-left flex flex-col justify-between gap-3 transition-all cursor-pointer ${
                      selectedCourier === 'economy'
                        ? 'border-brand-primary bg-gradient-to-br from-brand-primary/15 to-brand-primary-light/5 shadow-md shadow-brand-primary/10'
                        : isDarkMode 
                          ? 'border-white/5 bg-slate-900/40 hover:border-white/20' 
                          : 'border-slate-300 bg-white hover:border-brand-primary/30'
                    }`}
                  >
                    <div className="flex justify-between items-start w-full">
                      <span className="text-[10px] font-black px-2 py-0.5 rounded-md bg-[#500028]/25 text-slate-400 uppercase tracking-wider">
                        Hemat
                      </span>
                      {selectedCourier === 'economy' && <div className="w-3.5 h-3.5 rounded-full bg-brand-primary flex items-center justify-center text-white"><Check className="w-2.5 h-2.5 stroke-[4px]" /></div>}
                    </div>
                    <div>
                      <h4 className="text-xs font-black">Kargo Hemat</h4>
                      <p className="text-[10px] text-slate-400 mt-1 leading-snug">Estimasi tiba 3-5 Hari Kerja</p>
                    </div>
                    <span className="text-xs font-black text-brand-primary-light mt-1">Rp 8.000</span>
                  </button>
                </div>
              </div>

              {/* Section 3: Payment Method Selection */}
              <div className={`p-6 rounded-3xl border flex flex-col gap-4 ${
                isDarkMode ? 'bg-[#180e25]/90 border-white/5 shadow-2xl shadow-black/40' : 'bg-white border-slate-200 shadow-lg'
              }`}>
                <div className="flex items-center gap-2 pb-3 border-b border-slate-500/10">
                  <div className="p-1.5 rounded-lg bg-brand-primary/10 text-brand-primary-light">
                    <CreditCard className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-black">Pilih Metode Pembayaran</h3>
                </div>

                <div className="flex flex-col gap-2.5">
                  {/* Cash on Delivery option (COD) */}
                  <button 
                    onClick={() => setPaymentMethod('cod')}
                    className={`p-4 rounded-2xl border text-left flex items-center justify-between gap-4 transition-all cursor-pointer ${
                      paymentMethod === 'cod'
                        ? 'border-brand-primary bg-gradient-to-br from-brand-primary/15 to-brand-primary-light/5 shadow-md shadow-brand-primary/10'
                        : isDarkMode 
                          ? 'border-white/5 bg-slate-900/40 hover:border-white/20' 
                          : 'border-slate-300 bg-white hover:border-brand-primary/30'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-xl text-white flex items-center justify-center ${
                        paymentMethod === 'cod' ? 'bg-brand-primary' : 'bg-slate-500/30'
                      }`}>
                        💵
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="text-xs font-black">Cash on Delivery (COD)</h4>
                          <span className="text-[9px] bg-emerald-500/20 text-emerald-400 font-extrabold px-1.5 py-0.5 rounded border border-emerald-500/30">Rekomendasi</span>
                        </div>
                        <p className="text-[10px] text-slate-400 mt-0.5">Bayar tunai langsung ke kurir saat barang sampai.</p>
                      </div>
                    </div>
                    <div className="flex-shrink-0">
                      <div className={`w-5 h-5 rounded-full border flex items-center justify-center transition-all ${
                        paymentMethod === 'cod' ? 'border-brand-primary bg-brand-primary text-white' : 'border-slate-500/40'
                      }`}>
                        {paymentMethod === 'cod' && <Check className="w-3 h-3 stroke-[3px]" />}
                      </div>
                    </div>
                  </button>

                  {/* Simulated GoPay Option */}
                  <button 
                    onClick={() => setPaymentMethod('gopay')}
                    className={`p-4 rounded-2xl border text-left flex items-center justify-between gap-4 transition-all cursor-pointer ${
                      paymentMethod === 'gopay'
                        ? 'border-brand-primary bg-gradient-to-br from-brand-primary/15 to-brand-primary-light/5 shadow-md shadow-brand-primary/10'
                        : isDarkMode 
                          ? 'border-white/5 bg-slate-900/40 hover:border-white/20' 
                          : 'border-slate-300 bg-white hover:border-brand-primary/30'
                    }`}
                  >
                    <div className="flex items-center gap-3 opacity-60">
                      <div className="p-2 rounded-xl bg-sky-500/10 text-sky-400 flex items-center justify-center">
                        📱
                      </div>
                      <div>
                        <h4 className="text-xs font-black">GoPay E-Wallet (Simulasi)</h4>
                        <p className="text-[10px] text-slate-400 mt-0.5">Pembayaran cashless cepat menggunakan aplikasi Gojek.</p>
                      </div>
                    </div>
                    <div className="flex-shrink-0">
                      <div className={`w-5 h-5 rounded-full border flex items-center justify-center transition-all ${
                        paymentMethod === 'gopay' ? 'border-brand-primary bg-brand-primary text-white' : 'border-slate-500/40'
                      }`}>
                        {paymentMethod === 'gopay' && <Check className="w-3 h-3 stroke-[3px]" />}
                      </div>
                    </div>
                  </button>

                  {/* Simulated BCA VA Option */}
                  <button 
                    onClick={() => setPaymentMethod('va')}
                    className={`p-4 rounded-2xl border text-left flex items-center justify-between gap-4 transition-all cursor-pointer ${
                      paymentMethod === 'va'
                        ? 'border-brand-primary bg-gradient-to-br from-brand-primary/15 to-brand-primary-light/5 shadow-md shadow-brand-primary/10'
                        : isDarkMode 
                          ? 'border-white/5 bg-slate-900/40 hover:border-white/20' 
                          : 'border-slate-300 bg-white hover:border-brand-primary/30'
                    }`}
                  >
                    <div className="flex items-center gap-3 opacity-60">
                      <div className="p-2 rounded-xl bg-blue-500/10 text-blue-400 flex items-center justify-center">
                        🏦
                      </div>
                      <div>
                        <h4 className="text-xs font-black">Transfer Virtual Account (Simulasi)</h4>
                        <p className="text-[10px] text-slate-400 mt-0.5">Gunakan m-Banking atau ATM transfer otomatis.</p>
                      </div>
                    </div>
                    <div className="flex-shrink-0">
                      <div className={`w-5 h-5 rounded-full border flex items-center justify-center transition-all ${
                        paymentMethod === 'va' ? 'border-brand-primary bg-brand-primary text-white' : 'border-slate-500/40'
                      }`}>
                        {paymentMethod === 'va' && <Check className="w-3 h-3 stroke-[3px]" />}
                      </div>
                    </div>
                  </button>
                </div>
              </div>

            </div>

            {/* RIGHT COLUMN: CART ITEMS SUMMARY & PRICING SHEET */}
            <div className="lg:col-span-1 flex flex-col gap-6 text-left">
              
              {/* Summary Items list */}
              <div className={`p-6 rounded-3xl border flex flex-col gap-4 ${
                isDarkMode ? 'bg-[#180e25]/90 border-white/5 shadow-2xl shadow-black/40' : 'bg-white border-slate-200 shadow-lg'
              }`}>
                <div className="flex items-center gap-2 pb-2.5 border-b border-slate-500/10">
                  <div className="p-1.5 rounded-lg bg-brand-primary/10 text-brand-primary-light">
                    <ShoppingBag className="w-4.5 h-4.5" />
                  </div>
                  <h3 className="text-xs font-black uppercase tracking-wider text-slate-400">Ringkasan Pesanan</h3>
                </div>

                <div className="flex flex-col gap-3 max-h-[30vh] overflow-y-auto pr-1 scrollbar-thin">
                  {cart.map((item) => {
                    const optionSurcharges = item.selectedOptions 
                      ? item.selectedOptions.reduce((sum, opt) => sum + opt.priceModifier, 0)
                      : 0
                    const singlePrice = item.product.price + optionSurcharges

                    return (
                      <div key={item.uniqueKey} className="flex gap-3 py-1.5 border-b border-slate-500/5 last:border-none">
                        <img 
                          src={item.product.image} 
                          alt={item.product.name} 
                          className="w-12 h-12 rounded-xl object-cover bg-slate-900 border border-slate-500/15"
                        />
                        <div className="flex-1 min-w-0 flex flex-col justify-center">
                          <h4 className="text-xs font-bold truncate text-slate-200 dark:text-slate-100">{item.product.name}</h4>
                          
                          {/* Product options list */}
                          {item.selectedOptions && item.selectedOptions.length > 0 && (
                            <p className="text-[9px] text-slate-550 truncate mt-0.5">
                              {item.selectedOptions.map(o => o.itemName).join(', ')}
                            </p>
                          )}

                          <div className="flex items-center justify-between mt-1 text-[10px]">
                            <span className="text-slate-450 font-semibold">{item.quantity} x Rp {singlePrice.toLocaleString('id-ID')}</span>
                            <span className="text-brand-primary-light font-extrabold">Rp {(singlePrice * item.quantity).toLocaleString('id-ID')}</span>
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>

              {/* Pricing calculations sheet */}
              <div className={`p-6 rounded-3xl border flex flex-col gap-4 ${
                isDarkMode ? 'bg-[#180e25]/90 border-white/5 shadow-2xl' : 'bg-white border-slate-200 shadow-lg'
              }`}>
                <h3 className="text-sm font-black uppercase tracking-wider text-slate-400 border-b border-slate-500/10 pb-2.5">
                  Rincian Harga
                </h3>

                <div className="flex flex-col gap-3 text-xs font-semibold">
                  <div className="flex justify-between items-center text-slate-450">
                    <span>Subtotal Barang</span>
                    <span>Rp {cartSubtotal.toLocaleString('id-ID')}</span>
                  </div>

                  <div className="flex justify-between items-center text-slate-450">
                    <span>Ongkos Kirim</span>
                    <span>Rp {shippingCost.toLocaleString('id-ID')}</span>
                  </div>

                  <div className="flex justify-between items-center text-slate-450">
                    <span>Biaya Layanan & Penanganan</span>
                    <span>Rp {serviceFee.toLocaleString('id-ID')}</span>
                  </div>

                  {discountAmount > 0 && (
                    <div className="flex justify-between items-center text-emerald-500">
                      <span>Total Hemat Diskon</span>
                      <span>- Rp {discountAmount.toLocaleString('id-ID')}</span>
                    </div>
                  )}

                  <div className="border-t border-slate-500/10 pt-3 flex justify-between items-center font-black text-sm">
                    <span>Total Pembayaran</span>
                    <span className="text-brand-primary-light text-base">Rp {totalPayment.toLocaleString('id-ID')}</span>
                  </div>
                </div>

                {paymentMethod === 'cod' && (
                  <div className={`p-3 rounded-2xl border text-[11px] leading-normal font-semibold ${
                    isDarkMode ? 'bg-[#0f2a1d]/40 border-emerald-500/20 text-emerald-450' : 'bg-[#eafaf1] border-emerald-200 text-emerald-800'
                  }`}>
                    <div className="flex gap-2 items-start text-left">
                      <span className="text-sm">💡</span>
                      <div>
                        <p className="font-extrabold text-emerald-400">Pilihan COD Aktif</p>
                        <p className="mt-0.5 text-slate-400 leading-normal">Siapkan uang pas sebesar <strong className="text-brand-primary-light">Rp {totalPayment.toLocaleString('id-ID')}</strong> untuk diserahkan ke kurir saat menerima paket.</p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Confirm button */}
                <button
                  onClick={handleConfirmOrder}
                  disabled={isSubmitting || cart.length === 0}
                  className="mt-2 py-3.5 rounded-xl bg-gradient-to-r from-brand-primary to-brand-primary-light hover:from-brand-primary-dark hover:to-brand-primary text-white text-xs font-black uppercase tracking-wider shadow-lg shadow-brand-primary/25 cursor-pointer flex items-center justify-center gap-2 active:scale-98 transition-all disabled:opacity-40 disabled:cursor-not-allowed text-center"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-white animate-infinite" />
                      Mencatat Pesanan...
                    </>
                  ) : (
                    'Konfirmasi & Buat Pesanan'
                  )}
                </button>
              </div>

            </div>

          </motion.div>
        )}
      </AnimatePresence>

      {/* DETAILED MAP PIN MODAL */}
      {isMapModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/75 backdrop-blur-xs" onClick={() => setIsMapModalOpen(false)} />
          
          <motion.div 
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className={`w-full max-w-lg rounded-3xl border shadow-2xl relative z-10 p-6 flex flex-col gap-4 text-left ${
              isDarkMode ? 'bg-[#180e25] border-white/10 text-white' : 'bg-white border-slate-350 text-slate-900'
            }`}
          >
            <div>
              <h3 className="text-base font-black">Pilih Titik Pengiriman</h3>
              <p className="text-[10px] text-slate-400 mt-0.5">Geser peta untuk menentukan posisi kurir menghantar barang secara akurat.</p>
            </div>

            {/* Simulated interactive map layout */}
            <div className="h-60 w-full rounded-2xl bg-slate-900 border border-white/5 relative overflow-hidden flex items-center justify-center">
              {/* Map grid simulation background */}
              <div className="absolute inset-0 bg-[radial-gradient(#31184d_1.2px,transparent_1.2px)] [background-size:16px_16px] opacity-40" />
              
              {/* Map roads mock */}
              <div className="absolute top-1/3 left-0 right-0 h-4 bg-slate-800/80 -rotate-3 border-y border-white/5 flex items-center pl-6 text-[8px] font-bold text-slate-500">Jl. Kemang Raya</div>
              <div className="absolute top-0 bottom-0 left-1/3 w-4 bg-slate-800/80 rotate-12 border-x border-white/5 flex items-center justify-center text-[8px] font-bold text-slate-500 write-vertical">Gang Mawar</div>
              <div className="absolute bottom-1/4 left-0 right-0 h-4 bg-slate-800/80 rotate-6 border-y border-white/5" />

              {/* Pin marker */}
              <motion.div 
                animate={isPinningLocation ? { y: [-6, 0, -6] } : { y: 0 }}
                transition={{ duration: 0.8, repeat: Infinity }}
                className="z-10 flex flex-col items-center gap-1 cursor-pointer"
              >
                <MapPin className="w-8 h-8 text-brand-primary stroke-[2.5px] fill-brand-primary/20 drop-shadow-[0_4px_10px_rgba(255,23,116,0.6)]" />
                <span className="bg-brand-primary text-white font-extrabold text-[8px] px-1.5 py-0.5 rounded-md shadow-md border border-brand-primary-light/30">Kirim Ke Sini</span>
              </motion.div>

              {/* Coordinates label */}
              <div className="absolute bottom-3 left-3 right-3 bg-black/60 backdrop-blur-md px-3 py-1.5 rounded-lg border border-white/10 text-[9px] font-mono text-brand-primary-light flex items-center justify-between">
                <span>Koordinat Aktif:</span>
                <span>{pinCoordinates}</span>
              </div>
            </div>

            <div className="flex gap-2">
              <button 
                onClick={() => setIsMapModalOpen(false)}
                className={`flex-1 py-2.5 rounded-xl border text-xs font-bold text-center cursor-pointer ${
                  isDarkMode ? 'border-white/10 text-slate-400 hover:bg-white/5' : 'border-slate-350 text-slate-600 hover:bg-slate-100'
                }`}
              >
                Kembali
              </button>
              <button 
                onClick={handleSimulatePinLocation}
                disabled={isPinningLocation}
                className="flex-1 py-2.5 rounded-xl bg-brand-primary hover:bg-brand-primary-light text-white text-xs font-bold text-center shadow-lg cursor-pointer flex items-center justify-center gap-1 active:scale-95"
              >
                {isPinningLocation ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    Menyimpan Lokasi...
                  </>
                ) : (
                  'Konfirmasi Lokasi'
                )}
              </button>
            </div>
          </motion.div>
        </div>
      )}

    </div>
  )
}
