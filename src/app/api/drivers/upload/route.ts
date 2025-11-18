import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import Papa from 'papaparse'
import bcrypt from 'bcryptjs'

interface DriverCSVRow {
  name: string
  email: string
  password?: string
  phone?: string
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

    // Validate file type
    if (!file.name.endsWith('.csv')) {
      return NextResponse.json(
        { error: 'Only CSV files are allowed' },
        { status: 400 }
      )
    }

    // Read file content
    const text = await file.text()

    // Parse CSV
    const { data, errors } = Papa.parse<DriverCSVRow>(text, {
      header: true,
      skipEmptyLines: true,
      transformHeader: (header) => header.trim().toLowerCase()
    })

    if (errors.length > 0) {
      return NextResponse.json(
        { error: 'CSV parsing error', details: errors },
        { status: 400 }
      )
    }

    // Validate required fields
    const results = {
      total: data.length,
      created: 0,
      updated: 0,
      skipped: 0,
      errors: [] as string[]
    }

    for (let i = 0; i < data.length; i++) {
      const row = data[i]
      const rowNum = i + 2 // +2 because of header and 0-index

      // Validate required fields
      if (!row.name || !row.email) {
        results.errors.push(`Row ${rowNum}: Missing required fields (name, email)`)
        results.skipped++
        continue
      }

      try {
        // Check if driver already exists
        const existingUser = await prisma.user.findUnique({
          where: { email: row.email }
        })

        if (existingUser) {
          // Update existing driver
          await prisma.user.update({
            where: { email: row.email },
            data: {
              name: row.name,
              role: 'DRIVER'
            }
          })
          results.updated++
        } else {
          // Create new driver
          const password = row.password || 'Driver123!'
          const hashedPassword = await bcrypt.hash(password, 10)

          await prisma.user.create({
            data: {
              name: row.name,
              email: row.email,
              password: hashedPassword,
              role: 'DRIVER'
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
