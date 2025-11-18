import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import Papa from 'papaparse'

interface MaterialCSVRow {
  name: string
  sku: string
  category: string
  description?: string
  quantity: string
  unit: string
  weight?: string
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

    const { data, errors } = Papa.parse<MaterialCSVRow>(text, {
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
      if (!row.name || !row.sku || !row.category || !row.quantity || !row.unit) {
        results.errors.push(`Row ${rowNum}: Missing required fields (name, sku, category, quantity, unit)`)
        results.skipped++
        continue
      }

      // Validate quantity is a number
      const quantity = parseInt(row.quantity)
      if (isNaN(quantity)) {
        results.errors.push(`Row ${rowNum}: Quantity must be a number`)
        results.skipped++
        continue
      }

      // Parse optional weight
      let weight: number | undefined
      if (row.weight) {
        weight = parseFloat(row.weight)
        if (isNaN(weight)) {
          results.errors.push(`Row ${rowNum}: Weight must be a number`)
          results.skipped++
          continue
        }
      }

      try {
        const existingMaterial = await prisma.material.findUnique({
          where: { sku: row.sku }
        })

        if (existingMaterial) {
          await prisma.material.update({
            where: { sku: row.sku },
            data: {
              name: row.name,
              category: row.category,
              description: row.description || null,
              quantity,
              unit: row.unit,
              weight: weight || null
            }
          })
          results.updated++
        } else {
          await prisma.material.create({
            data: {
              name: row.name,
              sku: row.sku,
              category: row.category,
              description: row.description || null,
              quantity,
              unit: row.unit,
              weight: weight || null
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
