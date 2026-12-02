import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-4">
      <h2 className="text-4xl font-black text-slate-900 mb-2">404</h2>
      <p className="text-sm text-slate-600 mb-6">ບໍ່ພົບໜ້າທີ່ທ່ານຕ້ອງການ (Page Not Found)</p>
      <Link
        href="/"
        className="px-6 py-2.5 bg-brand-blue text-white font-bold text-xs rounded-xl shadow-md"
      >
        ກັບສູ່ໜ້າຫຼັກ (Go Home)
      </Link>
    </div>
  );
}
