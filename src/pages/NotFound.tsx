import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <div className="flex justify-center items-center min-h-[450px] p-4">
      <div className="bg-card-bg backdrop-blur-xl border border-border-default rounded-2xl p-8 shadow-2xl max-w-[450px] w-full flex flex-col items-center text-center gap-4 transition-all duration-300 hover:border-white/15 hover:shadow-brand-purple/15 hover:-translate-y-1">
        <h1 className="text-8xl font-black bg-gradient-to-r from-brand-rose to-rose-300 bg-clip-text text-transparent drop-shadow-[0_0_12px_rgba(244,63,94,0.3)] m-0">
          404
        </h1>
        <h2 className="text-2xl font-bold text-slate-100">Halaman Tidak Ditemukan</h2>
        <p className="text-slate-400 text-sm leading-relaxed">
          Halaman yang Anda cari tidak ada atau telah dipindahkan.
        </p>
        <Link 
          to="/" 
          className="mt-2 px-6 py-2.5 rounded-lg bg-brand-purple text-white font-semibold shadow-lg shadow-brand-purple/20 hover:bg-brand-purple/90 transition-all duration-200"
        >
          Kembali ke Beranda
        </Link>
      </div>
    </div>
  )
}
