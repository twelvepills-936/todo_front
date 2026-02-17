import { TodoItem } from './TodoItem'

export function TodoList({ todos, onToggle, onDelete, onEdit, darkMode, theme }) {
  if (!todos.length) {
    return (
      <div style={{ textAlign: 'center', padding: '60px 20px', color: theme.textSecondary }}>
        <p style={{ fontSize: '16px', margin: 0 }}>Список пуст. Добавьте задачи.</p>
      </div>
    )
  }

  return (
    <div style={{ listStyle: 'none', padding: 0, margin: 0 }}>
      {todos.map((todo) => (
        <TodoItem
          key={todo.id}
          todo={todo}
          onToggle={onToggle}
          onDelete={onDelete}
          onEdit={onEdit}
          darkMode={darkMode}
          theme={theme}
        />
      ))}
    </div>
  )
}
