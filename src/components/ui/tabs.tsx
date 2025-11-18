'use client'

import { Tab } from '@headlessui/react'
import { Fragment, ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface TabsProps {
  defaultValue?: string
  value?: string
  onValueChange?: (value: string) => void
  children: ReactNode
  className?: string
}

export function Tabs({ children, className }: TabsProps) {
  return (
    <Tab.Group as="div" className={cn('flex flex-col h-full', className)}>
      {children}
    </Tab.Group>
  )
}

export function TabsList({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <Tab.List className={cn('flex space-x-1 border-b border-gray-200 bg-white', className)}>
      {children}
    </Tab.List>
  )
}

export function TabsTrigger({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <Tab as={Fragment}>
      {({ selected }) => (
        <button
          className={cn(
            'px-4 py-2 text-sm font-medium transition-colors',
            'focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2',
            selected
              ? 'border-b-2 border-blue-600 text-blue-600'
              : 'text-gray-600 hover:text-gray-900 hover:border-b-2 hover:border-gray-300',
            className
          )}
        >
          {children}
        </button>
      )}
    </Tab>
  )
}

export function TabsContent({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <Tab.Panel className={cn('flex-1 overflow-auto p-4 focus:outline-none', className)}>
      {children}
    </Tab.Panel>
  )
}
