# CSV Upload Guide

## Overview

The MBS Transport Manager now supports bulk data import via CSV files for:
- **Drivers** - Bulk add/update driver profiles
- **Customers** - Import customer database
- **Materials/Inventory** - Upload product catalog

## Quick Start

1. Navigate to the respective page (Customers, Inventory, or Manage Drivers)
2. Click the **"CSV Upload"** button
3. Click **"Download Template"** to get the correct CSV format
4. Fill in your data following the template
5. Click **"Upload CSV"** and select your file
6. Review the upload results

---

## Driver CSV Upload

### Location
**`/manage-drivers`** page → Click "CSV Upload" button

### Required Fields
- `name` - Full name of the driver
- `email` - Email address (unique identifier)

### Optional Fields
- `password` - Password for new drivers (defaults to "Driver123!" if not provided)

### CSV Format
```csv
name,email,password
John Smith,john.smith@example.com,SecurePass123
Sarah Johnson,sarah.johnson@example.com,AnotherPass456
```

### Sample File
Download: `/public/sample-drivers.csv`

### Behavior
- **New drivers**: Created with provided credentials
- **Existing drivers** (matching email): Name is updated, password remains unchanged
- All uploaded users are assigned the DRIVER role

### Example
```csv
name,email,password
Michael Chen,mchen@mbstransport.com,Driver2024!
Lisa Rodriguez,lrodriguez@mbstransport.com,Secure123
Tom Wilson,twilson@mbstransport.com,
```

Result: 3 drivers created/updated. Tom Wilson gets default password "Driver123!"

---

## Customer CSV Upload

### Location
**`/customers`** page → Click "CSV Upload" button

### Required Fields (All Required)
- `name` - Customer name or company name
- `email` - Email address (unique identifier)
- `phone` - Phone number
- `address` - Street address
- `city` - City name
- `postalCode` - Postal/ZIP code

### CSV Format
```csv
name,email,phone,address,city,postalCode
ABC Construction,abc@construction.com,416-555-0101,123 King St W,Toronto,M5H 1A1
XYZ Builders,info@xyzbuilders.com,416-555-0202,456 Queen St E,Toronto,M5A 1T1
```

### Sample File
Download: `/public/sample-customers.csv`

### Behavior
- **New customers**: Created with all provided information
- **Existing customers** (matching email): All fields updated except email

### Example
```csv
name,email,phone,address,city,postalCode
Skyline Developments,skyline@dev.com,905-555-1000,100 Main St,Mississauga,L5B 1A1
Urbana Homes,contact@urbana.ca,647-555-2000,50 Bay St,Toronto,M5J 2L2
```

Result: 2 customers imported

---

## Materials/Inventory CSV Upload

### Location
**`/inventory`** page → Click "CSV Upload" button

### Required Fields
- `name` - Material/product name
- `sku` - Stock Keeping Unit (unique identifier)
- `category` - Material category
- `quantity` - Available quantity (must be a number)
- `unit` - Unit of measurement (e.g., "kg", "m3", "pieces", "sheets")

### Optional Fields
- `weight` - Weight in kilograms (number)
- `description` - Product description

### CSV Format
```csv
name,sku,category,description,quantity,unit,weight
Steel Beams I-100,STL-BEAM-I100,Structural Steel,I-beam 100mm depth,50,pieces,25.5
Concrete Mix 30MPa,CONC-MIX-30,Concrete,High-strength concrete mix,1000,kg,1
```

### Sample File
Download: `/public/sample-materials.csv`

### Behavior
- **New materials**: Created with all provided information
- **Existing materials** (matching SKU): All fields updated except SKU

### Important Notes
- `quantity` must be a valid number
- `weight` must be a valid number if provided
- SKU is case-sensitive and must be unique

### Example
```csv
name,sku,category,description,quantity,unit,weight
Lumber 2x4x8,LUM-2X4X8,Wood,Dimensional lumber,500,pieces,4.5
Drywall 4x8,DRY-4X8,Finishing,Standard drywall sheet,200,sheets,23
Rebar #4,RBAR-4,Reinforcement,Grade 60 rebar,300,pieces,0.668
```

Result: 3 materials imported into inventory

---

## Upload Results

After uploading, you'll see a results summary:

```
Upload Results
Total Rows: 10
Created: 7
Updated: 2
Skipped: 1
```

### What These Mean

- **Total Rows**: Number of data rows in your CSV (excludes header)
- **Created**: New records added to database
- **Updated**: Existing records that were updated
- **Skipped**: Rows that failed validation (see errors below)

### Error Messages

If there are errors, you'll see specific row numbers and reasons:

```
Errors:
Row 5: Missing required fields (name, email)
Row 8: Quantity must be a number
Row 12: Email already exists (if in same upload)
```

---

## Best Practices

### 1. CSV File Preparation
- Use UTF-8 encoding
- Save as `.csv` file (not `.xlsx` or `.xls`)
- No empty rows between data
- Column headers must match exactly (case-insensitive)
- Remove any special formatting

### 2. Data Validation
- Test with a small sample first (2-3 rows)
- Verify email addresses are valid
- Ensure numbers are formatted correctly (no commas, currency symbols)
- Check for duplicate emails/SKUs within your file

### 3. Large Imports
- For files with 100+ rows, upload in batches
- Monitor the results after each batch
- Fix errors before proceeding with next batch

### 4. Excel Users
When creating CSV from Excel:
1. File → Save As
2. Choose "CSV UTF-8 (Comma delimited) (.csv)"
3. Click Save
4. Ignore Excel's warnings about format

---

## Common Issues & Solutions

### Issue: "Only CSV files are allowed"
**Solution**: Make sure your file extension is `.csv`, not `.xlsx`, `.xls`, or `.txt`

### Issue: "Missing required fields"
**Solution**: Ensure all required columns are present and spelled correctly. Download the template to see exact format.

### Issue: "Quantity must be a number"
**Solution**: Remove any text, commas, or special characters from number fields. Use `1000` not `1,000`

### Issue: "Email already exists"
**Solution**: This is normal for updates. The system will update the existing record instead of creating a duplicate.

### Issue: All rows skipped
**Solution**: Check that your CSV has proper headers in the first row matching the required field names.

### Issue: Special characters appear as �
**Solution**: Save your CSV with UTF-8 encoding. In Excel: "CSV UTF-8 (Comma delimited)"

---

## File Size Limits

- **Maximum file size**: 10 MB
- **Recommended rows per upload**: 500-1000
- **Maximum rows**: No hard limit, but larger files may time out

For very large datasets:
1. Split into multiple files
2. Upload one at a time
3. Monitor results after each upload

---

## Security & Privacy

- CSV files are **not stored** on the server
- Data is processed in memory and immediately discarded
- Only validated records are saved to database
- Passwords in driver uploads are hashed before storage
- Uploaded data is only visible to authenticated users

---

## API Endpoints

For programmatic uploads:

- **Drivers**: `POST /api/drivers/upload`
- **Customers**: `POST /api/customers/upload`
- **Materials**: `POST /api/materials/upload`

All endpoints accept `multipart/form-data` with a `file` field containing the CSV.

---

## Examples by Use Case

### Use Case 1: New Company Setup
1. Upload all drivers via CSV
2. Upload customer database
3. Upload material catalog
4. Start creating deliveries

### Use Case 2: Weekly Inventory Update
1. Export current inventory to CSV
2. Update quantities in spreadsheet
3. Upload to sync with system

### Use Case 3: Adding New Drivers
1. Create simple CSV with new driver info
2. Upload (existing drivers unchanged)
3. Drivers can log in immediately

---

## Support

If you encounter issues:
1. Check the error messages in upload results
2. Verify CSV format matches template
3. Test with sample files first
4. Contact support with error details

---

## Sample Data

Sample CSV files are available in the `public` folder:
- `sample-drivers.csv`
- `sample-customers.csv`
- `sample-materials.csv`

Use these to test the upload functionality before importing your real data.
