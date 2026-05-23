import { PrismaClient } from '@prisma/client'
const prisma = new PrismaClient()

async function main() {
  const wh1 = await prisma.warehouse.create({
    data: { name: 'Mumbai Warehouse', location: 'Mumbai' }
  })
  const wh2 = await prisma.warehouse.create({
    data: { name: 'Delhi Warehouse', location: 'Delhi' }
  })
  const p1 = await prisma.product.create({
    data: { name: 'Wireless Headphones', sku: 'SKU-001' }
  })
  const p2 = await prisma.product.create({
    data: { name: 'Mechanical Keyboard', sku: 'SKU-002' }
  })
  const p3 = await prisma.product.create({
    data: { name: 'USB-C Hub', sku: 'SKU-003' }
  })
  await prisma.stockLevel.createMany({ data: [
    { productId: p1.id, warehouseId: wh1.id, total: 10 },
    { productId: p1.id, warehouseId: wh2.id, total: 5 },
    { productId: p2.id, warehouseId: wh1.id, total: 3 },
    { productId: p2.id, warehouseId: wh2.id, total: 7 },
    { productId: p3.id, warehouseId: wh1.id, total: 15 },
  ]})
  console.log('✅ Seeded successfully!')
}

main().catch(console.error).finally(() => prisma.$disconnect())