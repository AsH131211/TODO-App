'use client'

import React, { useState, useTransition, useMemo } from 'react'
import { addTodo, toggleTodo, deleteTodo } from './actions'
import { signout } from './login/actions'

interface Todo {
  id: string
  user_id: string
  title: string
  is_completed: boolean
  priority: 'low' | 'medium' | 'high'
  category: string
  created_at: string
}

interface TodoDashboardProps {
  initialTodos: Todo[]
  userEmail: string
}

export default function TodoDashboard({ initialTodos, userEmail }: TodoDashboardProps) {
  const [todos, setTodos] = useState<Todo[]>(initialTodos)
  const [filter, setFilter] = useState<'all' | 'active' | 'completed'>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [isPending, startTransition] = useTransition()
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  // Sync state if initialTodos changes on server-side revalidation
  React.useEffect(() => {
    setTodos(initialTodos)
  }, [initialTodos])

  // Statistics
  const stats = useMemo(() => {
    const total = todos.length
    const completed = todos.filter((t) => t.is_completed).length
    const pending = total - completed
    return { total, completed, pending }
  }, [todos])

  // Filter and Search logic
  const filteredTodos = useMemo(() => {
    return todos.filter((todo) => {
      const matchesFilter =
        filter === 'all' ||
        (filter === 'active' && !todo.is_completed) ||
        (filter === 'completed' && todo.is_completed)

      const matchesSearch = todo.title
        .toLowerCase()
        .includes(searchQuery.toLowerCase())

      return matchesFilter && matchesSearch
    })
  }, [todos, filter, searchQuery])

  // Handle Form Submission for new task
  const handleAddTodo = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setErrorMsg(null)
    const form = e.currentTarget
    const formData = new FormData(form)
    const title = formData.get('title') as string
    const priority = formData.get('priority') as 'low' | 'medium' | 'high'
    const category = formData.get('category') as string

    if (!title || title.trim() === '') return

    // Optimistic Update
    const tempId = Math.random().toString()
    const newOptimisticTodo: Todo = {
      id: tempId,
      user_id: '',
      title: title.trim(),
      is_completed: false,
      priority,
      category,
      created_at: new Date().toISOString(),
    }

    setTodos((prev) => [newOptimisticTodo, ...prev])
    form.reset()

    startTransition(async () => {
      const res = await addTodo(formData)
      if (res?.error) {
        setErrorMsg(res.error)
        // Rollback on error
        setTodos((prev) => prev.filter((t) => t.id !== tempId))
      }
    })
  }

  // Handle Toggle Completion
  const handleToggle = async (id: string, isCompleted: boolean) => {
    setErrorMsg(null)
    // Optimistic Update
    setTodos((prev) =>
      prev.map((t) => (t.id === id ? { ...t, is_completed: isCompleted } : t))
    )

    startTransition(async () => {
      const res = await toggleTodo(id, isCompleted)
      if (res?.error) {
        setErrorMsg(res.error)
        // Rollback
        setTodos((prev) =>
          prev.map((t) => (t.id === id ? { ...t, is_completed: !isCompleted } : t))
        )
      }
    })
  }

  // Handle Delete Task
  const handleDelete = async (id: string) => {
    setErrorMsg(null)
    const originalTodo = todos.find((t) => t.id === id)
    if (!originalTodo) return

    // Optimistic Update
    setTodos((prev) => prev.filter((t) => t.id !== id))

    startTransition(async () => {
      const res = await deleteTodo(id)
      if (res?.error) {
        setErrorMsg(res.error)
        // Rollback
        setTodos((prev) => [originalTodo, ...prev])
      }
    })
  }

  // Sign out handler
  const handleSignOut = () => {
    startTransition(async () => {
      await signout()
    })
  }

  // Date Formatting helper
  const formatDate = (dateStr: string) => {
    try {
      const d = new Date(dateStr)
      return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
    } catch {
      return ''
    }
  }

  return (
    <>
      {/* Header */}
      <div className="header">
        <div className="header-user">
          <h1 className="header-title">AetherTasks</h1>
          <span className="header-email">{userEmail}</span>
        </div>
        <button onClick={handleSignOut} className="signout-btn" type="button">
          Sign Out
        </button>
      </div>

      {/* Stats Widgets */}
      <div className="stats-container">
        <div className="stat-card">
          <div className="stat-value">{stats.total}</div>
          <div className="stat-label">Total</div>
        </div>
        <div className="stat-card" style={{ borderLeft: '1px solid var(--success)' }}>
          <div className="stat-value" style={{ color: 'var(--success)' }}>{stats.completed}</div>
          <div className="stat-label">Completed</div>
        </div>
        <div className="stat-card" style={{ borderLeft: '1px solid var(--warning)' }}>
          <div className="stat-value" style={{ color: 'var(--warning)' }}>{stats.pending}</div>
          <div className="stat-label">Pending</div>
        </div>
      </div>

      {/* Error Message */}
      {errorMsg && (
        <div className="auth-message error" style={{ marginBottom: '24px' }}>
          {errorMsg}
        </div>
      )}

      {/* Add Task Form Panel */}
      <div className="glass-panel">
        <form onSubmit={handleAddTodo} className="todo-form">
          <div className="todo-input-row">
            <input
              type="text"
              name="title"
              placeholder="What needs to be done?"
              required
              className="todo-text-input"
              autoComplete="off"
            />
            <button type="submit" className="todo-submit-btn">
              Add Task
            </button>
          </div>
          
          <div className="todo-selects-row">
            <select name="priority" className="todo-select" defaultValue="medium">
              <option value="low">Low Priority</option>
              <option value="medium">Medium Priority</option>
              <option value="high">High Priority</option>
            </select>

            <select name="category" className="todo-select" defaultValue="General">
              <option value="General">General</option>
              <option value="Work">Work</option>
              <option value="Personal">Personal</option>
              <option value="Urgent">Urgent</option>
              <option value="Finance">Finance</option>
              <option value="Wellness">Wellness</option>
            </select>
          </div>
        </form>
      </div>

      {/* Filter and Search Dashboard */}
      <div className="glass-panel">
        <div className="controls-panel">
          <input
            type="text"
            placeholder="Search tasks..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="search-input"
          />

          <div className="filter-tabs">
            <button
              onClick={() => setFilter('all')}
              className={`filter-tab ${filter === 'all' ? 'active' : ''}`}
              type="button"
            >
              All
            </button>
            <button
              onClick={() => setFilter('active')}
              className={`filter-tab ${filter === 'active' ? 'active' : ''}`}
              type="button"
            >
              Active
            </button>
            <button
              onClick={() => setFilter('completed')}
              className={`filter-tab ${filter === 'completed' ? 'active' : ''}`}
              type="button"
            >
              Completed
            </button>
          </div>
        </div>

        {/* Tasks List */}
        <div className="todo-list">
          {filteredTodos.length > 0 ? (
            filteredTodos.map((todo) => (
              <div
                key={todo.id}
                className={`todo-item ${todo.is_completed ? 'completed' : ''}`}
              >
                <label className="checkbox-container">
                  <input
                    type="checkbox"
                    checked={todo.is_completed}
                    onChange={(e) => handleToggle(todo.id, e.target.checked)}
                  />
                  <span className="checkmark"></span>
                </label>

                <div className="todo-content">
                  <span className="todo-title">{todo.title}</span>
                  <div className="todo-meta-row">
                    <span className={`badge priority-${todo.priority}`}>
                      {todo.priority}
                    </span>
                    {todo.category && (
                      <span className="badge category">{todo.category}</span>
                    )}
                    <span className="todo-date">{formatDate(todo.created_at)}</span>
                  </div>
                </div>

                <button
                  onClick={() => handleDelete(todo.id)}
                  className="delete-btn"
                  title="Delete task"
                  type="button"
                >
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M3 6h18" />
                    <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
                    <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
                  </svg>
                </button>
              </div>
            ))
          ) : (
            <div className="todo-empty">
              <svg
                width="40"
                height="40"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M9 11l3 3L22 4" />
                <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
              </svg>
              <span>{searchQuery ? 'No tasks match search' : 'No tasks here yet!'}</span>
            </div>
          )}
        </div>
      </div>
    </>
  )
}
