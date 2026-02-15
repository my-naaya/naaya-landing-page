import { products } from '@/data/products';
import Image from 'next/image';
import Link from 'next/link';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  robots: {
    index: false,
    follow: false,
  },
  title: 'Naaya Admin Dashboard',
};

export default function AdminDashboard() {
  return (
    <div className="min-h-screen bg-gray-50 p-8 font-sans">
      <div className="max-w-7xl mx-auto">
        <header className="mb-8 flex justify-between items-center">
          <h1 className="text-3xl font-bold text-[#1a281f]">Naaya Admin Control</h1>
          <div className="text-sm text-gray-500">
            Total produits: <span className="font-semibold text-[#1a281f]">{products.length}</span>
          </div>
        </header>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#1a281f] text-white">
                <th className="p-4 font-semibold w-24 text-center">Image</th>
                <th className="p-4 font-semibold">Nom</th>
                <th className="p-4 font-semibold w-32 text-right">Prix</th>
                <th className="p-4 font-semibold">Slug (Lien)</th>
                <th className="p-4 font-semibold w-24 text-center">Features</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {products.map((product) => (
                <tr key={product.id} className="hover:bg-gray-50 transition-colors">
                  <td className="p-4 text-center align-middle">
                    <div className="relative w-16 h-16 mx-auto rounded-md overflow-hidden border border-gray-200">
                      {product.images[0] ? (
                        <Image
                          src={product.images[0]}
                          alt={product.name}
                          fill
                          className="object-cover"
                          sizes="64px"
                        />
                      ) : (
                        <div className="w-full h-full bg-gray-100 flex items-center justify-center text-xs text-gray-400">
                          N/A
                        </div>
                      )}
                    </div>
                  </td>
                  
                  <td className="p-4 font-medium text-gray-900 align-middle">
                    {product.name}
                    {product.isNew && (
                      <span className="ml-2 inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-800">
                        Nouveau
                      </span>
                    )}
                  </td>
                  
                  <td className="p-4 text-right font-mono text-gray-700 align-middle">
                    {product.price.toFixed(2)} €
                  </td>
                  
                  <td className="p-4 align-middle">
                    <Link 
                      href={`/produits/${product.slug}`}
                      target="_blank"
                      className="text-blue-600 hover:text-blue-800 hover:underline text-sm break-all"
                    >
                      /produits/{product.slug}
                    </Link>
                  </td>
                  
                  <td className="p-4 text-center text-gray-600 align-middle">
                    <span className={`inline-flex items-center justify-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      product.features.length > 0 ? 'bg-gray-100 text-gray-800' : 'bg-red-100 text-red-800'
                    }`}>
                      {product.features.length}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        
        <footer className="mt-8 text-center text-sm text-gray-400">
          Dashboard interne - Ne pas partager l'URL
        </footer>
      </div>
    </div>
  );
}
