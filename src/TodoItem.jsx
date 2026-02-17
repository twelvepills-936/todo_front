import { useState } from 'react'

export function TodoItem({ todo, onToggle, onDelete, onEdit, darkMode, theme }) {
  const [isEditing, setIsEditing] = useState(false)
  const [draftTitle, setDraftTitle] = useState(todo.title)
  const [showActions, setShowActions] = useState(false)

  const handleSave = async () => {
    const trimmed = draftTitle.trim()
    if (!trimmed || trimmed === todo.title) {
      setIsEditing(false)
      setDraftTitle(todo.title)
      return
    }
    await onEdit(todo.id, trimmed)
    setIsEditing(false)
  }

  const purpleColor = '#8B5CF6'

  return (
    <div
      style={{
        ...styles.item,
        borderBottom: `1px solid ${purpleColor}`,
        paddingBottom: '12px',
        marginBottom: '12px',
      }}
      onMouseEnter={() => setShowActions(true)}
      onMouseLeave={() => setShowActions(false)}
    >
      <div style={styles.left}>
        <input
          type="checkbox"
          checked={todo.completed}
          onChange={() => onToggle(todo.id, !todo.completed)}
          style={{
            ...styles.checkbox,
            accentColor: purpleColor,
            width: '20px',
            height: '20px',
            cursor: 'pointer',
          }}
        />

        {isEditing ? (
          <input
            style={{
              ...styles.editInput,
              borderColor: purpleColor,
              backgroundColor: theme.cardBg,
              color: theme.text,
            }}
            value={draftTitle}
            onChange={(e) => setDraftTitle(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleSave()
              if (e.key === 'Escape') {
                setIsEditing(false)
                setDraftTitle(todo.title)
              }
            }}
            autoFocus
          />
        ) : (
          <span
            style={{
              ...styles.title,
              textDecoration: todo.completed ? 'line-through' : 'none',
              color: todo.completed ? theme.textSecondary : theme.text,
            }}
            onDoubleClick={() => setIsEditing(true)}
          >
            {todo.title}
          </span>
        )}
      </div>

      {showActions && !isEditing && (
        <div style={styles.actions}>
          <button
            style={styles.actionButton}
            onClick={() => setIsEditing(true)}
            title="Редактировать"
          >
            ✏️
          </button>
          <button
            style={styles.actionButton}
            onClick={() => onDelete(todo.id)}
            title="Удалить"
          >
            🗑️
          </button>
        </div>
      )}
    </div>
  )
}

const styles = {
  item: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '12px 0',
  },
  left: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
    flex: 1,
  },
  checkbox: {
    cursor: 'pointer',
  },
  title: {
    fontSize: '16px',
    fontWeight: '400',
    cursor: 'pointer',
    flex: 1,
  },
  editInput: {
    flex: 1,
    padding: '8px 12px',
    fontSize: '16px',
    borderRadius: '6px',
    border: '2px solid',
    outline: 'none',
  },
  actions: {
    display: 'flex',
    gap: '8px',
    alignItems: 'center',
  },
  actionButton: {
    padding: '4px 8px',
    fontSize: '18px',
    backgroundColor: 'transparent',
    border: 'none',
    cursor: 'pointer',
    opacity: 0.6,
    transition: 'opacity 0.2s ease',
  },
}
