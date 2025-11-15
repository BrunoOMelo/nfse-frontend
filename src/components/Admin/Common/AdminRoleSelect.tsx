import { Select, message } from 'antd'
import type { SizeType } from 'antd/es/config-provider/SizeContext'
import { useEffect, useMemo, useState } from 'react'
import { userAdminClient } from '@/services/admin/userAdminClient'

type AdminRoleSelectProps = {
  value?: string | string[]
  onChange?: (value: string | string[]) => void
  placeholder?: string
  allowClear?: boolean
  mode?: 'multiple'
  size?: SizeType
  disabled?: boolean
}

export function AdminRoleSelect({
  value,
  onChange,
  placeholder,
  allowClear,
  mode,
  size = 'middle',
  disabled,
}: AdminRoleSelectProps) {
  const [roles, setRoles] = useState<string[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    const fetchRoles = async () => {
      setLoading(true)
      try {
        const response = await userAdminClient.listRoles()
        setRoles(response ?? [])
      } catch (error) {
        const description = error instanceof Error ? error.message : 'Erro ao carregar perfis'
        message.error(description)
      } finally {
        setLoading(false)
      }
    }
    fetchRoles()
  }, [])

  const options = useMemo(
    () =>
      roles.map((role) => ({
        label: role,
        value: role,
      })),
    [roles],
  )

  return (
    <Select
      showSearch
      mode={mode}
      allowClear={allowClear}
      placeholder={placeholder}
      options={options}
      value={value}
      onChange={(val) => onChange?.(val as string | string[])}
      size={size}
      loading={loading}
      disabled={disabled}
      optionFilterProp="label"
    />
  )
}
