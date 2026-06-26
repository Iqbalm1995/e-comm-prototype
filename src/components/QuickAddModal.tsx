import { useState, useEffect, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Plus, Minus, ShoppingCart, Star } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { Product } from '../data/mockData'
import { getStoreForProduct } from '../data/mockData'

export interface PilihedOptionSummary {
  groupName: string
  itemName: string
  priceModifier: number
}

interface QuickAddModalProps {
  product: Product | null
  isOpen: boolean
  onClose: () => void
  onAddToCart: (product: Product, quantity: number, options: PilihedOptionSummary[]) => void
  isDarkMode: boolean
}

export default function QuickAddModal({ product, isOpen, onClose, onAddToCart, isDarkMode }: QuickAddModalProps) {
  const [quantity, setQuantity] = useState(1)
  
  // Thing variant selections: key is group name, value is option name
  const [selectedVariants, setPilihedVariants] = useState<Record<string, string>>({})
  
  // Food & drink selections: key is option group name, value is array of selected option names
  const [selectedFoodOptions, setPilihedFoodOptions] = useState<Record<string, string[]>>({})

  // Reset/Initialize selection states when product changes
  useEffect(() => {
    if (!product) return
    
    setQuantity(1)
    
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

  // Dynamically calculate price
  const basePrice = product?.price || 0
  const surchargesSum = useMemo(() => {
    return activePilihedOptions.reduce((sum, item) => sum + item.priceModifier, 0)
  }, [activePilihedOptions])
  
  const finalSingleItemPrice = basePrice + surchargesSum
  const finalTotalPrice = finalSingleItemPrice * quantity

  // Food & drink toggling selection
  const handlePilihFoodOption = (groupName: string, itemName: string, maxSelections: number) => {
    setPilihedFoodOptions(prev => {
      const current = prev[groupName] || []
      
      if (maxSelections === 1) {
        return {
          ...prev,
          [groupName]: [itemName]
        }
      }
      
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

  const handleAddClick = () => {
    if (!product) return
    onAddToCart(product, quantity, activePilihedOptions)
    onClose()
  }

  if (!product) return null

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop blur */}
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/60 backdrop-blur-xs"
          />
          
          {/* Modal Container */}
          <motion.div 
            initial={{ scale: 0.93, opacity: 0, y: 10 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.93, opacity: 0, y: 10 }}
            transition={{ type: 'spring', damping: 25, stiffness: 220 }}
            className={`w-full max-w-lg rounded-3xl border shadow-2xl relative z-10 p-5 sm:p-6 overflow-y-auto max-h-[90vh] text-left select-none ${
              isDarkMode 
                ? 'bg-[#180e25]/95 backdrop-blur-xl border-white/10 text-slate-100' 
                : 'bg-white/95 backdrop-blur-xl border-[#31184D]/15 text-slate-800'
            }`}
          >
            {/* Header / Product Preview info */}
            <div className="flex justify-between items-start gap-4 mb-4 pb-3 border-b border-slate-500/10">
              <div className="flex gap-3">
                <div 
                  className="w-16 h-16 rounded-xl flex-shrink-0 flex items-center justify-center font-black text-white text-xs"
                  style={{ background: product.colorGradient }}
                >
                  V
                </div>
                <div className="flex flex-col min-w-0 justify-center">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-[9px] text-brand-primary uppercase font-black tracking-widest">{product.category}</span>
                    <span className="text-[9px] text-slate-500">•</span>
                    <Link 
                      to={`/store/${getStoreForProduct(product).id}`}
                      onClick={onClose}
                      className="text-[9px] text-slate-400 font-bold bg-slate-500/10 hover:bg-slate-500/20 hover:text-brand-primary transition-all px-1.5 py-0.2 rounded-md cursor-pointer"
                    >
                      🏪 {getStoreForProduct(product).name}
                    </Link>
                  </div>
                  <h3 className="text-base sm:text-lg font-black truncate leading-snug mt-0.5">{product.name}</h3>
                  <div className="flex items-center gap-1 mt-0.5">
                    <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                    <span className="text-xs font-extrabold">{product.rating}</span>
                    <span className="text-[10px] text-slate-400">({product.reviewsCount} ulasan)</span>
                  </div>
                </div>
              </div>
              <button 
                onClick={onClose} 
                className="p-1 rounded-lg hover:bg-slate-500/10 text-slate-400 hover:text-white cursor-pointer active:scale-95 transition-all"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Price Preview */}
            <div className="flex items-baseline gap-2 mb-4">
              <span className="text-2xl font-black text-brand-primary">Rp {finalSingleItemPrice.toLocaleString('id-ID')}</span>
              {product.originalPrice && (
                <span className="text-xs line-through text-slate-500 font-semibold">
                  Rp {(product.originalPrice + surchargesSum).toLocaleString('id-ID')}
                </span>
              )}
            </div>

            {/* Description Short */}
            <p className="text-xs text-slate-400 dark:text-slate-400 mb-5 leading-normal">
              {product.description}
            </p>

            {/* Configurator Content */}
            <div className="flex flex-col gap-4 overflow-y-auto max-h-[40vh] pr-1 py-1 scrollbar-thin">
              
              {/* Food Option Group */}
              {product.productType === 'food_drink' && product.foodOptions && product.foodOptions.map((optGroup, idx) => (
                <div key={idx} className="flex flex-col gap-1.5">
                  <div className="flex justify-between items-baseline">
                    <h4 className="text-[11px] font-black uppercase text-slate-400 tracking-wider">
                      {optGroup.name} {optGroup.required && <span className="text-[9px] text-brand-primary font-bold">(wajib)</span>}
                    </h4>
                    <span className="text-[9px] text-slate-500">
                      {optGroup.maxSelections === 1 ? 'Pilih 1' : `Max ${optGroup.maxSelections}`}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-0.5">
                    {optGroup.items.map((item, itemIdx) => {
                      const isPilihed = (selectedFoodOptions[optGroup.name] || []).includes(item.name)
                      const isMaxed = !isPilihed && (selectedFoodOptions[optGroup.name] || []).length >= optGroup.maxSelections
                      
                      return (
                        <button
                          key={itemIdx}
                          disabled={isMaxed}
                          onClick={() => handlePilihFoodOption(optGroup.name, item.name, optGroup.maxSelections)}
                          className={`flex items-center justify-between p-2.5 rounded-xl border text-[11px] font-bold text-left transition-all cursor-pointer ${
                            isPilihed 
                              ? 'bg-gradient-to-r from-brand-primary/10 to-brand-primary-light/5 border-brand-primary text-brand-primary-light shadow-md' 
                              : isMaxed
                                ? 'opacity-40 border-slate-500/10 cursor-not-allowed bg-slate-900/10'
                                : isDarkMode
                                  ? 'bg-[#31184D]/15 border-white/5 hover:border-white/20 text-slate-300'
                                  : 'bg-white border-slate-300 hover:border-brand-primary/30 text-slate-600'
                          }`}
                        >
                          <span className="truncate">{item.name}</span>
                          {item.priceModifier && item.priceModifier > 0 ? (
                            <span className="text-[9px] font-black text-brand-primary-light bg-brand-primary/10 px-1.5 py-0.5 rounded-md">
                              + Rp {item.priceModifier.toLocaleString('id-ID')}
                            </span>
                          ) : null}
                        </button>
                      )
                    })}
                  </div>
                </div>
              ))}

              {/* Thing Option Group */}
              {(!product.productType || product.productType === 'thing') && product.variants && product.variants.map((vGroup, idx) => (
                <div key={idx} className="flex flex-col gap-1.5">
                  <h4 className="text-[11px] font-black uppercase text-slate-400 tracking-wider">
                    {vGroup.name}
                  </h4>
                  
                  <div className="flex flex-wrap gap-2 mt-0.5">
                    {vGroup.options.map((opt, optIdx) => {
                      const isPilihed = selectedVariants[vGroup.name] === opt.name
                      return (
                        <button
                          key={optIdx}
                          onClick={() => setPilihedVariants(prev => ({ ...prev, [vGroup.name]: opt.name }))}
                          className={`px-3 py-2 rounded-xl border text-[11px] font-bold transition-all cursor-pointer active:scale-95 ${
                            isPilihed
                              ? 'bg-gradient-to-r from-brand-primary to-brand-primary-light border-brand-primary text-white shadow-lg shadow-brand-primary/15'
                              : isDarkMode
                                ? 'bg-[#31184D]/15 border-white/5 text-slate-300 hover:border-white/20'
                                : 'bg-white border-slate-300 text-slate-600 hover:border-brand-primary/30'
                          }`}
                        >
                          <span>{opt.name}</span>
                          {opt.priceModifier && opt.priceModifier > 0 ? (
                            <span className="ml-1 text-[8px] bg-white/20 text-white px-1.5 py-0.5 rounded-md">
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

            {/* Footer Add Actions */}
            <div className="flex items-center gap-4 mt-6 pt-4 border-t border-slate-500/10">
              {/* Quantity */}
              <div className="flex items-center border border-slate-500/20 rounded-xl p-1">
                <button 
                  onClick={() => setQuantity(q => Math.max(1, q - 1))}
                  className="p-1 hover:text-brand-primary transition-colors cursor-pointer"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="text-xs font-black w-8 text-center select-none">{quantity}</span>
                <button 
                  onClick={() => setQuantity(q => q + 1)}
                  className="p-1 hover:text-brand-primary transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Tambah ke Keranjang button */}
              <button 
                onClick={handleAddClick}
                className="flex-1 py-3 rounded-xl bg-gradient-to-r from-brand-primary to-brand-primary-light hover:from-brand-primary-dark hover:to-brand-primary text-white text-xs tracking-wider uppercase font-black shadow-lg shadow-brand-primary/20 hover:shadow-brand-primary/30 transition-all cursor-pointer text-center flex items-center justify-center gap-2 active:scale-98"
              >
                <ShoppingCart className="w-3.5 h-3.5" />
                <span>Tambah — Rp {finalTotalPrice.toLocaleString('id-ID')}</span>
              </button>
            </div>

          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
