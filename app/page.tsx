'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'

export default function Home() {
  const [products, setProducts] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    fetch('/api/products').then(r => r.json()).then(data => {
      setProducts(data)
      setLoading(false)
    })
  }, [])

  async function reserve(productId: string, warehouseId: string) {
    const res = await fetch('/api/reservations', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ productId, warehouseId, quantity: 1 })
    })
    if (res.status === 409) { alert('Sorry, not enough stock!'); return }
    const data = await res.json()
    router.push(`/reservation/${data.id}`)
  }

  if (loading) return <div className="p-8 text-gray-500">Loading products...</div>

  return (
    <main className="p-8 max-w-2xl mx-auto">
      <h1 className="text-3xl font-bold mb-2">Allo Inventory</h1>
      <p className="text-gray-500 mb-8">Reserve a product for 10 minutes while you complete checkout.</p>
      {products.map((p: any) => (
        <div key={p.id} className="border rounded-xl p-5 mb-4 shadow-sm">
          <h2 className="text-xl font-semibold">{p.name}</h2>
          <p className="text-sm text-gray-400 mb-3">SKU: {p.sku}</p>
          {p.stockLevels.map((s: any) => (
            <div key={s.id} className="flex items-center justify-between py-2 border-t">
              <div>
                <span className="text-sm font-medium">{s.warehouse.name}</span>
                <span className={`ml-3 text-sm ${s.available === 0 ? 'text-red-500' : 'text-green-600'}`}>
                  {s.available} available
                </span>
              </div>
              <button
                onClick={() => reserve(p.id, s.warehouseId)}
                disabled={s.available === 0}
                className="px-4 py-1.5 bg-blue-600 text-white text-sm rounded-lg disabled:opacity-40 hover:bg-blue-700"
              >
                Reserve
              </button>
            </div>
          ))}
        </div>
      ))}
    </main>
  )
}