import { Select, message } from 'antd'
import type { SizeType } from 'antd/es/config-provider/SizeContext'
import { useEffect, useMemo, useState } from 'react'
import { baseAdminClient } from '@/services/admin/baseAdminClient'
import type { AdminBaseSummary } from '@/types/admin'

type AdminBaseSelectProps = {
  value?: string | string[]
  onChange?: (value: string | string[]) => void
  placeholder?: string
  allowClear?: boolean
  mode?: 'multiple'
  size?: SizeType
  disabled?: boolean
  statusFilter?: 'ALL' | 'ATIVO' | 'INATIVO'
  filterIds?: string[]
}

export function AdminBaseSelect({
  value,
  onChange,
  placeholder,
  allowClear,
  mode,
  size = 'middle',
  disabled,
  statusFilter = 'ATIVO',
  filterIds,
}: AdminBaseSelectProps) {
  const [bases, setBases] = useState<AdminBaseSummary[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    const fetchBases = async () => {
      setLoading(true)
      try {
        const response = await baseAdminClient.list({
          status: statusFilter === 'ALL' ? undefined : statusFilter,
          size: 500,
          page: 1,
        })
        setBases(response.content ?? [])
      } catch (error) {
        const description = error instanceof Error ? error.message : 'Erro ao carregar bases'
        message.error(description)
      } finally {
        setLoading(false)
      }
    }
    fetchBases()
  }, [statusFilter])

  const options = useMemo(() => {
    const raw = filterIds?.length
      ? bases.filter((base) => filterIds.includes(base.id))
      : bases
    return raw.map((base) => ({
      label: base.tradeName ?? base.identification,
      value: base.id,
    }))
  }, [bases, filterIds])

  return (
    <Select
      showSearch
      allowClear={allowClear}
      placeholder={placeholder}
      options={options}
      optionFilterProp="label"
      value={value}
      onChange={(val) => onChange?.(val as string | string[])}
      size={size}
      mode={mode}
      loading={loading}
      disabled={disabled}
    />
  )
}
