'use client'

import React from 'react'
import { Card, CardProps } from 'antd'
import { cn } from '@/lib/utils'

interface CustomCardProps extends CardProps {
  className?: string
  children: React.ReactNode
}

const CustomCard: React.FC<CustomCardProps> = ({ 
  className, 
  children, 
  ...props 
}) => {
  return (
    <Card
      className={cn(
        'dashboard-card mb-6',
        className
      )}
      styles={{
        body: {
          padding: '24px'
        }
      }}
      {...props}
    >
      {children}
    </Card>
  )
}

export default CustomCard
