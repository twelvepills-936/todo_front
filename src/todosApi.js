const API_BASE_URL = 'http://localhost:3000' // поменяй на URL своего бэкенда

async function request(path, options = {}) {
  const resp = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  })

  if (!resp.ok) {
    const text = await resp.text().catch(() => '')
    throw new Error(text || `Request failed with status ${resp.status}`)
  }

  if (resp.status === 204) return null

  return resp.json()
}

export async function getTodos() {
  return request('/todos')
}

export async function createTodo(title) {
  return request('/todos', {
    method: 'POST',
    body: JSON.stringify({ title }),
  })
}

export async function updateTodo(id, payload) {
  return request(`/todos/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  })
}

export async function deleteTodo(id) {
  return request(`/todos/${id}`, {
    method: 'DELETE',
  })
}

