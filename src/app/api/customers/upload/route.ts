import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import Papa from 'papaparse'

interface CustomerCSVRow {
  name: string
  email: string
  phone: string
  address: string
  city: string
  postalcode: string
}

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const file = formData.get('file') as File

    if (!file) {
      return NextResponse.json(
        { error: 'No file uploaded' },
        { status: 400 }
      )
    }

    if (!file.name.endsWith('.csv')) {
      return NextResponse.json(
        { error: 'Only CSV files are allowed' },
        { status: 400 }
      )
    }

    const text = await file.text()

    const { data, errors } = Papa.parse<CustomerCSVRow>(text, {
      header: true,
      skipEmptyLines: true,
      transformHeader: (header) => header.trim().toLowerCase().replace(/\s+/g, '')
    })

    if (errors.length > 0) {
      return NextResponse.json(
        { error: 'CSV parsing error', details: errors },
        { status: 400 }
      )
    }

    const results = {
      total: data.length,
      created: 0,
      updated: 0,
      skipped: 0,
      errors: [] as string[]
    }

    for (let i = 0; i < data.length; i++) {
      const row = data[i]
      const rowNum = i + 2

      // Validate required fields
      if (!row.name || !row.email || !row.phone || !row.address || !row.city || !row.postalcode) {
        results.errors.push(`Row ${rowNum}: Missing required fields`)
        results.skipped++
        continue
      }

      try {
        const existingCustomer = await prisma.customer.findUnique({
          where: { email: row.email }
        })

        if (existingCustomer) {
          await prisma.customer.update({
            where: { email: row.email },
            data: {
              name: row.name,
              phone: row.phone,
              address: row.address,
              city: row.city,
              postalCode: row.postalcode
            }
          })
          results.updated++
        } else {
          await prisma.customer.create({
            data: {
              name: row.name,
              email: row.email,
              phone: row.phone,
              address: row.address,
              city: row.city,
              postalCode: row.postalcode
            }
          })
          results.created++
        }
      } catch (error) {
        console.error(`Error processing row ${rowNum}:`, error)
        results.errors.push(`Row ${rowNum}: ${error instanceof Error ? error.message : 'Unknown error'}`)
        results.skipped++
      }
    }

    return NextResponse.json({
      success: true,
      results
    })
  } catch (error) {
    console.error('Upload error:', error)
    return NextResponse.json(
      { error: 'Failed to process upload' },
      { status: 500 }
    )
  }
}
