import { Smartphone, Shirt, Home as HomeIcon, Sparkles, BookOpen, Gamepad2, Compass, Coffee } from 'lucide-react'

export interface ThingVariant {
  name: string // e.g. "Warna", "Ukuran"
  options: {
    name: string
    priceModifier?: number // Biaya tambahan dalam Rupiah
    sku?: string
  }[]
}

export interface FoodDrinkOption {
  name: string // e.g. "Ukuran Gelas", "Tingkat Gula", "Tingkat Es", "Topping"
  required: boolean
  maxSelections: number
  items: {
    name: string
    priceModifier?: number // Biaya tambahan Lv 2 dalam Rupiah
  }[]
}

export interface Review {
  id: string
  username: string
  rating: number
  date: string
  comment: string
  avatarColor: string
}

export interface Store {
  id: string
  name: string
  rating: number
  reviewsCount: number
  logoGradient: string
  logoText: string
  description: string
  location: string
  joinedYear: number
}

export const STORES: Store[] = [
  {
    id: 's-velvet-tech',
    name: 'Velvet Tech Hub',
    rating: 4.9,
    reviewsCount: 1840,
    logoGradient: 'linear-gradient(135deg, #FF1774 0%, #7B2CBF 100%)',
    logoText: 'VT',
    description: 'Kurator terkemuka untuk gadget futuristik, periferal kustom, dan perlengkapan audio kesetiaan tinggi.',
    location: 'Silicon District, CA',
    joinedYear: 2023
  },
  {
    id: 's-aura-fashion',
    name: 'Aura Velvet Atelier',
    rating: 4.7,
    reviewsCount: 1250,
    logoGradient: 'linear-gradient(135deg, #ec4899 0%, #f43f5e 100%)',
    logoText: 'AV',
    description: 'Pakaian kustom kelas atas, tekstur mewah, dan busana gaya hidup premium.',
    location: 'Milano Fashion Ave, IT',
    joinedYear: 2024
  },
  {
    id: 's-zenith-living',
    name: 'Zenith Home & Living',
    rating: 4.8,
    reviewsCount: 920,
    logoGradient: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
    logoText: 'ZH',
    description: 'Mengkurasi ruang hidup modern dengan peralatan ergonomis, gadget kesehatan, dan produk organik.',
    location: 'Nordic Valley, SE',
    joinedYear: 2022
  },
  {
    id: 's-velvet-delights',
    name: 'Velvet Gourmet Café',
    rating: 4.9,
    reviewsCount: 2310,
    logoGradient: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
    logoText: 'VG',
    description: 'Minuman gourmet buatan tangan, hidangan penutup artisanal, dan campuran penyegaran pilihan.',
    location: 'Foodie Boulevard, NY',
    joinedYear: 2024
  },
  {
    id: 's-daily-scroll',
    name: 'The Daily Scroll Co.',
    rating: 4.6,
    reviewsCount: 650,
    logoGradient: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)',
    logoText: 'DS',
    description: 'Alat tulis, jurnal premium, dan edisi literatur pilihan untuk intelektual modern.',
    location: 'Lexington Library St, MA',
    joinedYear: 2023
  }
]

export function getStoreForProduct(product: Product): Store {
  const storeId = product.storeId || 's-velvet-tech'
  return STORES.find(s => s.id === storeId) || STORES[0]
}

export interface Product {
  id: string
  name: string
  price: number
  originalPrice?: number
  rating: number
  reviewsCount: number
  category: string
  description: string
  colorGradient: string
  tag?: string
  storeId?: string
  
  // Extended details fields
  productType?: 'thing' | 'food_drink'
  soldCount?: number
  variants?: ThingVariant[]
  foodOptions?: FoodDrinkOption[]
  comments?: Review[]
}

export interface LiveStream {
  id: string
  streamer: string
  platform: string
  type: 'LIVE' | 'VIDEO'
  viewersOrDuration: string
  caption: string
  link: string
  colorGradient: string
}

export const CATEGORIES = [
  { id: 'all', label: 'Semua Produk', icon: Compass },
  { id: 'electronics', label: 'Gadget & Teknologi', icon: Smartphone },
  { id: 'fashion', label: 'Pakaian & Gaya', icon: Shirt },
  { id: 'home', label: 'Rumah & Gaya Hidup', icon: HomeIcon },
  { id: 'wellness', label: 'Kecantikan & Kesehatan', icon: Sparkles },
  { id: 'books', label: 'Buku & Alat Tulis', icon: BookOpen },
  { id: 'gaming', label: 'Gaming & Perlengkapan', icon: Gamepad2 },
  { id: 'food', label: 'Kuliner Velvet', icon: Coffee }
]

const RAW_PROMO_PRODUCTS: Product[] = [
  { 
    id: 'p1', 
    name: 'AeroBuds Pro Max', 
    price: 1350000, 
    originalPrice: 2250000, 
    rating: 4.8, 
    reviewsCount: 320, 
    category: 'electronics', 
    tag: 'HEMAT 40%', 
    colorGradient: 'linear-gradient(135deg, #FF1774 0%, #FF8008 100%)', 
    description: 'Earbud nirkabel dengan Active Noise Canceling (ANC) tingkat lanjut dan kontrol suara transparan yang imersif.',
    productType: 'thing',
    soldCount: 1540,
    variants: [
      {
        name: 'Warna',
        options: [
          { name: 'Carbon Black', priceModifier: 0 },
          { name: 'Velvet Crimson', priceModifier: 75000 },
          { name: 'Platinum Silver', priceModifier: 0 }
        ]
      },
      {
        name: 'Casing Pelindung',
        options: [
          { name: 'Casing Standar', priceModifier: 0 },
          { name: 'Casing Kulit Premium (Pengisian Nirkabel)', priceModifier: 220000 }
        ]
      }
    ],
    comments: [
      { id: 'r1', username: 'alex_tech', rating: 5, date: '2026-06-22', comment: 'Bass luar biasa dan peredam bisingnya top. Warna Crimson terlihat sangat mewah!', avatarColor: '#FF1774' },
      { id: 'r2', username: 'gadget_review', rating: 4.5, date: '2026-06-19', comment: 'Baterai tahan seharian penuh. Nilai uang yang sangat baik.', avatarColor: '#31184D' }
    ]
  },
  { 
    id: 'p2', 
    name: 'ChargeBank 30K Powerbank', 
    price: 590000, 
    originalPrice: 890000, 
    rating: 4.7, 
    reviewsCount: 142, 
    category: 'electronics', 
    tag: 'HEMAT 33%', 
    colorGradient: 'linear-gradient(135deg, #31184D 0%, #FF1774 100%)', 
    description: 'Pengisi daya portabel kapasitas ultra-tinggi dengan output Power Delivery 45W cepat.' 
  },
  { 
    id: 'p3', 
    name: 'Keyboard Quantum Mekanikal', 
    price: 1790000, 
    originalPrice: 2500000, 
    rating: 4.9, 
    reviewsCount: 98, 
    category: 'gaming', 
    tag: 'HARGA TERBAIK', 
    colorGradient: 'linear-gradient(135deg, #8A2387 0%, #E94057 50%, #F27121 100%)', 
    description: 'Sakelar linear hot-swappable dengan keycap PBT double-shot premium dan pencahayaan RGB.',
    productType: 'thing',
    soldCount: 420,
    variants: [
      {
        name: 'Jenis Switch',
        options: [
          { name: 'Linear Red Switch', priceModifier: 0 },
          { name: 'Tactile Brown Switch', priceModifier: 0 },
          { name: 'Clicky Blue Switch', priceModifier: 0 }
        ]
      }
    ],
    comments: [
      { id: 'c3', username: 'GamerRudi', rating: 5, date: '2026-06-18', comment: 'Sangat responsif dan suara ketikannya memuaskan sekali.', avatarColor: '#8A2387' }
    ]
  },
  { 
    id: 'p4', 
    name: 'Jam Tangan Pintar Chronos Fit', 
    price: 2250000, 
    originalPrice: 3450000, 
    rating: 4.6, 
    reviewsCount: 215, 
    category: 'electronics', 
    tag: 'PROMO FLASH', 
    colorGradient: 'linear-gradient(135deg, #00C6FF 0%, #0072FF 100%)', 
    description: 'Pelacak kebugaran sepanjang hari dengan SpO2, pemantau jantung, dan layar AMOLED kustom.' 
  },
  { 
    id: 'p5', 
    name: 'Termos Vakum Hydra 40oz', 
    price: 440000, 
    originalPrice: 680000, 
    rating: 4.8, 
    reviewsCount: 512, 
    category: 'home', 
    tag: 'PENAWARAN PANAS', 
    colorGradient: 'linear-gradient(135deg, #11998e 0%, #38ef7d 100%)', 
    description: 'Botol air baja tahan karat dinding ganda menjaga air tetap dingin hingga 24 jam.' 
  },
  { 
    id: 'p6', 
    name: 'ZenPod Lavender Humidifier', 
    price: 360000, 
    originalPrice: 590000, 
    rating: 4.5, 
    reviewsCount: 88, 
    category: 'wellness', 
    tag: 'DISKON 35%', 
    colorGradient: 'linear-gradient(135deg, #7F00FF 0%, #E100FF 100%)', 
    description: 'Pelembab udara kabut dingin ultrasonik dengan lampu LED ambient yang menenangkan.' 
  },
  { 
    id: 'p7', 
    name: 'Headset Reality Virtual OptiView VR', 
    price: 4500000, 
    originalPrice: 5990000, 
    rating: 4.7, 
    reviewsCount: 64, 
    category: 'gaming', 
    tag: 'HEMAT RP1.5JT', 
    colorGradient: 'linear-gradient(135deg, #3a7bd5 0%, #3a6073 100%)', 
    description: 'Headset VR mandiri dengan resolusi ultra-tajam dan suara surround 3D imersif.' 
  },
  { 
    id: 'p8', 
    name: 'Mouse Gaming Ringan HyperGrip', 
    price: 750000, 
    originalPrice: 1190000, 
    rating: 4.8, 
    reviewsCount: 175, 
    category: 'gaming', 
    tag: 'HEMAT 38%', 
    colorGradient: 'linear-gradient(135deg, #d53369 0%, #cbad6d 100%)', 
    description: 'Desain sarang lebah ultra-ringan dengan sensor optik presisi tinggi 26K DPI.' 
  },
  { 
    id: 'p9', 
    name: 'Strip Lampu LED Pintar PrismRGB', 
    price: 290000, 
    originalPrice: 440000, 
    rating: 4.4, 
    reviewsCount: 203, 
    category: 'home', 
    tag: 'HARGA MINI', 
    colorGradient: 'linear-gradient(135deg, #f12711 0%, #f5af19 100%)', 
    description: 'Strip lampu pintar yang dikendalikan WiFi dengan sinkronisasi musik dan asisten suara.' 
  },
  { 
    id: 'p10', 
    name: 'Stand Laptop Portabel FlexiDesk', 
    price: 510000, 
    originalPrice: 740000, 
    rating: 4.6, 
    reviewsCount: 110, 
    category: 'home', 
    tag: 'SPESIAL', 
    colorGradient: 'linear-gradient(135deg, #4b6cb7 0%, #182848 100%)', 
    description: 'Dudukan laptop aluminium ergonomis dengan sudut dan tinggi yang dapat disesuaikan.' 
  }
]

const RAW_POPULAR_PRODUCTS: Product[] = [
  { 
    id: 'pop1', 
    name: 'Kamera Aksi UltraHD 4K', 
    price: 2990000, 
    rating: 4.8, 
    reviewsCount: 420, 
    category: 'electronics', 
    tag: 'POPULER', 
    colorGradient: 'linear-gradient(135deg, #f953c6 0%, #b91d73 100%)', 
    description: 'Kamera aksi tahan air dengan stabilisasi gambar hyper-smooth untuk petualangan Anda.' 
  },
  { 
    id: 'pop2', 
    name: 'Selimut Hangat Nordic Cozy', 
    price: 1050000, 
    rating: 4.9, 
    reviewsCount: 231, 
    category: 'home', 
    tag: 'RATING TINGGI', 
    colorGradient: 'linear-gradient(135deg, #4CA1AF 0%, #C4E0E5 100%)', 
    description: 'Selimut rajut katun organik berbobot tebal untuk kehangatan ruang tamu yang bergaya.' 
  },
  { 
    id: 'pop3', 
    name: 'Pengering Rambut Nova Pro Ionic', 
    price: 2390000, 
    rating: 4.7, 
    reviewsCount: 188, 
    category: 'wellness', 
    tag: 'TERLARIS', 
    colorGradient: 'linear-gradient(135deg, #fc00ff 0%, #00ffab 100%)', 
    description: 'Pengering rambut ion negatif berkecepatan tinggi dengan kontrol suhu konstan yang aman.' 
  },
  { 
    id: 'pop4', 
    name: 'Kursi Kantor Ergonomis ErgoSoft', 
    price: 3750000, 
    rating: 4.8, 
    reviewsCount: 312, 
    category: 'home', 
    tag: 'ERGONOMIS', 
    colorGradient: 'linear-gradient(135deg, #1f4037 0%, #99f2c8 100%)', 
    description: 'Kursi jaring bernapas dengan penyangga pinggang premium dan bantalan busa memori.' 
  },
  { 
    id: 'pop5', 
    name: 'Pembuat Kopi Pintar BioBrew', 
    price: 1950000, 
    rating: 4.6, 
    reviewsCount: 94, 
    category: 'home', 
    tag: 'PINTAR', 
    colorGradient: 'linear-gradient(135deg, #43C6AC 0%, #191654 100%)', 
    description: 'Mesin kopi otomatis dengan pengaturan jadwal pembuatan langsung dari aplikasi ponsel.' 
  },
  { 
    id: 'pop6', 
    name: 'Penjernih Udara PureAir HEPA', 
    price: 1350000, 
    rating: 4.8, 
    reviewsCount: 256, 
    category: 'home', 
    tag: 'RATING TINGGI', 
    colorGradient: 'linear-gradient(135deg, #F3904F 0%, #3B4371 100%)', 
    description: 'Pembersih udara filter HEPA asli yang menangkap 99,97% debu, asap, dan alergen.' 
  },
  { 
    id: 'pop7', 
    name: 'Dompet Kartu Luxe Leather', 
    price: 680000, 
    rating: 4.5, 
    reviewsCount: 167, 
    category: 'fashion', 
    tag: 'TREN', 
    colorGradient: 'linear-gradient(135deg, #83a4d4 0%, #b6fbff 100%)', 
    description: 'Dompet kartu ramping buatan tangan dari kulit sapi premium dengan perlindungan RFID.',
    productType: 'thing',
    soldCount: 850,
    variants: [
      {
        name: 'Jenis Kulit',
        options: [
          { name: 'Kulit Sapi Classic', priceModifier: 0 },
          { name: 'Kulit Saffiano Kustom', priceModifier: 110000 }
        ]
      }
    ],
    comments: [
      { id: 'r3', username: 'leather_craft', rating: 5, date: '2026-06-21', comment: 'Kulit berkualitas sangat tinggi. Jahitannya rapi dan terlihat bersih!', avatarColor: '#83a4d4' }
    ]
  },
  { 
    id: 'pop8', 
    name: 'Sepatu Trail Running Apex Grip', 
    price: 2050000, 
    rating: 4.7, 
    reviewsCount: 120, 
    category: 'fashion', 
    tag: 'OUTDOOR', 
    colorGradient: 'linear-gradient(135deg, #30CFD0 0%, #330867 100%)', 
    description: 'Sepatu lari lintas alam tahan air dengan sol luar karet yang memiliki cengkeraman tinggi.' 
  },
  { 
    id: 'pop9', 
    name: 'Sikat Gigi Listrik SonicBrush', 
    price: 890000, 
    rating: 4.7, 
    reviewsCount: 302, 
    category: 'wellness', 
    tag: 'REKOMENDASI', 
    colorGradient: 'linear-gradient(135deg, #FF4B2B 0%, #FF416C 100%)', 
    description: 'Sikat gigi listrik sonic dengan 5 mode pembersihan dan pengatur waktu interval otomatis.' 
  },
  { 
    id: 'pop10', 
    name: 'Karet Latihan Resistansi CoreFit', 
    price: 360000, 
    rating: 4.9, 
    reviewsCount: 618, 
    category: 'wellness', 
    tag: 'FITNESS', 
    colorGradient: 'linear-gradient(135deg, #02AAB0 0%, #00CDAC 100%)', 
    description: 'Karet latihan kain rajutan tugas berat untuk latihan fisik dan pembentukan otot.' 
  }
]

const RAW_RECOMMENDED_PRODUCTS: Product[] = [
  { id: 'rec1', name: 'Ring Light Selfie GlowUp', price: 530000, rating: 4.5, reviewsCount: 118, category: 'electronics', colorGradient: 'linear-gradient(135deg, #3F51B5 0%, #03A9F4 100%)', description: 'Lampu ring LED 10 inci dengan tripod tinggi yang dapat dipanjangkan untuk siaran langsung.' },
  { id: 'rec2', name: 'Ransel Travel Nomad Anti-Maling', price: 1190000, rating: 4.8, reviewsCount: 194, category: 'fashion', colorGradient: 'linear-gradient(135deg, #607D8B 0%, #CFD8DC 100%)', description: 'Tas ransel tahan air dengan kunci sandi bawaan dan port pengisian USB luar.' },
  { id: 'rec3', name: 'Botol Minum Baja Minimalis', price: 330000, rating: 4.7, reviewsCount: 288, category: 'home', colorGradient: 'linear-gradient(135deg, #009688 0%, #80CBC4 100%)', description: 'Termos minum stainless steel dengan isolasi vakum untuk menjaga suhu air.' },
  { id: 'rec4', name: 'Sabuk Monitor Jantung PulseBeat', price: 740000, rating: 4.6, reviewsCount: 85, category: 'wellness', colorGradient: 'linear-gradient(135deg, #E91E63 0%, #F8BBD0 100%)', description: 'Sabuk dada pelacak detak jantung yang presisi untuk olahraga dan analisis olahraga.' },
  { id: 'rec5', name: 'Lilin Aromaterapi Woodland Soy', price: 270000, rating: 4.8, reviewsCount: 154, category: 'home', colorGradient: 'linear-gradient(135deg, #FFC107 0%, #FFE082 100%)', description: 'Lilin wangi lilin kedelai alami dengan aroma hutan pinus yang menenangkan pikiran.' },
  { id: 'rec6', name: 'Earbud Nirkabel Olahraga FocusBuds', price: 1490000, rating: 4.7, reviewsCount: 104, category: 'electronics', colorGradient: 'linear-gradient(135deg, #00E676 0%, #B9F6CA 100%)', description: 'Earbud olahraga tahan air dengan pengait telinga silikon yang aman untuk aktivitas intens.' },
  { id: 'rec7', name: 'Matras Yoga Kepadatan Tinggi FitForm', price: 480000, rating: 4.8, reviewsCount: 220, category: 'wellness', colorGradient: 'linear-gradient(135deg, #9C27B0 0%, #E1BEE7 100%)', description: 'Matras yoga bahan TPE ramah lingkungan yang antiselip dan dilengkapi garis panduan.' },
  { id: 'rec8', name: 'Meja Lipat Laptop Bambu', price: 420000, rating: 4.4, reviewsCount: 76, category: 'home', colorGradient: 'linear-gradient(135deg, #795548 0%, #D7CCC8 100%)', description: 'Meja laptop lipat dari bambu dengan kemiringan yang dapat diatur dan lubang sirkulasi udara.' },
  { id: 'rec9', name: 'Serum Wajah Hidrasi HydroGlow', price: 390000, rating: 4.6, reviewsCount: 140, category: 'wellness', colorGradient: 'linear-gradient(135deg, #FF9800 0%, #FFE0B2 100%)', description: 'Serum hidrasi mendalam dengan Asam Hialuronat untuk mencerahkan kulit wajah.' },
  { id: 'rec10', name: 'Kantong Organizer Travel (Set isi 6)', price: 290000, rating: 4.7, reviewsCount: 310, category: 'fashion', colorGradient: 'linear-gradient(135deg, #2196F3 0%, #BBDEFB 100%)', description: 'Tas kompresi pengatur barang bawaan koper untuk perjalanan yang rapi dan teratur.' },
  { id: 'rec11', name: 'Stand Pengisi Daya Nirkabel Cepat 15W', price: 440000, rating: 4.5, reviewsCount: 92, category: 'electronics', colorGradient: 'linear-gradient(135deg, #4CAF50 0%, #C8E6C9 100%)', description: 'Dudukan pengisi daya nirkabel bersertifikat Qi dengan orientasi pengisian ganda.' },
  { id: 'rec12', name: 'Sandal Kamar Cozy Slip-on Empuk', price: 380000, rating: 4.8, reviewsCount: 202, category: 'fashion', colorGradient: 'linear-gradient(135deg, #9E9E9E 0%, #F5F5F5 100%)', description: 'Sandal rumah dengan bantalan busa memori tebal yang nyaman untuk bersantai.' }
]

const RAW_FOOD_PRODUCTS: Product[] = [
  {
    id: 'f1',
    name: 'Velvet Rose Latte',
    price: 98000,
    originalPrice: 120000,
    rating: 4.9,
    reviewsCount: 312,
    category: 'food',
    tag: 'PROMO CAFE',
    colorGradient: 'linear-gradient(135deg, #e65c00 0%, #F9D423 100%)',
    description: 'Espresso mewah buatan barista yang dipadukan dengan ekstrak mawar organik, susu krim pilihan, dan kelopak bunga kering di atasnya.',
    productType: 'food_drink',
    soldCount: 1250,
    foodOptions: [
      {
        name: 'Tingkat Kemanisan',
        required: true,
        maxSelections: 1,
        items: [
          { name: 'Manis Normal', priceModifier: 0 },
          { name: 'Kurang Manis (Less Sugar)', priceModifier: 0 },
          { name: 'Tanpa Gula (Unsweetened)', priceModifier: 0 }
        ]
      },
      {
        name: 'Suhu Penyajian',
        required: true,
        maxSelections: 1,
        items: [
          { name: 'Es Dingin', priceModifier: 0 },
          { name: 'Hangat (Hot)', priceModifier: 0 }
        ]
      },
      {
        name: 'Topping Tambahan (Lv 2)',
        required: false,
        maxSelections: 2,
        items: [
          { name: 'Cheese Foam Gurih', priceModifier: 15000 },
          { name: 'Mutiara Boba Kenyalku', priceModifier: 10000 },
          { name: 'Ekstra Espresso Shot', priceModifier: 22000 }
        ]
      }
    ],
    comments: [
      { id: 'c1', username: 'KopiKurniawan', rating: 5, date: '2026-06-25', comment: 'Rasa mawarnya berpadu sempurna dengan espressonya. Sangat unik dan enak!', avatarColor: '#e65c00' },
      { id: 'c2', username: 'Lina_Foodie', rating: 4.8, date: '2026-06-22', comment: 'Cheese foam tambahannya wajib dicoba, memberikan sensasi rasa asin yang pas.', avatarColor: '#F9D423' }
    ]
  },
  {
    id: 'f2',
    name: 'Charcoal Espresso Macchiato',
    price: 90000,
    rating: 4.8,
    reviewsCount: 145,
    category: 'food',
    tag: 'EKSKLUSIF',
    colorGradient: 'linear-gradient(135deg, #141E30 0%, #243B55 100%)',
    description: 'Minuman espresso tebal dengan sentuhan arang aktif bambu hitam organik dan busa susu krim lembut.',
    productType: 'food_drink',
    soldCount: 430,
    foodOptions: [
      {
        name: 'Tingkat Kemanisan',
        required: true,
        maxSelections: 1,
        items: [
          { name: 'Manis Normal', priceModifier: 0 },
          { name: 'Tanpa Gula', priceModifier: 0 }
        ]
      }
    ]
  },
  {
    id: 'f3',
    name: 'Matcha Cream Latte Organik',
    price: 105000,
    rating: 4.7,
    reviewsCount: 220,
    category: 'food',
    colorGradient: 'linear-gradient(135deg, #5a3f37 0%, #2c7744 100%)',
    description: 'Bubuk matcha Uji Jepang kelas seremonial murni dikocok dengan susu gandum organik berkualitas tinggi.',
    productType: 'food_drink',
    soldCount: 960,
    foodOptions: [
      {
        name: 'Jenis Susu',
        required: true,
        maxSelections: 1,
        items: [
          { name: 'Susu Gandum (Oat Milk)', priceModifier: 0 },
          { name: 'Susu Almond (Almond Milk)', priceModifier: 18000 },
          { name: 'Susu Sapi Segar', priceModifier: -8000 }
        ]
      }
    ]
  },
  {
    id: 'f4',
    name: 'Crimson Velvet Croissant',
    price: 72000,
    rating: 4.9,
    reviewsCount: 380,
    category: 'food',
    tag: 'POPULER',
    colorGradient: 'linear-gradient(135deg, #e53935 0%, #e35d5b 100%)',
    description: 'Croissant merah bertekstur renyah dengan isian krim keju manis buatan koki pastry kami.',
    productType: 'food_drink',
    soldCount: 2200
  },
  {
    id: 'f5',
    name: 'Carpaccio Salmon Asap Bun',
    price: 148000,
    rating: 4.6,
    reviewsCount: 96,
    category: 'food',
    tag: 'DAGING UTAMA',
    colorGradient: 'linear-gradient(135deg, #ff7e5f 0%, #feb47b 100%)',
    description: 'Salmon asap segar diiris tipis dengan keju krim dill, tomat ceri, dan caper dalam roti brioche mentega.',
    productType: 'food_drink',
    soldCount: 380
  },
  {
    id: 'f6',
    name: 'Quiche Jamur Truffle Artisanal',
    price: 135000,
    rating: 4.8,
    reviewsCount: 167,
    category: 'food',
    colorGradient: 'linear-gradient(135deg, #70e1f5 0%, #ffd194 100%)',
    description: 'Pai gurih dengan krim telur lembut, potongan jamur kancing, keju Gruyere, dan minyak truffle putih aromatik.',
    productType: 'food_drink',
    soldCount: 540
  },
  {
    id: 'f7',
    name: 'Elderflower Hibiscus Cold Brew',
    price: 88000,
    rating: 4.5,
    reviewsCount: 104,
    category: 'food',
    colorGradient: 'linear-gradient(135deg, #ED213A 0%, #93291E 100%)',
    description: 'Teh kembang sepatu yang diseduh dingin dengan ekstrak elderflower manis, buah persik kering, dan daun mint.',
    productType: 'food_drink',
    soldCount: 620
  },
  {
    id: 'f8',
    name: 'Kue Belgian Dark Chocolate Gateau',
    price: 120000,
    rating: 4.9,
    reviewsCount: 290,
    category: 'food',
    tag: 'BEST SELLER',
    colorGradient: 'linear-gradient(135deg, #2C3E50 0%, #FD746C 100%)',
    description: 'Kue cokelat Belgia gelap berlapis dengan ganache cokelat pekat dan lapisan stroberi segar di atasnya.',
    productType: 'food_drink',
    soldCount: 1450
  },
  {
    id: 'f9',
    name: 'Sourdough Wagyu Daging Asap',
    price: 225000,
    rating: 4.8,
    reviewsCount: 112,
    category: 'food',
    tag: 'PREMIUM',
    colorGradient: 'linear-gradient(135deg, #200122 0%, #6f0000 100%)',
    description: 'Irisan tipis daging sapi Wagyu premium panggang dengan mustard Dijon, keju Swiss meleleh, dan roti sourdough panggang garing.',
    productType: 'food_drink',
    soldCount: 290
  },
  {
    id: 'f10',
    name: 'Peach Blossom Soda Infusi',
    price: 102000,
    rating: 4.8,
    reviewsCount: 110,
    category: 'food',
    tag: 'TEH BUNGA SODA',
    colorGradient: 'linear-gradient(135deg, #ff9966 0%, #ff5e62 100%)',
    description: 'Soda berkarbonasi dengan infusi persik putih manis, buah persik kering, dan tangkai rosemary segar.',
    productType: 'food_drink',
    soldCount: 780,
    foodOptions: [
      {
        name: 'Tingkat Gula',
        required: true,
        maxSelections: 1,
        items: [
          { name: 'Gula Standar', priceModifier: 0 },
          { name: 'Setengah Gula', priceModifier: 0 },
          { name: 'Tanpa Gula', priceModifier: 0 }
        ]
      }
    ],
    comments: [
      { id: 'c11', username: 'TeaLoverJane', rating: 5, date: '2026-06-20', comment: 'Sangat menyegarkan di siang hari. Campuran rasa persik dan daun rosemary sangat pas.', avatarColor: '#ff9966' }
    ]
  }
]

export const LIVE_STREAMS: LiveStream[] = [
  { id: 'lv1', streamer: 'Glow & Co.', platform: 'Shopee Live', type: 'LIVE', viewersOrDuration: '2.4K penonton', caption: 'Tutorial makeup langsung & diskon produk kecantikan 25%!', link: 'https://shopee.co.id', colorGradient: 'linear-gradient(to bottom, rgba(49,24,77,0.1), rgba(255,23,116,0.95))' },
  { id: 'lv2', streamer: 'TechSpace', platform: 'TikTok Shop', type: 'LIVE', viewersOrDuration: '1.8K penonton', caption: 'Bongkar isi casing AeroBuds Pro Max secara langsung!', link: 'https://tiktok.com', colorGradient: 'linear-gradient(to bottom, rgba(49,24,77,0.1), rgba(123,44,191,0.95))' },
  { id: 'lv3', streamer: 'StyleVibe', platform: 'Instagram Shop', type: 'VIDEO', viewersOrDuration: '12:40 menit', caption: 'Panduan padu padan busana musim panas 2026', link: 'https://instagram.com', colorGradient: 'linear-gradient(to bottom, rgba(49,24,77,0.1), rgba(255,128,8,0.95))' },
  { id: 'lv4', streamer: 'GamingHub', platform: 'YouTube Shop', type: 'LIVE', viewersOrDuration: '5.1K penonton', caption: 'Tes bermain game kompetitif pakai Keyboard Quantum Mekanikal!', link: 'https://youtube.com', colorGradient: 'linear-gradient(to bottom, rgba(49,24,77,0.1), rgba(138,35,135,0.95))' },
  { id: 'lv5', streamer: 'CozyHome', platform: 'TikTok Shop', type: 'LIVE', viewersOrDuration: '920 penonton', caption: 'Review selimut katun rajutan Nordic di studio kami', link: 'https://tiktok.com', colorGradient: 'linear-gradient(to bottom, rgba(49,24,77,0.1), rgba(233,64,87,0.95))' },
  { id: 'lv6', streamer: 'SportFit', platform: 'Shopee Live', type: 'VIDEO', viewersOrDuration: '08:15 menit', caption: 'Gerakan dasar latihan otot menggunakan karet resistansi', link: 'https://shopee.co.id', colorGradient: 'linear-gradient(to bottom, rgba(49,24,77,0.1), rgba(20,184,166,0.95))' },
  { id: 'lv7', streamer: 'AromaTherapy', platform: 'Instagram Shop', type: 'LIVE', viewersOrDuration: '1.1K penonton', caption: 'Menenangkan pikiran dengan ZenPod Lavender humidifier', link: 'https://instagram.com', colorGradient: 'linear-gradient(to bottom, rgba(49,24,77,0.1), rgba(127,0,255,0.95))' },
  { id: 'lv8', streamer: 'BookHaven', platform: 'YouTube Shop', type: 'VIDEO', viewersOrDuration: '15:30 menit', caption: 'Rekomendasi jurnal dan alat tulis terbaik pertengahan tahun', link: 'https://youtube.com', colorGradient: 'linear-gradient(to bottom, rgba(49,24,77,0.1), rgba(244,63,94,0.95))' },
  { id: 'lv9', streamer: 'ApexShoes', platform: 'TikTok Shop', type: 'LIVE', viewersOrDuration: '3.2K penonton', caption: 'Uji ketahanan sol sepatu Apex Grip di medan berlumpur', link: 'https://tiktok.com', colorGradient: 'linear-gradient(to bottom, rgba(49,24,77,0.1), rgba(58,123,213,0.95))' },
  { id: 'lv10', streamer: 'BioBrew', platform: 'Shopee Live', type: 'LIVE', viewersOrDuration: '1.5K penonton', caption: 'Demo menyeduh kopi pagi otomatis dengan Pembuat Kopi Pintar', link: 'https://shopee.co.id', colorGradient: 'linear-gradient(to bottom, rgba(49,24,77,0.1), rgba(67,198,172,0.95))' }
]

const assignStoreId = (p: Product): Product => {
  let storeId = 's-velvet-tech'
  if (p.category === 'electronics' || p.category === 'gaming') {
    storeId = 's-velvet-tech'
  } else if (p.category === 'fashion') {
    storeId = 's-aura-fashion'
  } else if (p.category === 'home' || p.category === 'wellness') {
    storeId = 's-zenith-living'
  } else if (p.category === 'food') {
    storeId = 's-velvet-delights'
  } else if (p.category === 'books') {
    storeId = 's-daily-scroll'
  }
  return { ...p, storeId }
}

export const PROMO_PRODUCTS = RAW_PROMO_PRODUCTS.map(assignStoreId)
export const POPULAR_PRODUCTS = RAW_POPULAR_PRODUCTS.map(assignStoreId)
export const RECOMMENDED_PRODUCTS = RAW_RECOMMENDED_PRODUCTS.map(assignStoreId)
export const FOOD_PRODUCTS = RAW_FOOD_PRODUCTS.map(assignStoreId)

export const ALL_PRODUCTS = [...PROMO_PRODUCTS, ...POPULAR_PRODUCTS, ...RECOMMENDED_PRODUCTS, ...FOOD_PRODUCTS]
