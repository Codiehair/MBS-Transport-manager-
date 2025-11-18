# Schedule Delivery Feature

## ✅ Feature Complete

The "Schedule Delivery" functionality has been added to the Deliveries page with full dashboard integration.

---

## What Was Added

### **Schedule Delivery Button**
- **Location**: `/deliveries` page
- **Button Style**: Blue (`bg-blue-600`)
- **Label**: "Schedule Delivery"
- **Action**: Opens delivery scheduling form

### **Delivery Form**
The form includes all necessary fields:

**Customer Information:**
- Customer selection (dropdown from existing customers)
- Delivery address (auto-populated from customer)
- City and postal code

**Order Details:**
- Purchase Order (PO) number (optional)
- Sales Order (SO) number (optional)
- Scheduled date and time

**Logistics:**
- Pickup address (defaults to MBS warehouse)
- Driver assignment (optional)
- Materials/items to deliver (multiple items supported)

---

## How It Works

### 1. **Creating a Delivery**
1. Navigate to `/deliveries`
2. Click "Schedule Delivery" button
3. Fill in the form:
   - Select customer
   - Choose scheduled date/time
   - Add materials to deliver
   - Optionally assign a driver
   - Optionally add PO/SO numbers
4. Click "Create Delivery"

### 2. **Automatic Dashboard Integration**
When a delivery is scheduled:
- ✅ Status automatically set to `SCHEDULED`
- ✅ Appears in dashboard Kanban view under "Scheduled" column
- ✅ Visible in Timeline view at scheduled time
- ✅ Counted in metrics sidebar
- ✅ Appears in "Scheduled" filter on deliveries page
- ✅ Email notification sent to customer (if Resend API key configured)

### 3. **What Happens After Scheduling**

**Immediate:**
- Delivery created in database
- Unique order number generated
- Email sent to customer with details
- Appears on dashboard in "Scheduled" column

**When Driver Starts:**
- Driver marks as "IN_TRANSIT"
- Moves to "In Transit" column on dashboard
- Customer receives in-transit email

**When Completed:**
- Driver marks as "DELIVERED"
- Uploads proof-of-delivery photo
- Moves to "Delivered" column
- Customer receives completion email with photo

---

## Dashboard Views

### **Kanban Board**
Scheduled deliveries appear in the first column:
```
┌─────────────┐  ┌─────────────┐  ┌─────────────┐
│  SCHEDULED  │  │ IN_TRANSIT  │  │  DELIVERED  │
├─────────────┤  ├─────────────┤  ├─────────────┤
│ • Delivery1 │  │             │  │             │
│ • Delivery2 │  │             │  │             │
│ • Delivery3 │  │             │  │             │
└─────────────┘  └─────────────┘  └─────────────┘
```

### **Timeline View**
Shows scheduled deliveries by time slot with assigned driver

### **Metrics Panel**
Displays count of scheduled deliveries

---

## Form Validation

The form validates:
- ✅ Customer is selected
- ✅ Scheduled date is provided
- ✅ At least one material is added
- ✅ Material quantities are valid numbers
- ✅ Delivery address is complete

---

## API Integration

### **Endpoint**: `POST /api/deliveries`

**Request Body:**
```json
{
  "customerId": "customer_id",
  "scheduledDate": "2024-01-15T14:00:00",
  "pickupAddress": "MBS Warehouse, 123 Main St",
  "deliveryAddress": "456 Oak Ave",
  "deliveryCity": "Toronto",
  "deliveryPostal": "M5H 1A1",
  "driverId": "driver_id (optional)",
  "purchaseOrder": "PO-12345 (optional)",
  "salesOrder": "SO-67890 (optional)",
  "items": [
    {
      "materialId": "material_id",
      "quantity": 10
    }
  ]
}
```

**Response:**
```json
{
  "id": "delivery_id",
  "orderNumber": "DEL-20240115-001",
  "status": "SCHEDULED",
  "scheduledDate": "2024-01-15T14:00:00Z",
  "customer": { ... },
  "driver": { ... },
  "items": [ ... ]
}
```

---

## Database Schema

Deliveries are stored with these key fields:

```prisma
model Delivery {
  id              String    @id @default(cuid())
  orderNumber     String    @unique
  status          String    // "SCHEDULED" by default
  scheduledDate   DateTime
  completedDate   DateTime?

  purchaseOrder   String?   // NEW
  salesOrder      String?   // NEW

  pickupAddress   String
  deliveryAddress String
  deliveryCity    String
  deliveryPostal  String

  customerId      String
  driverId        String?

  items           DeliveryItem[]

  // Proof of delivery (added later)
  proofOfDeliveryPhoto String?
  deliverySignature    String?
}
```

---

## Email Notifications

When a delivery is scheduled, an email is automatically sent to the customer with:
- Order number
- PO/SO numbers (if provided)
- Scheduled date and time
- Delivery address
- Driver name (if assigned)

**Note**: Requires `RESEND_API_KEY` in `.env` file. See `EMAIL_SETUP.md` for details.

---

## User Flow Example

### Scenario: Scheduling a Steel Beam Delivery

1. **Dispatcher** navigates to `/deliveries`
2. Clicks **"Schedule Delivery"** button
3. Selects customer: "ABC Construction"
4. Address auto-fills: "456 Queen St, Toronto, M5A 1T1"
5. Sets scheduled date: Tomorrow at 2:00 PM
6. Adds PO: "PO-2024-001"
7. Adds materials:
   - Steel Beams I-100: 25 pieces
   - Concrete Mix: 500 kg
8. Assigns driver: "John Smith"
9. Clicks **"Create Delivery"**

**Result:**
- ✅ Delivery created: `DEL-20250115-001`
- ✅ Status: `SCHEDULED`
- ✅ Email sent to ABC Construction
- ✅ Appears on dashboard in "Scheduled" column
- ✅ John Smith sees it in his driver dashboard
- ✅ Shows in timeline at 2:00 PM slot

---

## Pages Affected

### **Updated Pages:**
- ✅ `/deliveries` - Added "Schedule Delivery" button and form
- ✅ `/` (Dashboard) - Already displays scheduled deliveries
- ✅ `/drivers` - Shows scheduled deliveries for assigned driver

### **Existing Integration:**
- Dashboard Kanban view
- Dashboard Timeline view
- Dashboard metrics
- Deliveries list with filters
- Driver dashboard

---

## Files Modified

1. **`src/app/deliveries/page.tsx`**
   - Added "Schedule Delivery" button
   - Added form display/hide logic
   - Integrated DeliveryForm component

2. **`src/components/delivery/DeliveryForm.tsx`** (Already existed)
   - Comprehensive form with all fields
   - Customer, materials, driver selection
   - PO/SO number inputs
   - Validation and submission

3. **`src/app/api/deliveries/route.ts`** (Already configured)
   - Creates delivery with `status: 'SCHEDULED'`
   - Sends email notification
   - Returns created delivery

---

## Testing the Feature

### Test Steps:
1. Navigate to `http://localhost:3001/deliveries`
2. Click "Schedule Delivery" button
3. Fill in the form with test data
4. Click "Create Delivery"
5. Verify success message appears
6. Check dashboard - new delivery should appear in "Scheduled" column
7. Check deliveries page - delivery appears in list
8. If email configured, check customer inbox for notification

### Expected Behavior:
- ✅ Form opens when button clicked
- ✅ Form closes after successful submission
- ✅ Success toast notification appears
- ✅ Delivery appears immediately in dashboard
- ✅ Delivery appears in deliveries list
- ✅ Email sent to customer (if configured)

---

## Notes

- Deliveries are automatically assigned status `SCHEDULED`
- Order numbers are auto-generated (format: `DEL-YYYYMMDD-XXX`)
- Customer email notifications require Resend API key
- Driver assignment is optional - can be assigned later
- Multiple materials can be added to each delivery
- Form validates all required fields before submission

---

## Next Steps (Optional)

Future enhancements could include:
- Recurring deliveries
- Delivery templates
- Bulk scheduling
- Route optimization
- Calendar view for scheduling
- Delivery time slots
- Customer portal for self-scheduling

---

## Summary

✅ "Schedule Delivery" button added to `/deliveries` page
✅ Blue button styling matches design system
✅ Comprehensive form with all necessary fields
✅ Automatic dashboard integration
✅ Appears in "Scheduled" section immediately
✅ Email notifications sent automatically
✅ No additional configuration needed - ready to use!

**Access the feature at**: `http://localhost:3001/deliveries`
