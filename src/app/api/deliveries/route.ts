import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { generateOrderNumber } from '@/lib/utils'
import { sendDeliveryScheduledEmail } from '@/lib/email'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const status = searchParams.get('status')

    const where: any = {}
    if (status) {
      where.status = status
    }

    const deliveries = await prisma.delivery.findMany({
      where,
      include: {
        customer: true,
        driver: {
          select: {
            id: true,
            name: true,
            email: true
          }
        },
        items: {
          include: {
            material: true
          }
        }
      },
      orderBy: {
        scheduledDate: 'desc'
      }
    })

    return NextResponse.json(deliveries)
  } catch (error) {
    console.error('Error fetching deliveries:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    console.log('Session:', JSON.stringify(session, null, 2))

    // Get or create a default system user for operations without authentication
    let createdById: string
    if (session?.user?.id) {
      createdById = session.user.id
    } else {
      // Find or create system user
      let systemUser = await prisma.user.findUnique({
        where: { email: 'system@mbstransport.internal' }
      })

      if (!systemUser) {
        const bcrypt = require('bcryptjs')
        const hashedPassword = await bcrypt.hash('system-auto-generated', 10)
        systemUser = await prisma.user.create({
          data: {
            email: 'system@mbstransport.internal',
            name: 'System User',
            password: hashedPassword,
            role: 'ADMIN'
          }
        })
        console.log('Created system user for deliveries')
      }
      createdById = systemUser.id
    }

    const body = await request.json()
    const {
      customerId,
      scheduledDate,
      pickupAddress,
      deliveryAddress,
      deliveryCity,
      deliveryPostal,
      driverId,
      purchaseOrder,
      salesOrder,
      items
    } = body

    const orderNumber = generateOrderNumber()

    const delivery = await prisma.delivery.create({
      data: {
        orderNumber,
        status: 'SCHEDULED',
        scheduledDate: new Date(scheduledDate),
        pickupAddress,
        deliveryAddress,
        deliveryCity,
        deliveryPostal,
        purchaseOrder: purchaseOrder || null,
        salesOrder: salesOrder || null,
        customerId,
        driverId: driverId || null,
        createdById: createdById,
        items: {
          create: items.map((item: any) => ({
            materialId: item.materialId,
            quantity: item.quantity
          }))
        }
      },
      include: {
        customer: true,
        driver: true,
        items: {
          include: {
            material: true
          }
        }
      }
    })

    // Send email notification to customer
    try {
      await sendDeliveryScheduledEmail({
        orderNumber: delivery.orderNumber,
        customerName: delivery.customer.name,
        customerEmail: delivery.customer.email,
        scheduledDate: new Date(delivery.scheduledDate).toLocaleString(),
        deliveryAddress: delivery.deliveryAddress,
        deliveryCity: delivery.deliveryCity,
        deliveryPostal: delivery.deliveryPostal,
        driverName: delivery.driver?.name,
        purchaseOrder: delivery.purchaseOrder || undefined,
        salesOrder: delivery.salesOrder || undefined,
        status: delivery.status
      })
    } catch (emailError) {
      console.error('Failed to send email notification:', emailError)
      // Don't fail the entire request if email fails
    }

    return NextResponse.json(delivery, { status: 201 })
  } catch (error: any) {
    console.error('Error creating delivery:', error)
    console.error('Error details:', error.message, error.stack)
    return NextResponse.json({
      error: 'Internal server error',
      details: error.message
    }, { status: 500 })
  }
}
