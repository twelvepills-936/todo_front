import { useEffect, useMemo, useState } from 'react'
import { TodoList } from './TodoList'
import { getTodos, updateTodo, deleteTodo, createTodo } from './todosApi'

function App() {
  const [todos, setTodos] = useState([])
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('all') // all, active, completed
  const [darkMode, setDarkMode] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showAddForm, setShowAddForm] = useState(false)
  const [newTodoTitle, setNewTodoTitle] = useState('')

  useEffect(() => {
    let cancelled = false

    async function load() {
      try {
        setLoading(true)
        setError('')
        const data = await getTodos()
        if (!cancelled) {
          setTodos(data)
        }
      } catch (e) {
        if (!cancelled) {
          setError(e.message || 'Не удалось загрузить список задач')
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    load()

    return () => {
      cancelled = true
    }
  }, [])

  const handleToggle = async (id, completed) => {
    const updated = await updateTodo(id, { completed })
    setTodos((prev) => prev.map((t) => (t.id === id ? updated : t)))
  }

  const handleEdit = async (id, title) => {
    const updated = await updateTodo(id, { title })
    setTodos((prev) => prev.map((t) => (t.id === id ? updated : t)))
  }

  const handleDelete = async (id) => {
    await deleteTodo(id)
    setTodos((prev) => prev.filter((t) => t.id !== id))
  }

  const handleAdd = async () => {
    if (!newTodoTitle.trim()) return
    try {
      const newTodo = await createTodo(newTodoTitle.trim())
      setTodos((prev) => [...prev, newTodo])
      setNewTodoTitle('')
      setShowAddForm(false)
    } catch (e) {
      setError(e.message || 'Не удалось добавить задачу')
    }
  }

  const filteredTodos = useMemo(() => {
    let result = todos

    // Фильтрация по статусу
    if (filter === 'active') {
      result = result.filter((t) => !t.completed)
    } else if (filter === 'completed') {
      result = result.filter((t) => t.completed)
    }

    // Фильтрация по поиску
    const q = search.trim().toLowerCase()
    if (q) {
      result = result.filter((t) => t.title.toLowerCase().includes(q))
    }

    return result
  }, [todos, filter, search])

  const theme = darkMode
    ? {
        background: '#1a1a1a',
        cardBg: '#2d2d2d',
        text: '#ffffff',
        textSecondary: '#a0a0a0',
        border: '#404040',
      }
    : {
        background: '#f5f5f5',
        cardBg: '#ffffff',
        text: '#000000',
        textSecondary: '#999999',
        border: '#e0e0e0',
      }

  return (
    <div
      style={{
        ...styles.page,
        backgroundColor: theme.background,
        color: theme.text,
      }}
    >
      <div style={{ ...styles.container, maxWidth: '800px', margin: '0 auto', padding: '40px 20px', backgroundColor: theme.cardBg, borderRadius: '8px' }}>
        {/* Заголовок TODO LIST с декоративными элементами */}
        <h1 style={styles.title}>
          <span style={styles.titleText}>
            T
            <span style={styles.decorativeO}>
              <span style={styles.decorativeCircle1}></span>
              <span style={styles.decorativeCircle2}></span>
              O
            </span>
            D
            <span style={styles.decorativeO}>
              <span style={styles.decorativeCircle1}></span>
              <span style={styles.decorativeCircle2}></span>
              O
            </span>
            {' '}LIST
          </span>
        </h1>

        {/* Поиск и фильтры */}
        <div style={styles.searchSection}>
          <div style={styles.searchWrapper}>
            <input
              type="text"
              placeholder="Search note..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{
                ...styles.searchInput,
                borderColor: darkMode ? '#8B5CF6' : '#8B5CF6',
                backgroundColor: theme.cardBg,
                color: theme.text,
              }}
            />
            <span style={styles.searchIcon}>🔍</span>
            <div style={styles.searchUnderline}></div>
          </div>

          <div style={styles.controlsRow}>
            <button
              style={styles.filterButton}
              onClick={() => {
                const filters = ['all', 'active', 'completed']
                const currentIndex = filters.indexOf(filter)
                setFilter(filters[(currentIndex + 1) % filters.length])
              }}
            >
              {filter.toUpperCase()}
              <span style={styles.chevron}>▼</span>
            </button>
            <button style={styles.darkModeButton} onClick={() => setDarkMode(!darkMode)}>
              {darkMode ? '☀️' : '🌙'}
            </button>
          </div>
        </div>

        {error && <div style={styles.error}>{error}</div>}

        {/* Список задач */}
        {loading ? (
          <div style={{ textAlign: 'center', padding: '40px', color: theme.textSecondary }}>
            Загрузка...
          </div>
        ) : (
          <TodoList
            todos={filteredTodos}
            onToggle={handleToggle}
            onDelete={handleDelete}
            onEdit={handleEdit}
            darkMode={darkMode}
            theme={theme}
          />
        )}

        {/* Форма добавления (появляется при клике на FAB) */}
        {showAddForm && (
          <div style={styles.addFormOverlay} onClick={() => setShowAddForm(false)}>
            <div style={{ ...styles.addForm, backgroundColor: theme.cardBg }} onClick={(e) => e.stopPropagation()}>
              <input
                type="text"
                placeholder="Новая задача..."
                value={newTodoTitle}
                onChange={(e) => setNewTodoTitle(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleAdd()
                  if (e.key === 'Escape') {
                    setShowAddForm(false)
                    setNewTodoTitle('')
                  }
                }}
                style={{
                  ...styles.addFormInput,
                  borderColor: '#8B5CF6',
                  backgroundColor: theme.cardBg,
                  color: theme.text,
                }}
                autoFocus
              />
              <div style={styles.addFormButtons}>
                <button style={styles.addFormCancel} onClick={() => {
                  setShowAddForm(false)
                  setNewTodoTitle('')
                }}>
                  Отмена
                </button>
                <button style={styles.addFormSubmit} onClick={handleAdd}>
                  Добавить
                </button>
              </div>
            </div>
          </div>
        )}

        {/* FAB кнопка */}
        <button style={styles.fab} onClick={() => setShowAddForm(true)}>
          <span style={styles.fabIcon}>+</span>
        </button>
      </div>
    </div>
  )
}

const styles = {
  page: {
    minHeight: '100vh',
    width: '100vw',
    padding: 0,
    margin: 0,
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    transition: 'background-color 0.3s ease',
  },
  container: {
    position: 'relative',
  },
  title: {
    margin: '0 0 40px',
    textAlign: 'center',
    fontSize: '42px',
    fontWeight: '900',
    letterSpacing: '3px',
    color: '#000000',
    textTransform: 'uppercase',
  },
  titleText: {
    position: 'relative',
  },
  decorativeO: {
    position: 'relative',
    display: 'inline-block',
  },
  decorativeCircle1: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%)',
    width: '24px',
    height: '24px',
    borderRadius: '50%',
    backgroundColor: '#FFB6C1',
    opacity: 0.6,
    zIndex: 0,
  },
  decorativeCircle2: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%)',
    width: '18px',
    height: '18px',
    borderRadius: '50%',
    backgroundColor: '#ADD8E6',
    opacity: 0.6,
    zIndex: 1,
  },
  searchSection: {
    display: 'flex',
    gap: '12px',
    alignItems: 'flex-start',
    marginBottom: '30px',
    flexWrap: 'wrap',
  },
  searchWrapper: {
    flex: 1,
    minWidth: '200px',
    position: 'relative',
  },
  searchInput: {
    width: '100%',
    padding: '12px 40px 12px 16px',
    fontSize: '16px',
    borderRadius: '8px',
    border: '2px solid #8B5CF6',
    outline: 'none',
    boxSizing: 'border-box',
  },
  searchIcon: {
    position: 'absolute',
    right: '14px',
    top: '50%',
    transform: 'translateY(-50%)',
    fontSize: '20px',
    color: '#8B5CF6',
    pointerEvents: 'none',
    userSelect: 'none',
  },
  searchUnderline: {
    width: '100%',
    height: '2px',
    backgroundColor: '#8B5CF6',
    marginTop: '4px',
  },
  controlsRow: {
    display: 'flex',
    gap: '8px',
  },
  filterButton: {
    padding: '12px 16px',
    fontSize: '14px',
    fontWeight: '600',
    backgroundColor: '#8B5CF6',
    color: '#ffffff',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    whiteSpace: 'nowrap',
  },
  chevron: {
    fontSize: '10px',
  },
  darkModeButton: {
    padding: '12px',
    fontSize: '18px',
    backgroundColor: '#8B5CF6',
    color: '#ffffff',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    width: '44px',
    height: '44px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  error: {
    padding: '12px 16px',
    borderRadius: '8px',
    backgroundColor: '#fee',
    color: '#c00',
    fontSize: '14px',
    marginBottom: '16px',
  },
  fab: {
    position: 'fixed',
    bottom: '30px',
    right: '30px',
    width: '64px',
    height: '64px',
    borderRadius: '50%',
    backgroundColor: '#8B5CF6',
    border: 'none',
    cursor: 'pointer',
    boxShadow: '0 4px 12px rgba(139, 92, 246, 0.4)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000,
    transition: 'transform 0.2s ease',
  },
  fabIcon: {
    fontSize: '32px',
    color: '#ffffff',
    fontWeight: '300',
    lineHeight: '1',
  },
  addFormOverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2000,
  },
  addForm: {
    padding: '24px',
    borderRadius: '12px',
    minWidth: '400px',
    boxShadow: '0 8px 24px rgba(0, 0, 0, 0.2)',
  },
  addFormInput: {
    width: '100%',
    padding: '12px 16px',
    fontSize: '16px',
    borderRadius: '8px',
    border: '2px solid #8B5CF6',
    outline: 'none',
    marginBottom: '16px',
    boxSizing: 'border-box',
  },
  addFormButtons: {
    display: 'flex',
    gap: '12px',
    justifyContent: 'flex-end',
  },
  addFormCancel: {
    padding: '10px 20px',
    fontSize: '14px',
    borderRadius: '8px',
    border: '2px solid #ccc',
    backgroundColor: 'transparent',
    cursor: 'pointer',
  },
  addFormSubmit: {
    padding: '10px 20px',
    fontSize: '14px',
    borderRadius: '8px',
    border: 'none',
    backgroundColor: '#8B5CF6',
    color: '#ffffff',
    cursor: 'pointer',
    fontWeight: '600',
  },
}

export default App
