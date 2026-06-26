import { lazy, Suspense } from 'react'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'

// Create a client for TanStack Query
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      staleTime: 1000 * 60 * 5, // 5 minutes
    },
  },
})

// Route-Based Code Splitting via React.lazy
const Home = lazy(() => import('./pages/Home'))
const FormDemo = lazy(() => import('./pages/FormDemo'))
const SearchResults = lazy(() => import('./pages/SearchResults'))
const ProductDetail = lazy(() => import('./pages/ProductDetail'))
const StoreDetail = lazy(() => import('./pages/StoreDetail'))
const Checkout = lazy(() => import('./pages/Checkout'))
const OrderTracking = lazy(() => import('./pages/OrderTracking'))
const TransactionHistory = lazy(() => import('./pages/TransactionHistory'))
const NotFound = lazy(() => import('./pages/NotFound'))

// Router configuration
const router = createBrowserRouter([
  {
    path: '/',
    element: (
      <Suspense fallback={
        <div className="flex items-center justify-center min-h-screen bg-[#0a0410] text-[#f1e9f6]">
          <div className="w-8 h-8 border-4 border-brand-primary border-t-transparent rounded-full animate-spin"></div>
        </div>
      }>
        <Home />
      </Suspense>
    ),
  },
  {
    path: 'search',
    element: (
      <Suspense fallback={
        <div className="flex items-center justify-center min-h-screen bg-[#0a0410] text-[#f1e9f6]">
          <div className="w-8 h-8 border-4 border-brand-primary border-t-transparent rounded-full animate-spin"></div>
        </div>
      }>
        <SearchResults />
      </Suspense>
    ),
  },
  {
    path: 'product/:id',
    element: (
      <Suspense fallback={
        <div className="flex items-center justify-center min-h-screen bg-[#0a0410] text-[#f1e9f6]">
          <div className="w-8 h-8 border-4 border-brand-primary border-t-transparent rounded-full animate-spin"></div>
        </div>
      }>
        <ProductDetail />
      </Suspense>
    ),
  },
  {
    path: 'store/:id',
    element: (
      <Suspense fallback={
        <div className="flex items-center justify-center min-h-screen bg-[#0a0410] text-[#f1e9f6]">
          <div className="w-8 h-8 border-4 border-brand-primary border-t-transparent rounded-full animate-spin"></div>
        </div>
      }>
        <StoreDetail />
      </Suspense>
    ),
  },
  {
    path: 'checkout',
    element: (
      <Suspense fallback={
        <div className="flex items-center justify-center min-h-screen bg-[#0a0410] text-[#f1e9f6]">
          <div className="w-8 h-8 border-4 border-brand-primary border-t-transparent rounded-full animate-spin"></div>
        </div>
      }>
        <Checkout />
      </Suspense>
    ),
  },
  {
    path: 'track/:id',
    element: (
      <Suspense fallback={
        <div className="flex items-center justify-center min-h-screen bg-[#0a0410] text-[#f1e9f6]">
          <div className="w-8 h-8 border-4 border-brand-primary border-t-transparent rounded-full animate-spin"></div>
        </div>
      }>
        <OrderTracking />
      </Suspense>
    ),
  },
  {
    path: 'transactions',
    element: (
      <Suspense fallback={
        <div className="flex items-center justify-center min-h-screen bg-[#0a0410] text-[#f1e9f6]">
          <div className="w-8 h-8 border-4 border-brand-primary border-t-transparent rounded-full animate-spin"></div>
        </div>
      }>
        <TransactionHistory />
      </Suspense>
    ),
  },
  {
    path: 'form',
    element: (
      <Suspense fallback={
        <div className="flex items-center justify-center min-h-screen bg-[#0b0c10] text-slate-200">
          <div className="spinner"></div>
        </div>
      }>
        <FormDemo />
      </Suspense>
    ),
  },
  {
    path: '*',
    element: (
      <Suspense fallback={
        <div className="flex items-center justify-center min-h-screen bg-[#0b0c10] text-slate-200">
          <div className="spinner"></div>
        </div>
      }>
        <NotFound />
      </Suspense>
    ),
  },
])

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  )
}
