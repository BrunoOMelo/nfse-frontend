'use client'

import React from 'react'
import { Card } from 'antd'

interface MetricCardProps {
  icon: React.ReactNode
  label: string
  value: string | number
  change?: string
  changeType?: 'positive' | 'negative' | 'neutral'
  loading?: boolean
  onClick?: () => void
}

const MetricCard: React.FC<MetricCardProps> = ({
  icon,
  label,
  value,
  change,
  changeType = 'positive',
  loading = false,
  onClick
}) => {
  const getChangeColor = () => {
    switch (changeType) {
      case 'positive':
        return 'text-accent-success'
      case 'negative':
        return 'text-red-500'
      default:
        return 'text-text-secondary'
    }
  }

  return (
    <Card
      loading={loading}
      onClick={onClick}
      className={`bg-neutral-card-bg border-0 rounded-large shadow-card hover:shadow-card-hover transition-slow h-32 flex flex-col items-center justify-center text-center ${
        onClick ? 'cursor-pointer' : 'cursor-default'
      }`}
    >
      <div className="flex flex-col items-center text-center">
        <div className="w-5 h-5 text-icon-default mb-4 flex items-center justify-center">
          {icon}
        </div>
        
        <div className="text-caption text-text-label mb-2">
          {label}
        </div>
        
        <div className="text-heading-2 text-text-primary leading-tight mb-2">
          {value}
        </div>
        
        {change && (
          <div className={`text-body-medium inline-flex items-center ${getChangeColor()}`}>
            {change}
          </div>
        )}
      </div>
    </Card>
  )
}

export default MetricCard