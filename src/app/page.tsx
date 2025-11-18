'use client'

import { useDeliveries } from '@/hooks/useDeliveries'
import { KanbanView } from '@/components/dashboard/KanbanView'
import { TimelineView } from '@/components/dashboard/TimelineView'
import { MetricsPanel } from '@/components/dashboard/MetricsPanel'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Toaster } from 'react-hot-toast'
import Link from 'next/link'

export default function Home() {
  const { deliveries, loading, updateDeliveryStatus, refetch } = useDeliveries()

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-lg text-gray-600">Loading dashboard...</div>
      </div>
    )
  }

  return (
    <>
      <Toaster position="top-right" />
      <div className="flex h-[calc(100vh-64px)]">
        {/* Sidebar with metrics */}
        <aside className="w-64 border-r bg-white p-4 overflow-y-auto">
          <MetricsPanel deliveries={deliveries} />

          <div className="mt-6 pt-6 border-t">
            <h3 className="text-sm font-semibold text-gray-700 mb-3">Quick Links</h3>
            <div className="space-y-2">
              <QuickLink href="/deliveries" icon="📦" label="All Deliveries" />
              <QuickLink href="/drivers" icon="🚚" label="Drivers" />
              <QuickLink href="/inventory" icon="📋" label="Inventory" />
              <QuickLink href="/customers" icon="👥" label="Customers" />
            </div>
          </div>
        </aside>

        {/* Main content */}
        <main className="flex-1 flex flex-col overflow-hidden">
          {/* Header */}
          <header className="border-b bg-white p-4">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Delivery Dashboard</h1>
                <p className="text-sm text-gray-600">
                  Manage and track all deliveries in real-time
                </p>
              </div>
              <div className="flex gap-3">
                <input
                  type="date"
                  className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  defaultValue={new Date().toISOString().split('T')[0]}
                />
                <input
                  type="search"
                  placeholder="Search deliveries..."
                  className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 w-64"
                />
              </div>
            </div>
          </header>

          {/* Tabbed views */}
          <Tabs className="flex-1 flex flex-col overflow-hidden">
            <TabsList className="px-4">
              <TabsTrigger>Kanban Board</TabsTrigger>
              <TabsTrigger>Timeline</TabsTrigger>
              <TabsTrigger>List View</TabsTrigger>
            </TabsList>

            <TabsContent className="flex-1">
              <KanbanView deliveries={deliveries} onStatusChange={updateDeliveryStatus} onUpdate={refetch} />
            </TabsContent>

            <TabsContent className="flex-1">
              <TimelineView deliveries={deliveries} />
            </TabsContent>

            <TabsContent className="flex-1">
              <div className="p-4">
                <div className="bg-white rounded-lg border">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                          Order #
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                          Customer
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                          Driver
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                          Status
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                          Scheduled
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {deliveries.map((delivery) => (
                        <tr key={delivery.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                            {delivery.orderNumber}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {delivery.customer.name}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {delivery.driver?.name || 'Unassigned'}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm">
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                              delivery.status === 'DELIVERED' ? 'bg-green-100 text-green-800' :
                              delivery.status === 'IN_TRANSIT' ? 'bg-yellow-100 text-yellow-800' :
                              delivery.status === 'DELAYED' ? 'bg-red-100 text-red-800' :
                              'bg-blue-100 text-blue-800'
                            }`}>
                              {delivery.status}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {new Date(delivery.scheduledDate).toLocaleDateString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </main>
      </div>
    </>
  )
}

function QuickLink({ href, icon, label }: { href: string; icon: string; label: string }) {
  return (
    <Link
      href={href}
      className="flex items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded-md transition-colors"
    >
      <span>{icon}</span>
      <span>{label}</span>
    </Link>
  )
}
