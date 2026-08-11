import { redirect } from 'next/navigation'
import { createClient } from '../utils/supabase/server'
import TodoDashboard from './todo-dashboard'

export default async function Page() {
  const supabase = await createClient()

  // Authenticate user securely using getUser() as recommended
  const { data: { user }, error } = await supabase.auth.getUser()

  if (error || !user) {
    redirect('/login')
  }

  // Fetch user's todos from the database
  const { data: todos } = await supabase
    .from('todos')
    .select('*')
    .order('created_at', { ascending: false })

  return (
    <TodoDashboard 
      initialTodos={todos || []} 
      userEmail={user.email || ''} 
    />
  )
}
