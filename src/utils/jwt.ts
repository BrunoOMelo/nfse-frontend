import { Buffer } from 'buffer'

export interface JwtClaims {
  [key: string]: unknown
}

export function decodeJwt(token: string): JwtClaims | null {
  if (!token) {
    return null
  }

  try {
    const payload = token.split('.')[1]
    if (!payload) {
      return null
    }

    const normalized = payload.replace(/-/g, '+').replace(/_/g, '/')
    const padded = normalized.padEnd(normalized.length + (4 - (normalized.length % 4)) % 4, '=')
    const decoded =
      typeof window !== 'undefined'
        ? window.atob(padded)
        : Buffer.from(padded, 'base64').toString('binary')

    return JSON.parse(decoded)
  } catch (error) {
    console.error('Erro ao decodificar JWT', error)
    return null
  }
}
