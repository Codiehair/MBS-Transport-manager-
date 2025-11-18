import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import {
  sendDeliveryInTransitEmail,
  sendDeliveryCompletedEmail,
  sendDriverAssignmentEmail
} from '@/lib/email'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const delivery = await prisma.delivery.findUnique({
      where: { id: params.id },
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
        },
        notes: {
          orderBy: {
            createdAt: 'desc'
          }
        }
      }
    })

    if (!delivery) {
      return NextResponse.json({ error: 'Delivery not found' }, { status: 404 })
    }

    return NextResponse.json(delivery)
  } catch (error) {
    console.error('Error fetching delivery:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json()
    const updates: any = {}

    // Get original delivery to compare changes
    const originalDelivery = await prisma.delivery.findUnique({
      where: { id: params.id },
      include: {
        customer: true,
        driver: true
      }
    })

    if (!originalDelivery) {
      return NextResponse.json({ error: 'Delivery not found' }, { status: 404 })
    }

    const statusChanged = body.status && body.status !== originalDelivery.status
    const driverAssigned = body.driverId !== undefined &&
                          body.driverId !== originalDelivery.driverId &&
                          body.driverId !== null

    if (body.status) updates.status = body.status
    if (body.driverId !== undefined) updates.driverId = body.driverId
    if (body.currentLat !== undefined) updates.currentLat = body.currentLat
    if (body.currentLng !== undefined) updates.currentLng = body.currentLng
    if (body.purchaseOrder !== undefined) updates.purchaseOrder = body.purchaseOrder
    if (body.salesOrder !== undefined) updates.salesOrder = body.salesOrder
    if (body.proofOfDeliveryPhoto !== undefined) updates.proofOfDeliveryPhoto = body.proofOfDeliveryPhoto
    if (body.deliverySignature !== undefined) updates.deliverySignature = body.deliverySignature
    if (body.status === 'DELIVERED') updates.completedDate = new Date()

    const delivery = await prisma.delivery.update({
      where: { id: params.id },
      data: updates,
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

    // Send email notifications based on changes
    try {
      const emailData = {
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
      }

      // Send email when status changes to IN_TRANSIT
      if (statusChanged && body.status === 'IN_TRANSIT') {
        await sendDeliveryInTransitEmail(emailData)
      }

      // Send email when status changes to DELIVERED
      if (statusChanged && body.status === 'DELIVERED') {
        await sendDeliveryCompletedEmail({
          ...emailData,
          photoUrl: delivery.proofOfDeliveryPhoto || undefined
        })
      }

      // Send email when driver is assigned
      if (driverAssigned && delivery.driver) {
        await sendDriverAssignmentEmail(delivery.driver.email, emailData)
      }
    } catch (emailError) {
      console.error('Failed to send email notification:', emailError)
      // Don't fail the entire request if email fails
    }

    return NextResponse.json(delivery)
  } catch (error) {
    console.error('Error updating delivery:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
