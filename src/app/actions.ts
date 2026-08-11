'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '../utils/supabase/server'

export async function addTodo(formData: FormData) {
  const supabase = await createClient()

  // Verify authentication
  const { data: { user }, error: authError } = await supabase.auth.getUser()
  if (authError || !user) {
    return { error: 'You must be authenticated to add a todo.' }
  }

  const title = formData.get('title') as string
  const priority = (formData.get('priority') as string) || 'medium'
  const category = (formData.get('category') as string) || 'General'

  if (!title || title.trim() === '') {
    return { error: 'Task title is required.' }
  }

  const { error } = await supabase.from('todos').insert({
    title: title.trim(),
    priority,
    category: category.trim(),
    user_id: user.id,
  })

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/')
  return { success: true }
}

export async function toggleTodo(id: string, isCompleted: boolean) {
  const supabase = await createClient()

  // Verify authentication
  const { data: { user }, error: authError } = await supabase.auth.getUser()
  if (authError || !user) {
    return { error: 'You must be authenticated to update a todo.' }
  }

  const { error } = await supabase
    .from('todos')
    .update({ is_completed: isCompleted })
    .eq('id', id)
    .eq('user_id', user.id) // Verify user ownership

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/')
  return { success: true }
}

export async function deleteTodo(id: string) {
  const supabase = await createClient()

  // Verify authentication
  const { data: { user }, error: authError } = await supabase.auth.getUser()
  if (authError || !user) {
    return { error: 'You must be authenticated to delete a todo.' }
  }

  const { error } = await supabase
    .from('todos')
    .delete()
    .eq('id', id)
    .eq('user_id', user.id) // Verify user ownership

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/')
  return { success: true }
}
