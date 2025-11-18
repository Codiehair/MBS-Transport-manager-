import { Resend } from 'resend'

// Initialize Resend with API key from environment variables (only if key exists)
const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null

export interface DeliveryEmailData {
  orderNumber: string
  customerName: string
  customerEmail: string
  scheduledDate: string
  deliveryAddress: string
  deliveryCity: string
  deliveryPostal: string
  driverName?: string
  purchaseOrder?: string
  salesOrder?: string
  status: string
}

export async function sendDeliveryScheduledEmail(data: DeliveryEmailData) {
  if (!resend) {
    console.log('Resend API key not configured - skipping email notification')
    return
  }

  try {
    await resend.emails.send({
      from: 'MBS Transport <noreply@mbstransport.com>',
      to: data.customerEmail,
      subject: `Delivery Scheduled - Order #${data.orderNumber}`,
      html: `
        <h2>Delivery Scheduled</h2>
        <p>Dear ${data.customerName},</p>
        <p>Your delivery has been scheduled with the following details:</p>

        <table style="border-collapse: collapse; margin: 20px 0;">
          <tr>
            <td style="padding: 8px; font-weight: bold;">Order Number:</td>
            <td style="padding: 8px;">${data.orderNumber}</td>
          </tr>
          ${data.purchaseOrder ? `
          <tr>
            <td style="padding: 8px; font-weight: bold;">Purchase Order:</td>
            <td style="padding: 8px;">${data.purchaseOrder}</td>
          </tr>
          ` : ''}
          ${data.salesOrder ? `
          <tr>
            <td style="padding: 8px; font-weight: bold;">Sales Order:</td>
            <td style="padding: 8px;">${data.salesOrder}</td>
          </tr>
          ` : ''}
          <tr>
            <td style="padding: 8px; font-weight: bold;">Scheduled Date:</td>
            <td style="padding: 8px;">${data.scheduledDate}</td>
          </tr>
          <tr>
            <td style="padding: 8px; font-weight: bold;">Delivery Address:</td>
            <td style="padding: 8px;">${data.deliveryAddress}, ${data.deliveryCity}, ${data.deliveryPostal}</td>
          </tr>
        </table>

        <p>You will receive updates as your delivery progresses.</p>

        <p>Best regards,<br>MBS Architectural Transport Team</p>
      `
    })
    console.log('Delivery scheduled email sent to:', data.customerEmail)
  } catch (error) {
    console.error('Failed to send delivery scheduled email:', error)
  }
}

export async function sendDeliveryInTransitEmail(data: DeliveryEmailData) {
  if (!resend) {
    console.log('Resend API key not configured - skipping email notification')
    return
  }

  try {
    await resend.emails.send({
      from: 'MBS Transport <noreply@mbstransport.com>',
      to: data.customerEmail,
      subject: `Delivery In Transit - Order #${data.orderNumber}`,
      html: `
        <h2>Your Delivery is On the Way</h2>
        <p>Dear ${data.customerName},</p>
        <p>Your delivery (Order #${data.orderNumber}) is now in transit.</p>

        ${data.driverName ? `<p><strong>Driver:</strong> ${data.driverName}</p>` : ''}

        <p><strong>Delivery Address:</strong><br>
        ${data.deliveryAddress}<br>
        ${data.deliveryCity}, ${data.deliveryPostal}</p>

        <p>Your delivery should arrive as scheduled on ${data.scheduledDate}.</p>

        <p>Best regards,<br>MBS Architectural Transport Team</p>
      `
    })
    console.log('Delivery in-transit email sent to:', data.customerEmail)
  } catch (error) {
    console.error('Failed to send in-transit email:', error)
  }
}

export async function sendDeliveryCompletedEmail(data: DeliveryEmailData & { photoUrl?: string }) {
  if (!resend) {
    console.log('Resend API key not configured - skipping email notification')
    return
  }

  try {
    await resend.emails.send({
      from: 'MBS Transport <noreply@mbstransport.com>',
      to: data.customerEmail,
      subject: `Delivery Completed - Order #${data.orderNumber}`,
      html: `
        <h2>Delivery Completed</h2>
        <p>Dear ${data.customerName},</p>
        <p>Your delivery (Order #${data.orderNumber}) has been completed successfully.</p>

        <table style="border-collapse: collapse; margin: 20px 0;">
          <tr>
            <td style="padding: 8px; font-weight: bold;">Order Number:</td>
            <td style="padding: 8px;">${data.orderNumber}</td>
          </tr>
          ${data.purchaseOrder ? `
          <tr>
            <td style="padding: 8px; font-weight: bold;">Purchase Order:</td>
            <td style="padding: 8px;">${data.purchaseOrder}</td>
          </tr>
          ` : ''}
          ${data.salesOrder ? `
          <tr>
            <td style="padding: 8px; font-weight: bold;">Sales Order:</td>
            <td style="padding: 8px;">${data.salesOrder}</td>
          </tr>
          ` : ''}
          <tr>
            <td style="padding: 8px; font-weight: bold;">Delivered By:</td>
            <td style="padding: 8px;">${data.driverName || 'N/A'}</td>
          </tr>
          <tr>
            <td style="padding: 8px; font-weight: bold;">Delivery Address:</td>
            <td style="padding: 8px;">${data.deliveryAddress}, ${data.deliveryCity}, ${data.deliveryPostal}</td>
          </tr>
        </table>

        ${data.photoUrl ? `
        <p><strong>Proof of Delivery:</strong></p>
        <img src="${data.photoUrl}" alt="Proof of delivery" style="max-width: 400px; border: 1px solid #ddd; border-radius: 8px;" />
        ` : ''}

        <p>Thank you for choosing MBS Architectural.</p>

        <p>Best regards,<br>MBS Architectural Transport Team</p>
      `
    })
    console.log('Delivery completed email sent to:', data.customerEmail)
  } catch (error) {
    console.error('Failed to send delivery completed email:', error)
  }
}

export async function sendDriverAssignmentEmail(driverEmail: string, data: DeliveryEmailData) {
  if (!resend) {
    console.log('Resend API key not configured - skipping email notification')
    return
  }

  try {
    await resend.emails.send({
      from: 'MBS Transport <noreply@mbstransport.com>',
      to: driverEmail,
      subject: `New Delivery Assignment - Order #${data.orderNumber}`,
      html: `
        <h2>New Delivery Assignment</h2>
        <p>Dear ${data.driverName},</p>
        <p>You have been assigned to a new delivery:</p>

        <table style="border-collapse: collapse; margin: 20px 0;">
          <tr>
            <td style="padding: 8px; font-weight: bold;">Order Number:</td>
            <td style="padding: 8px;">${data.orderNumber}</td>
          </tr>
          ${data.purchaseOrder ? `
          <tr>
            <td style="padding: 8px; font-weight: bold;">Purchase Order:</td>
            <td style="padding: 8px;">${data.purchaseOrder}</td>
          </tr>
          ` : ''}
          ${data.salesOrder ? `
          <tr>
            <td style="padding: 8px; font-weight: bold;">Sales Order:</td>
            <td style="padding: 8px;">${data.salesOrder}</td>
          </tr>
          ` : ''}
          <tr>
            <td style="padding: 8px; font-weight: bold;">Customer:</td>
            <td style="padding: 8px;">${data.customerName}</td>
          </tr>
          <tr>
            <td style="padding: 8px; font-weight: bold;">Scheduled Date:</td>
            <td style="padding: 8px;">${data.scheduledDate}</td>
          </tr>
          <tr>
            <td style="padding: 8px; font-weight: bold;">Delivery Address:</td>
            <td style="padding: 8px;">${data.deliveryAddress}, ${data.deliveryCity}, ${data.deliveryPostal}</td>
          </tr>
        </table>

        <p>Please log in to the system to view full delivery details and update status.</p>

        <p>Best regards,<br>MBS Architectural Dispatch Team</p>
      `
    })
    console.log('Driver assignment email sent to:', driverEmail)
  } catch (error) {
    console.error('Failed to send driver assignment email:', error)
  }
}
