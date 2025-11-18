# Email Notifications Setup Guide

## Overview

The MBS Transport Manager uses **Resend** for email notifications. Resend is a modern email API with a generous free tier and excellent deliverability.

## Why Resend?

- **FREE TIER**: 3,000 emails/month, 100 emails/day
- **No credit card required** for free tier
- **Simple setup**: Just one API key needed
- **High deliverability**: Better than SendGrid for transactional emails
- **Clean API**: Easy to use and maintain

## Email Notifications Included

The system automatically sends emails for:

1. **Delivery Scheduled** - When a new delivery is created
   - Sent to: Customer
   - Includes: Order number, PO/SO numbers, scheduled date, delivery address

2. **Delivery In Transit** - When driver marks delivery as in transit
   - Sent to: Customer
   - Includes: Order number, driver name, expected delivery time

3. **Delivery Completed** - When delivery is marked as delivered
   - Sent to: Customer
   - Includes: Proof of delivery photo, completion time, driver name

4. **Driver Assignment** - When a driver is assigned to a delivery
   - Sent to: Driver
   - Includes: Order details, customer info, delivery address, scheduled time

## Setup Instructions

### Step 1: Create Resend Account (2 minutes)

1. Go to [resend.com](https://resend.com)
2. Click "Sign Up" (free, no credit card required)
3. Verify your email address

### Step 2: Get API Key (1 minute)

1. Log in to Resend dashboard
2. Go to "API Keys" section
3. Click "Create API Key"
4. Name it "MBS Transport Manager"
5. Copy the API key (starts with `re_...`)

### Step 3: Add to Environment Variables (30 seconds)

1. Open `.env` file in your project root
2. Add this line:
   ```
   RESEND_API_KEY="re_your_actual_api_key_here"
   ```
3. Replace `re_your_actual_api_key_here` with your actual API key
4. Save the file

### Step 4: Verify Domain (Optional - For Production)

For development, you can send emails from `onboarding@resend.dev`. For production:

1. Go to Resend dashboard → "Domains"
2. Click "Add Domain"
3. Enter your domain (e.g., `mbsarchitectural.com`)
4. Add the DNS records shown
5. Wait for verification (usually 5-10 minutes)
6. Update email templates in `src/lib/email.ts` to use your domain:
   ```typescript
   from: 'MBS Transport <noreply@mbsarchitectural.com>'
   ```

### Step 5: Test Emails (2 minutes)

1. Restart your development server:
   ```bash
   npm run dev
   ```

2. Create a test delivery in the dashboard

3. Check your email inbox (and spam folder!)

4. You should receive a "Delivery Scheduled" email

## Email Templates Customization

Email templates are in `src/lib/email.ts`. You can customize:

- **From address**: Change `from: 'MBS Transport <noreply@mbstransport.com>'`
- **Subject lines**: Edit the `subject` field
- **Email content**: Modify the HTML in each template
- **Branding**: Add your logo, colors, company info

Example customization:
```typescript
export async function sendDeliveryScheduledEmail(data: DeliveryEmailData) {
  await resend.emails.send({
    from: 'MBS Architectural <noreply@mbsarchitectural.com>',
    to: data.customerEmail,
    subject: `🚚 Delivery Scheduled - Order #${data.orderNumber}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <img src="https://your-domain.com/logo.png" alt="MBS Logo" style="width: 150px;" />
        <h2 style="color: #1a56db;">Delivery Scheduled</h2>
        <!-- Rest of template -->
      </div>
    `
  })
}
```

## Cost Breakdown

### Free Tier (Current Setup)
- **0-3,000 emails/month**: FREE
- **0-100 emails/day**: FREE
- Perfect for small to medium operations

### Estimated Usage
- **Scheduled email**: 1 per delivery
- **In-transit email**: 1 per delivery
- **Completed email**: 1 per delivery
- **Driver assignment**: 1 per delivery (if driver assigned)

**Total**: ~4 emails per delivery

**Monthly capacity**: ~750 deliveries/month on free tier

### Paid Tier (If Needed)
- $20/month for 50,000 emails
- $0.40 per 1,000 emails after that
- Still much cheaper than competitors

## Troubleshooting

### Emails not sending?

1. **Check API key**: Make sure `RESEND_API_KEY` is set in `.env`
2. **Restart server**: Email changes require server restart
3. **Check console**: Look for email errors in terminal
4. **Verify email**: Resend free tier requires verified sender email

### Emails going to spam?

1. **Verify domain**: Use your own domain instead of `resend.dev`
2. **Add SPF/DKIM**: Follow Resend's domain setup guide
3. **Warm up domain**: Start with small volumes, gradually increase

### Want to disable emails temporarily?

1. Remove or comment out `RESEND_API_KEY` in `.env`
2. Emails will fail silently without breaking the app
3. Check terminal for "Failed to send email" messages

## Alternative Email Services

If you prefer a different service:

### SendGrid
- FREE: 100 emails/day forever
- Requires credit card verification
- More complex setup
- Install: `npm install @sendgrid/mail`

### AWS SES
- Cheapest for high volume ($0.10 per 1,000 emails)
- Requires AWS account
- More complex setup
- Good for production at scale

### Outlook/Microsoft 365
- Not recommended for automated emails
- Rate limits apply
- Use Resend or SendGrid instead

## Support

- **Resend Docs**: https://resend.com/docs
- **Resend Status**: https://status.resend.com
- **Support**: support@resend.com

## Next Steps

✅ Email notifications are already integrated in the code
✅ Templates are ready to use
✅ Just add your Resend API key to `.env`

**You're all set!** Emails will start sending automatically when you:
- Create new deliveries
- Update delivery status
- Assign drivers

No additional code changes needed.
