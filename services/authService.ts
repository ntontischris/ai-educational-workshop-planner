import { supabase } from './supabase'
import type { User, AuthError } from '@supabase/supabase-js'

export type AuthUser = User | null

export interface AuthResult {
  user: AuthUser
  error: AuthError | null
}

export class AuthService {
  static async signUp(email: string, password: string): Promise<AuthResult> {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
    })
    
    return {
      user: data.user,
      error,
    }
  }

  static async signIn(email: string, password: string): Promise<AuthResult> {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })
    
    return {
      user: data.user,
      error,
    }
  }

  static async signOut(): Promise<{ error: AuthError | null }> {
    const { error } = await supabase.auth.signOut()
    return { error }
  }

  static async getCurrentUser(): Promise<AuthUser> {
    const { data: { user } } = await supabase.auth.getUser()
    return user
  }

  static async resetPassword(email: string): Promise<{ error: AuthError | null }> {
    const { error } = await supabase.auth.resetPasswordForEmail(email)
    return { error }
  }

  static onAuthStateChange(callback: (user: AuthUser) => void) {
    return supabase.auth.onAuthStateChange((event, session) => {
      callback(session?.user ?? null)
    })
  }
}