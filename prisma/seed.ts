import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('Seeding database...')

  // Create admin user
  const adminPassword = await bcrypt.hash('admin123', 10)
  const admin = await prisma.user.upsert({
    where: { email: 'admin@mbs.co.nz' },
    update: {},
    create: {
      email: 'admin@mbs.co.nz',
      name: 'Admin User',
      role: 'ADMIN',
      password: adminPassword
    }
  })

  // Create dispatcher user
  const dispatcherPassword = await bcrypt.hash('dispatcher123', 10)
  const dispatcher = await prisma.user.upsert({
    where: { email: 'dispatcher@mbs.co.nz' },
    update: {},
    create: {
      email: 'dispatcher@mbs.co.nz',
      name: 'Sarah Dispatcher',
      role: 'DISPATCHER',
      password: dispatcherPassword
    }
  })

  // Create driver users
  const driverPassword = await bcrypt.hash('driver123', 10)
  const driver1 = await prisma.user.upsert({
    where: { email: 'driver1@mbs.co.nz' },
    update: {},
    create: {
      email: 'driver1@mbs.co.nz',
      name: 'Mike Driver',
      role: 'DRIVER',
      password: driverPassword
    }
  })

  const driver2 = await prisma.user.upsert({
    where: { email: 'driver2@mbs.co.nz' },
    update: {},
    create: {
      email: 'driver2@mbs.co.nz',
      name: 'John Transport',
      role: 'DRIVER',
      password: driverPassword
    }
  })

  // Create customers
  const customer1 = await prisma.customer.upsert({
    where: { email: 'wilson@constructions.co.nz' },
    update: {},
    create: {
      name: 'Wilson Constructions',
      email: 'wilson@constructions.co.nz',
      phone: '+64 9 123 4567',
      address: '123 Building Street',
      city: 'Auckland',
      postalCode: '1010'
    }
  })

  const customer2 = await prisma.customer.upsert({
    where: { email: 'smith@architecture.co.nz' },
    update: {},
    create: {
      name: 'Smith Architecture',
      email: 'smith@architecture.co.nz',
      phone: '+64 9 234 5678',
      address: '456 Design Avenue',
      city: 'Wellington',
      postalCode: '6011'
    }
  })

  const customer3 = await prisma.customer.upsert({
    where: { email: 'brown@builders.co.nz' },
    update: {},
    create: {
      name: 'Brown Builders Ltd',
      email: 'brown@builders.co.nz',
      phone: '+64 3 345 6789',
      address: '789 Construction Road',
      city: 'Christchurch',
      postalCode: '8011'
    }
  })

  // Create materials
  const material1 = await prisma.material.upsert({
    where: { sku: 'STEEL-001' },
    update: {},
    create: {
      name: 'Steel Beams',
      sku: 'STEEL-001',
      category: 'Structural',
      description: 'Heavy-duty steel I-beams for structural support',
      quantity: 150,
      unit: 'pieces',
      weight: 250.5
    }
  })

  const material2 = await prisma.material.upsert({
    where: { sku: 'GLASS-002' },
    update: {},
    create: {
      name: 'Architectural Glass Panels',
      sku: 'GLASS-002',
      category: 'Glazing',
      description: 'Double-glazed architectural glass panels',
      quantity: 200,
      unit: 'm²',
      weight: 50.0
    }
  })

  const material3 = await prisma.material.upsert({
    where: { sku: 'TIMBER-003' },
    update: {},
    create: {
      name: 'Engineered Timber',
      sku: 'TIMBER-003',
      category: 'Structural',
      description: 'Laminated engineered timber for structural use',
      quantity: 300,
      unit: 'm',
      weight: 180.0
    }
  })

  const material4 = await prisma.material.upsert({
    where: { sku: 'CONC-004' },
    update: {},
    create: {
      name: 'Precast Concrete Panels',
      sku: 'CONC-004',
      category: 'Concrete',
      description: 'High-strength precast concrete wall panels',
      quantity: 80,
      unit: 'pieces',
      weight: 500.0
    }
  })

  // Create deliveries
  const delivery1 = await prisma.delivery.create({
    data: {
      orderNumber: 'MBS-20241112-001',
      status: 'SCHEDULED',
      scheduledDate: new Date('2024-11-15'),
      pickupAddress: 'MBS Warehouse, 10 Industrial Way, Auckland',
      deliveryAddress: '123 Building Street',
      deliveryCity: 'Auckland',
      deliveryPostal: '1010',
      customerId: customer1.id,
      driverId: driver1.id,
      createdById: admin.id,
      items: {
        create: [
          { materialId: material1.id, quantity: 20 },
          { materialId: material3.id, quantity: 50 }
        ]
      }
    }
  })

  const delivery2 = await prisma.delivery.create({
    data: {
      orderNumber: 'MBS-20241112-002',
      status: 'IN_TRANSIT',
      scheduledDate: new Date('2024-11-13'),
      pickupAddress: 'MBS Warehouse, 10 Industrial Way, Auckland',
      deliveryAddress: '456 Design Avenue',
      deliveryCity: 'Wellington',
      deliveryPostal: '6011',
      currentLat: -41.2865,
      currentLng: 174.7762,
      customerId: customer2.id,
      driverId: driver2.id,
      createdById: dispatcher.id,
      items: {
        create: [
          { materialId: material2.id, quantity: 30 }
        ]
      }
    }
  })

  const delivery3 = await prisma.delivery.create({
    data: {
      orderNumber: 'MBS-20241112-003',
      status: 'DELIVERED',
      scheduledDate: new Date('2024-11-10'),
      completedDate: new Date('2024-11-10T14:30:00'),
      pickupAddress: 'MBS Warehouse, 10 Industrial Way, Auckland',
      deliveryAddress: '789 Construction Road',
      deliveryCity: 'Christchurch',
      deliveryPostal: '8011',
      customerId: customer3.id,
      driverId: driver1.id,
      createdById: dispatcher.id,
      items: {
        create: [
          { materialId: material4.id, quantity: 15 },
          { materialId: material1.id, quantity: 10 }
        ]
      }
    }
  })

  console.log('Database seeded successfully!')
  console.log('\nDemo login credentials:')
  console.log('Admin: admin@mbs.co.nz / admin123')
  console.log('Dispatcher: dispatcher@mbs.co.nz / dispatcher123')
  console.log('Driver: driver1@mbs.co.nz / driver123')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
