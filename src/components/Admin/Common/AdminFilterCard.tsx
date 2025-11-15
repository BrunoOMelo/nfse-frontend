import { Button, Card } from 'antd'
import type { ReactNode } from 'react'
import {
  filterActionStyle,
  filterCardBodyStyle,
  filterCardStyle,
  filterControlWrapperStyle,
  filterItemStyle,
  filterRowStyle,
} from './adminStyles'

type AdminFilterCardProps = {
  fields: ReactNode[]
  onSearch: () => void
  onReset: () => void
  searchLabel?: string
  resetLabel?: string
}

export function AdminFilterCard({
  fields,
  onSearch,
  onReset,
  searchLabel = 'Buscar',
  resetLabel = 'Limpar',
}: AdminFilterCardProps) {
  return (
    <Card style={filterCardStyle} bodyStyle={filterCardBodyStyle}>
      <div style={filterRowStyle}>
        {fields.map((field, index) => (
          <div key={`admin-filter-field-${index}`} style={filterItemStyle}>
            <div style={filterControlWrapperStyle}>{field}</div>
          </div>
        ))}
        <div style={filterActionStyle}>
          <Button type="primary" size="large" onClick={onSearch}>
            {searchLabel}
          </Button>
          <Button size="large" onClick={onReset}>
            {resetLabel}
          </Button>
        </div>
      </div>
    </Card>
  )
}
