import { prisma } from '@/lib/prisma'
import { NextResponse } from 'next/server'

export async function GET() {
  try {
    // Release expired reservations
    const expired = await prisma.reservation.findMany({
      where: { status: 'PENDING', expiresAt: { lt: new Date() } }
    })
    for (const r of expired) {
      await prisma.$transaction([
        prisma.stockLevel.update({
          where: { productId_warehouseId: { productId: r.productId, warehouseId: r.warehouseId } },
          data: { reserved: { decrement: r.quantity } }
        }),
        prisma.reservation.update({ where: { id: r.id }, data: { status: 'RELEASED' } })
      ])
    }

    const products = await prisma.product.findMany({
      include: { stockLevels: { include: { warehouse: true } } }
    })
    const result = products.map(p => ({
      ...p,
      stockLevels: p.stockLevels.map(s => ({ ...s, available: s.total - s.reserved }))
    }))
    return NextResponse.json(result)
  } catch (error) {
    console.error(error)
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}