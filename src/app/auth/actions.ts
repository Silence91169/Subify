'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createClient } from '@/utils/supabase/server'
import { getSiteOrigin } from '@/lib/site-url'

export async function signInWithGoogle() {
  const supabase = await createClient()
  const origin = getSiteOrigin()
  
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: `${origin}/auth/callback`,
    },
  })

  if (error) {
    return redirect('/login?error=' + encodeURIComponent(error.message))
  }

  if (data.url) {
    return { url: data.url }
  }
}

export async function login(prevState: any, formData: FormData) {
  const supabase = await createClient()

  const data = {
    email: formData.get('email') as string,
    password: formData.get('password') as string,
  }

  const { error } = await supabase.auth.signInWithPassword(data)

  if (error) {
    return redirect('/login?error=' + encodeURIComponent(error.message))
  }

  revalidatePath('/', 'layout')
  redirect('/dashboard')
}

export async function signup(prevState: any, formData: FormData) {
  const supabase = await createClient()
  const password = String(formData.get('password') || '')
  const fullName = String(formData.get('full_name') || '').trim()

  if (password.length < 12) {
    return redirect('/signup?error=' + encodeURIComponent('Password must be at least 12 characters'))
  }
  if (fullName.length < 2 || fullName.length > 80) {
    return redirect('/signup?error=' + encodeURIComponent('Name must be between 2 and 80 characters'))
  }

  const data = {
    email: formData.get('email') as string,
    password,
    options: {
      data: {
        full_name: fullName,
      },
    },
  }

  const { error } = await supabase.auth.signUp(data)

  if (error) {
    return redirect('/signup?error=' + encodeURIComponent(error.message))
  }

  revalidatePath('/', 'layout')
  redirect('/login?message=Check your email to continue the sign in process.')
}

export async function logout() {
  const supabase = await createClient()
  await supabase.auth.signOut()
  revalidatePath('/', 'layout')
  redirect('/')
}

export async function updateProfile(prevState: any, formData: FormData) {
  const supabase = await createClient()
  const full_name = String(formData.get('full_name') || '').trim()

  if (full_name.length < 2 || full_name.length > 80) {
    return { error: 'Name must be between 2 and 80 characters' }
  }

  const { error } = await supabase.auth.updateUser({
    data: { full_name }
  })

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/dashboard/settings')
  revalidatePath('/dashboard/profile')
  return { success: true }
}

export async function changePassword(prevState: any, formData: FormData) {
  const supabase = await createClient()
  const newPassword = formData.get('new_password') as string
  const confirmPassword = formData.get('confirm_password') as string

  if (newPassword !== confirmPassword) {
    return { error: 'Passwords do not match' }
  }

  if (newPassword.length < 12) {
    return { error: 'Password must be at least 12 characters' }
  }

  const { error } = await supabase.auth.updateUser({
    password: newPassword
  })

  if (error) {
    return { error: error.message }
  }

  return { success: true, message: 'Password updated successfully' }
}
