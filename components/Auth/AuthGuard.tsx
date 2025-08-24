import { ReactNode } from 'react'
import type { AuthUser } from '../../services/authService'

interface AuthGuardProps {
  user: AuthUser
  children: ReactNode
  fallback: ReactNode
}

export default function AuthGuard({ user, children, fallback }: AuthGuardProps) {
  if (!user) {
    return <>{fallback}</>
  }

  return <>{children}</>
}