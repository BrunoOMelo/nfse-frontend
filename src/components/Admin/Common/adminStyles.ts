import type { CSSProperties } from 'react'

export const filterRowStyle: CSSProperties = {
  display: 'flex',
  flexWrap: 'wrap',
  gap: 16,
  alignItems: 'center',
  width: '100%',
}

export const filterItemStyle: CSSProperties = {
  flex: '1 1 220px',
  minWidth: 200,
}

export const filterActionStyle: CSSProperties = {
  display: 'flex',
  gap: 8,
  flexWrap: 'wrap',
  justifyContent: 'flex-end',
  minWidth: 220,
}

export const filterCardStyle: CSSProperties = {
  marginTop: 24,
  marginBottom: 8,
  overflow: 'visible',
  borderRadius: 20,
}

export const filterCardBodyStyle: CSSProperties = {
  padding: 20,
}

export const filterControlWrapperStyle: CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  minHeight: 44,
}
