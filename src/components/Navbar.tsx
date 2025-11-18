'use client'

import Link from 'next/link'

export function Navbar() {
  return (
    <nav className="bg-white border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex">
            <Link href="/" className="flex items-center text-xl font-bold text-gray-900">
              MBS Transport
            </Link>
            <div className="ml-10 flex space-x-8">
              <Link href="/" className="inline-flex items-center px-1 pt-1 text-sm font-medium text-gray-900 hover:text-gray-700">
                Dashboard
              </Link>
              <Link href="/deliveries" className="inline-flex items-center px-1 pt-1 text-sm font-medium text-gray-900 hover:text-gray-700">
                Deliveries
              </Link>
              <Link href="/inventory" className="inline-flex items-center px-1 pt-1 text-sm font-medium text-gray-900 hover:text-gray-700">
                Inventory
              </Link>
              <Link href="/customers" className="inline-flex items-center px-1 pt-1 text-sm font-medium text-gray-900 hover:text-gray-700">
                Customers
              </Link>
              <Link href="/drivers" className="inline-flex items-center px-1 pt-1 text-sm font-medium text-gray-900 hover:text-gray-700">
                Drivers
              </Link>
            </div>
          </div>
        </div>
      </div>
    </nav>
  )
}
