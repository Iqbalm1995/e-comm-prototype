import { useState, useEffect, useMemo } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { 
  ChevronLeft, 
  CheckCircle2, 
  Clock, 
  Phone, 
  Sun, 
  Moon, 
  Printer, 
  Building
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

export default function OrderTracking() {
  const { id: routeOrderId } = useParams()
  const navigate = useNavigate()

  // Theme Support
  const [isDarkMode, setIsDarkMode] = useState(() => {
    return localStorage.getItem('velvet_theme') !== 'light'
  })

  // Order Details loaded from Storage
  const [order, setOrder] = useState<OrderData | null>(null)

  // Simulation parameters
  const [secElapsed, setSecElapsed] = useState(0)
  const [etaMinutes, setEtaMinutes] = useState(15)

  // Sync theme
  useEffect(() => {
    localStorage.setItem('velvet_theme', isDarkMode ? 'dark' : 'light')
  }, [isDarkMode])

  // Load Order
  useEffect(() => {
    const saved = localStorage.getItem('velvet_current_order')
    if (saved) {
      const parsed = JSON.parse(saved) as OrderData
      // Ensure it matches orderId if ID is in the route
      if (!routeOrderId || parsed.orderId === routeOrderId) {
        setOrder(parsed)
      } else {
        navigate('/')
      }
    } else {
      navigate('/')
    }
  }, [routeOrderId, navigate])

  // Status Simulation Timer
  // Lives updates:
  // 0 - 5 seconds: order_received
  // 5 - 12 seconds: driver_assigned
  // 12 - 35 seconds: delivering
  // 35+ seconds: delivered
  useEffect(() => {
    if (!order) return

    const interval = setInterval(() => {
      setSecElapsed(prev => {
        const next = prev + 1
        
        let newStatus: OrderData['status'] = order.status
        let updatedPaid = order.payment.isPaid

        if (next >= 35) {
          newStatus = 'delivered'
          updatedPaid = true // COD is now paid upon delivery completion
        } else if (next >= 12) {
          newStatus = 'delivering'
        } else if (next >= 5) {
          newStatus = 'driver_assigned'
        }

        // Countdown ETA during delivery
        if (newStatus === 'delivering') {
          const progress = (next - 12) / (35 - 12)
          const remainingEta = Math.max(1, Math.round(15 * (1 - progress)))
          setEtaMinutes(remainingEta)
        } else if (newStatus === 'delivered') {
          setEtaMinutes(0)
        }

        if (newStatus !== order.status || updatedPaid !== order.payment.isPaid) {
          const updatedOrder: OrderData = {
            ...order,
            status: newStatus,
            payment: {
              ...order.payment,
              isPaid: updatedPaid
            }
          }
          setOrder(updatedOrder)
          localStorage.setItem('velvet_current_order', JSON.stringify(updatedOrder))
        }

        return next
      })
    }, 1000)

    return () => clearInterval(interval)
  }, [order])

  // Re-sync simulation if order loads later
  useEffect(() => {
    if (order) {
      // Find where simulation elapsed time should start depending on loaded state
      if (order.status === 'delivered') {
        setSecElapsed(40)
      } else if (order.status === 'delivering') {
        setSecElapsed(20)
      } else if (order.status === 'driver_assigned') {
        setSecElapsed(8)
      }
    }
  }, [order === null])

  // Driver detailed info mock
  const driverInfo = useMemo(() => {
    return {
      name: 'Rahmat Hidayat',
      rating: '4.95',
      vehicle: 'Honda Beat Hitam — B 3829 SJK',
      photoUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=60&ixlib=rb-4.0.3', // Driver portrait
      phone: '+62 812-3456-7890'
    }
  }, [])

  // Calculate animated coordinates for motorcycle indicator
  // Simulates progress along a pre-designed map path
  const motorcycleOffset = useMemo(() => {
    if (secElapsed < 12) return { x: 40, y: 180 } // At Store (Point A)
    if (secElapsed >= 35) return { x: 280, y: 60 } // At User Address (Point B)
    
    // Linearly interpolate coordinates along path nodes: (40, 180) -> (140, 160) -> (180, 100) -> (280, 60)
    const progress = (secElapsed - 12) / (35 - 12)
    
    if (progress < 0.3) {
      const p = progress / 0.3
      return {
        x: 40 + (140 - 40) * p,
        y: 180 + (160 - 180) * p
      }
    } else if (progress < 0.6) {
      const p = (progress - 0.3) / 0.3
      return {
        x: 140 + (180 - 140) * p,
        y: 160 + (100 - 160) * p
      }
    } else {
      const p = (progress - 0.6) / 0.4
      return {
        x: 180 + (280 - 180) * p,
        y: 100 + (60 - 100) * p
      }
    }
  }, [secElapsed])

  if (!order) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#0a0410] text-[#f1e9f6]">
        <div className="w-8 h-8 border-4 border-brand-primary border-t-transparent rounded-full animate-spin"></div>
      </div>
    )
  }

  // Print invoice helper
  const handlePrintInvoice = () => {
    window.print()
  }

  return (
    <div className={`min-h-screen font-sans antialiased transition-colors duration-500 pb-20 select-none print:bg-white print:text-black print:pb-0 ${
      isDarkMode ? 'bg-[#0a0410] text-[#f1e9f6]' : 'bg-slate-50 text-slate-900'
    }`}>
      {/* Background radial glow */}
      <div className="absolute top-0 left-0 right-0 h-[500px] bg-gradient-to-b from-brand-primary/10 via-[#31184D]/5 to-transparent pointer-events-none -z-10 print:hidden" />

      {/* TOP HEADER */}
      <nav className={`sticky top-0 z-45 backdrop-blur-md transition-colors border-b print:hidden ${
        isDarkMode ? 'bg-[#0a0410]/80 border-white/5' : 'bg-white/80 border-slate-200'
      }`}>
        <div className="max-w-7xl mx-auto px-4 md:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link 
              to="/" 
              className="flex items-center gap-1 text-xs font-bold text-slate-400 hover:text-brand-primary transition-all cursor-pointer bg-slate-500/10 px-3 py-1.5 rounded-lg border border-white/5 active:scale-95"
            >
              <ChevronLeft className="w-4 h-4" /> Kembali ke Beranda
            </Link>
          </div>

          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-brand-primary to-brand-primary-light flex items-center justify-center">
              <span className="text-white font-extrabold text-sm">V</span>
            </div>
            <span className="font-black tracking-tight text-sm">STATUS PENGIRIMAN</span>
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

      {/* CORE WRAPPER GRID */}
      <div className="max-w-7xl mx-auto px-4 md:px-8 mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* LEFT COLUMN: TRACKING & INTERACTIVE MAP (7 Cols) */}
        <div className="lg:col-span-7 flex flex-col gap-6 text-left print:hidden">
          
          {/* TRACKING TIMELINE & COURIER STATUS */}
          <motion.div 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className={`p-6 rounded-3xl border flex flex-col gap-6 ${
              isDarkMode ? 'bg-[#180e25]/90 border-white/5 shadow-2xl' : 'bg-white border-slate-200 shadow-lg'
            }`}
          >
            <div className="flex justify-between items-center pb-3 border-b border-slate-500/10">
              <div>
                <h3 className="text-base font-black">Status Pemesanan</h3>
                <p className="text-[10px] font-mono text-slate-400 mt-1">ORDER ID: {order.orderId}</p>
              </div>
              <div className="text-right">
                <span className={`text-xs font-black px-3.5 py-1.5 rounded-full border uppercase tracking-wider ${
                  order.status === 'delivered'
                    ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400'
                    : 'bg-brand-primary/15 border-brand-primary/35 text-brand-primary-light animate-pulse'
                }`}>
                  {order.status === 'order_received' && 'Pesanan Diterima'}
                  {order.status === 'driver_assigned' && 'Kurir Ditugaskan'}
                  {order.status === 'delivering' && 'Sedang Diantar'}
                  {order.status === 'delivered' && 'Tiba di Tujuan'}
                </span>
              </div>
            </div>

            {/* Simulated interactive roadmap map */}
            <div className="h-64 w-full rounded-2xl bg-slate-900 border border-white/5 relative overflow-hidden flex items-center justify-center">
              {/* Map grids */}
              <div className="absolute inset-0 bg-[radial-gradient(#31184d_1.2px,transparent_1.2px)] [background-size:16px_16px] opacity-40" />

              {/* Dotted delivery road path */}
              <svg className="absolute inset-0 w-full h-full" xmlns="http://www.w3.org/2000/svg">
                <path 
                  d="M 40 180 L 140 160 L 180 100 L 280 60" 
                  fill="none" 
                  stroke="#38bdf8" 
                  strokeWidth="3" 
                  strokeDasharray="6,6"
                  className="opacity-70"
                />
              </svg>

              {/* Point A (Store) */}
              <div className="absolute left-6 bottom-10 flex flex-col items-center gap-1 z-10">
                <div className="w-8 h-8 rounded-full bg-slate-800 border border-brand-primary flex items-center justify-center text-white text-xs font-black shadow-md shadow-brand-primary/20">
                  🏪
                </div>
                <span className="text-[8px] bg-slate-900 px-1 py-0.2 rounded border border-white/5 font-extrabold text-slate-350">Toko Velvet</span>
              </div>

              {/* Point B (User Home) */}
              <div className="absolute right-6 top-8 flex flex-col items-center gap-1 z-10">
                <div className="w-8 h-8 rounded-full bg-slate-800 border border-emerald-500 flex items-center justify-center text-white text-xs font-black shadow-md shadow-emerald-500/20">
                  🏠
                </div>
                <span className="text-[8px] bg-slate-900 px-1 py-0.2 rounded border border-white/5 font-extrabold text-slate-350">{order.shipping.addressName}</span>
              </div>

              {/* Motorcycle Courier Icon moving dynamically */}
              {order.status !== 'order_received' && (
                <motion.div 
                  animate={{
                    left: motorcycleOffset.x,
                    top: motorcycleOffset.y
                  }}
                  transition={{ type: 'spring', damping: 20, stiffness: 60 }}
                  className="absolute z-20 -ml-4 -mt-4 w-8 h-8 rounded-full bg-brand-primary flex items-center justify-center text-white text-sm shadow-xl shadow-brand-primary/60 border border-brand-primary-light/40"
                >
                  🏍️
                </motion.div>
              )}

              {/* Overlay simulation details */}
              <div className="absolute bottom-3 right-3 bg-black/75 backdrop-blur-md px-3.5 py-2 rounded-xl border border-white/10 text-left flex flex-col gap-0.5">
                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wide">Estimasi Tiba</span>
                <span className="text-xs font-black text-brand-primary-light">
                  {order.status === 'delivered' ? 'Tiba di Lokasi' : `${etaMinutes} Menit`}
                </span>
              </div>
            </div>

            {/* Courier Details card */}
            {order.status !== 'order_received' && (
              <div className={`p-4 rounded-2xl border flex flex-col sm:flex-row items-center gap-4 justify-between ${
                isDarkMode ? 'bg-slate-900/60 border-white/5' : 'bg-slate-50 border-slate-200'
              }`}>
                <div className="flex items-center gap-3">
                  <img 
                    src={driverInfo.photoUrl} 
                    alt={driverInfo.name} 
                    className="w-12 h-12 rounded-full object-cover border border-brand-primary/20"
                  />
                  <div>
                    <div className="flex items-center gap-1.5">
                      <h4 className="text-xs font-black text-slate-200 dark:text-slate-100">{driverInfo.name}</h4>
                      <span className="text-[9px] bg-brand-primary/10 text-brand-primary-light font-extrabold px-1 py-0.2 rounded border border-brand-primary/20">⭐ {driverInfo.rating}</span>
                    </div>
                    <p className="text-[10px] text-slate-400 mt-1">{driverInfo.vehicle}</p>
                  </div>
                </div>

                <div className="flex gap-2">
                  <a 
                    href={`tel:${driverInfo.phone}`}
                    className="px-3.5 py-2 rounded-xl border border-brand-primary text-brand-primary text-xs font-bold hover:bg-brand-primary/10 transition-all flex items-center gap-1.5 cursor-pointer active:scale-95"
                  >
                    <Phone className="w-3.5 h-3.5" /> Telepon
                  </a>
                </div>
              </div>
            )}

            {/* Timeline checklist */}
            <div className="flex flex-col gap-4 mt-2">
              <h4 className="text-xs font-black uppercase text-slate-400 tracking-wider">Perjalanan Paket</h4>
              
              <div className="flex flex-col gap-4 relative pl-5">
                {/* Visual vertical bar connecting steps */}
                <div className="absolute left-2.5 top-2.5 bottom-2.5 w-0.5 bg-slate-500/20" />

                {/* Step 1 */}
                <div className="flex items-start gap-4">
                  <div className={`absolute left-0 w-5.5 h-5.5 rounded-full border flex items-center justify-center text-white ${
                    secElapsed >= 0 ? 'bg-emerald-500 border-emerald-500' : 'bg-slate-800 border-white/5'
                  }`}>
                    <CheckCircle2 className="w-3.5 h-3.5 stroke-[3px]" />
                  </div>
                  <div>
                    <h5 className="text-xs font-bold text-slate-200 dark:text-slate-100">Pesanan Diterima</h5>
                    <p className="text-[10px] text-slate-400 mt-0.5">Sistem telah berhasil mencatat pesanan Anda. Menunggu verifikasi toko.</p>
                  </div>
                </div>

                {/* Step 2 */}
                <div className="flex items-start gap-4">
                  <div className={`absolute left-0 w-5.5 h-5.5 rounded-full border flex items-center justify-center text-white ${
                    secElapsed >= 5 ? 'bg-emerald-500 border-emerald-500' : 'bg-[#180e25] border-white/10'
                  }`}>
                    {secElapsed >= 5 ? <CheckCircle2 className="w-3.5 h-3.5 stroke-[3px]" /> : <Clock className="w-3.5 h-3.5 text-slate-500" />}
                  </div>
                  <div>
                    <h5 className="text-xs font-bold text-slate-250 dark:text-slate-100">Kurir Ditugaskan</h5>
                    <p className="text-[10px] text-slate-400 mt-0.5">
                      {secElapsed >= 5 
                        ? `Kurir partner atas nama ${driverInfo.name} sedang bergerak mengambil produk di Toko.` 
                        : 'Mencari kurir terdekat untuk menjemput pesanan Anda...'}
                    </p>
                  </div>
                </div>

                {/* Step 3 */}
                <div className="flex items-start gap-4">
                  <div className={`absolute left-0 w-5.5 h-5.5 rounded-full border flex items-center justify-center text-white ${
                    secElapsed >= 12 ? 'bg-emerald-500 border-emerald-500' : 'bg-[#180e25] border-white/10'
                  }`}>
                    {secElapsed >= 12 ? <CheckCircle2 className="w-3.5 h-3.5 stroke-[3px]" /> : <Clock className="w-3.5 h-3.5 text-slate-500" />}
                  </div>
                  <div>
                    <h5 className="text-xs font-bold text-slate-250 dark:text-slate-100">Sedang Diantar Ke Alamat Anda</h5>
                    <p className="text-[10px] text-slate-400 mt-0.5">
                      {secElapsed >= 12 
                        ? 'Kurir sedang dalam perjalanan ke lokasi tujuan Anda. Harap aktifkan nomor telepon.' 
                        : 'Menunggu penjemputan barang oleh kurir.'}
                    </p>
                  </div>
                </div>

                {/* Step 4 */}
                <div className="flex items-start gap-4">
                  <div className={`absolute left-0 w-5.5 h-5.5 rounded-full border flex items-center justify-center text-white ${
                    secElapsed >= 35 ? 'bg-emerald-500 border-emerald-500' : 'bg-[#180e25] border-white/10'
                  }`}>
                    {secElapsed >= 35 ? <CheckCircle2 className="w-3.5 h-3.5 stroke-[3px]" /> : <Clock className="w-3.5 h-3.5 text-slate-500" />}
                  </div>
                  <div>
                    <h5 className="text-xs font-bold text-slate-250 dark:text-slate-100">Pesanan Selesai / Tiba di Tujuan</h5>
                    <p className="text-[10px] text-slate-400 mt-0.5">
                      {secElapsed >= 35 
                        ? 'Paket telah diserahterimakan ke penerima. Terima kasih telah berbelanja di Velvet!' 
                        : 'Kurir belum sampai di lokasi tujuan Anda.'}
                    </p>
                  </div>
                </div>

              </div>
            </div>

          </motion.div>

        </div>

        {/* RIGHT COLUMN: TAX INVOICE CARD (5 Cols on desktop, 12 on mobile) */}
        <div className="lg:col-span-5 flex flex-col gap-6 text-left print:col-span-12 print:mt-0 print:border-none print:shadow-none">
          
          <motion.div 
            initial={{ opacity: 0, x: 15 }}
            animate={{ opacity: 1, x: 0 }}
            className={`p-6 rounded-3xl border flex flex-col gap-6 relative overflow-hidden print:border-none print:shadow-none print:p-0 ${
              isDarkMode ? 'bg-[#180e25]/90 border-white/5 shadow-2xl' : 'bg-white border-slate-200 shadow-lg'
            }`}
          >
            {/* Top invoice header */}
            <div className="flex justify-between items-start border-b border-slate-500/10 pb-4">
              <div>
                <h2 className="text-lg font-black tracking-tight text-slate-200 dark:text-white">FAKTUR INVOICE</h2>
                <p className="text-[10px] text-slate-450 mt-1 font-mono uppercase">ID: {order.orderId}</p>
                <p className="text-[9px] text-slate-500 mt-0.5">{new Date(order.createdAt).toLocaleString('id-ID')}</p>
              </div>

              {/* Print action trigger */}
              <button 
                onClick={handlePrintInvoice}
                className="p-2 rounded-xl bg-slate-550/10 hover:bg-slate-550/20 text-slate-300 transition-all cursor-pointer border border-slate-500/15 active:scale-95 print:hidden"
                title="Cetak Faktur Belanja"
              >
                <Printer className="w-4 h-4" />
              </button>
            </div>

            {/* Stamp Overlay */}
            <div className="absolute right-6 top-24 rotate-12 select-none pointer-events-none opacity-20 print:opacity-40">
              {order.payment.isPaid ? (
                <div className="border-4 border-emerald-500 text-emerald-500 font-black text-xl tracking-widest px-4 py-2 rounded-xl">
                  LUNAS
                </div>
              ) : (
                <div className="border-4 border-amber-500 text-amber-500 font-black text-lg tracking-widest px-4 py-1.5 rounded-xl uppercase text-center leading-tight">
                  BAYAR<br/>DI TEMPAT
                </div>
              )}
            </div>

            {/* Merchant / Customer Details */}
            <div className="grid grid-cols-2 gap-4 text-xs">
              <div className="flex flex-col gap-1">
                <span className="text-[9px] font-black uppercase text-slate-500 tracking-wider">Pengirim / Toko:</span>
                <span className="font-bold flex items-center gap-1"><Building className="w-3.5 h-3.5 text-slate-400" /> Velvet Store Partner</span>
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-[9px] font-black uppercase text-slate-500 tracking-wider">Penerima Paket:</span>
                <span className="font-bold text-slate-200 dark:text-white">{order.shipping.receiverName}</span>
                <span className="text-[10px] text-slate-400 font-semibold">{order.shipping.receiverPhone}</span>
              </div>

              <div className="col-span-2 flex flex-col gap-1 border-t border-slate-500/5 pt-2.5">
                <span className="text-[9px] font-black uppercase text-slate-500 tracking-wider">Alamat Hantar Tujuan:</span>
                <p className="text-[10px] text-slate-400 font-semibold leading-relaxed">{order.shipping.detailedAddress}</p>
                {order.shipping.coordinates && (
                  <span className="text-[9px] font-mono text-brand-primary-light mt-0.5">{order.shipping.coordinates}</span>
                )}
              </div>
            </div>

            {/* Invoice Line Items */}
            <div className="flex flex-col gap-2.5 border-t border-slate-500/10 pt-4">
              <span className="text-[9px] font-black uppercase text-slate-500 tracking-wider mb-1">Rincian Pembelian:</span>
              
              {order.items.map((item) => {
                const optionSurcharges = item.selectedOptions 
                  ? item.selectedOptions.reduce((sum, opt) => sum + opt.priceModifier, 0)
                  : 0
                const singlePrice = item.product.price + optionSurcharges

                return (
                  <div key={item.uniqueKey} className="flex justify-between items-start gap-4 text-xs py-1 border-b border-slate-500/5 last:border-none">
                    <div className="min-w-0">
                      <h4 className="font-bold truncate text-slate-200 dark:text-slate-100">{item.product.name}</h4>
                      {item.selectedOptions && item.selectedOptions.length > 0 && (
                        <p className="text-[9px] text-slate-450 truncate mt-0.5">
                          {item.selectedOptions.map(o => o.itemName).join(', ')}
                        </p>
                      )}
                      <span className="text-[10px] text-slate-450">{item.quantity} x Rp {singlePrice.toLocaleString('id-ID')}</span>
                    </div>
                    <span className="font-bold flex-shrink-0 text-slate-200 dark:text-slate-100">
                      Rp {(singlePrice * item.quantity).toLocaleString('id-ID')}
                    </span>
                  </div>
                )
              })}
            </div>

            {/* Calculations summaries */}
            <div className="flex flex-col gap-2.5 border-t border-slate-500/10 pt-4 text-xs font-semibold">
              <div className="flex justify-between items-center text-slate-450">
                <span>Subtotal Pembelian</span>
                <span>Rp {order.pricing.subtotal.toLocaleString('id-ID')}</span>
              </div>

              <div className="flex justify-between items-center text-slate-450">
                <span>Ongkos Kirim ({order.shipping.courier})</span>
                <span>Rp {order.pricing.shippingFee.toLocaleString('id-ID')}</span>
              </div>

              <div className="flex justify-between items-center text-slate-450">
                <span>Biaya Layanan & Penanganan</span>
                <span>Rp {order.pricing.serviceFee.toLocaleString('id-ID')}</span>
              </div>

              {order.pricing.discount > 0 && (
                <div className="flex justify-between items-center text-emerald-500">
                  <span>Hemat Diskon</span>
                  <span>- Rp {order.pricing.discount.toLocaleString('id-ID')}</span>
                </div>
              )}

              <div className="border-t border-slate-500/10 pt-3 flex justify-between items-center font-black text-sm text-slate-200 dark:text-white">
                <span>Total Biaya</span>
                <span className="text-brand-primary-light text-base">Rp {order.pricing.total.toLocaleString('id-ID')}</span>
              </div>
            </div>

            {/* Payment stamp description */}
            <div className={`p-3.5 rounded-2xl text-[10px] leading-relaxed font-semibold border ${
              order.payment.isPaid 
                ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-450' 
                : 'bg-amber-500/10 border-amber-500/20 text-amber-450'
            }`}>
              <div className="flex gap-2">
                <span className="text-xs">💳</span>
                <div className="text-left">
                  <p className="font-extrabold uppercase tracking-wider">
                    METODE: {order.payment.method}
                  </p>
                  <p className="mt-0.5 text-slate-400">
                    {order.payment.isPaid 
                      ? 'Pembayaran tunai sudah diserahkan ke kurir partner dan status order dinyatakan LUNAS.'
                      : `Harap siapkan uang tunai sebesar Rp ${order.pricing.total.toLocaleString('id-ID')} saat kurir partner tiba di lokasi Anda.`}
                  </p>
                </div>
              </div>
            </div>

            {/* Back button */}
            <Link 
              to="/"
              className="mt-2 w-full py-3 bg-gradient-to-r from-brand-primary to-brand-primary-light text-white font-bold text-xs uppercase tracking-wider rounded-xl text-center shadow-md hover:from-brand-primary-dark hover:to-brand-primary cursor-pointer active:scale-95 transition-all print:hidden"
            >
              Kembali ke Beranda
            </Link>

          </motion.div>
          
        </div>

      </div>

    </div>
  )
}
