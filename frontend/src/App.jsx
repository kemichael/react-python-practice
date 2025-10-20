import { useEffect, useMemo, useState } from 'react'
import './App.css'

const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:8000'

const initialFormState = {
  name: '',
  description: '',
  price: '',
  quantity: '',
}

function App() {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [formData, setFormData] = useState(initialFormState)
  const [editingId, setEditingId] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    fetchProducts()
  }, [])

  const fetchProducts = async () => {
    setLoading(true)
    setError('')
    try {
      const response = await fetch(`${API_URL}/products`)
      if (!response.ok) {
        throw new Error('Failed to load products')
      }
      const data = await response.json()
      setProducts(data)
    } catch (err) {
      setError(err.message || 'Unknown error')
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (event) => {
    const { name, value } = event.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const resetForm = () => {
    setFormData(initialFormState)
    setEditingId(null)
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setSubmitting(true)
    setError('')

    const payload = {
      name: formData.name.trim(),
      description: formData.description.trim() || null,
      price: Number(formData.price),
      quantity: Number(formData.quantity),
    }

    if (!payload.name || Number.isNaN(payload.price) || Number.isNaN(payload.quantity)) {
      setError('名前、価格、在庫数を正しく入力してください')
      setSubmitting(false)
      return
    }

    try {
      const method = editingId ? 'PUT' : 'POST'
      const endpoint = editingId ? `${API_URL}/products/${editingId}` : `${API_URL}/products`

      const response = await fetch(endpoint, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      if (!response.ok) {
        throw new Error('保存に失敗しました')
      }

      resetForm()
      await fetchProducts()
    } catch (err) {
      setError(err.message || 'Unknown error')
    } finally {
      setSubmitting(false)
    }
  }

  const startEdit = (product) => {
    setEditingId(product.id)
    setFormData({
      name: product.name,
      description: product.description ?? '',
      price: product.price,
      quantity: product.quantity,
    })
  }

  const handleDelete = async (productId) => {
    if (!confirm('この商品を削除しますか？')) return
    setError('')
    try {
      const response = await fetch(`${API_URL}/products/${productId}`, {
        method: 'DELETE',
      })
      if (!response.ok) {
        throw new Error('削除に失敗しました')
      }
      if (editingId === productId) {
        resetForm()
      }
      await fetchProducts()
    } catch (err) {
      setError(err.message || 'Unknown error')
    }
  }

  const totalInventoryValue = useMemo(
    () => products.reduce((sum, product) => sum + Number(product.price) * product.quantity, 0),
    [products]
  )

  return (
    <div className="app">
      <header className="app__header">
        <h1>商品管理アプリ</h1>
        <p>Docker 上で動作する React + FastAPI + MySQL のシンプルな CRUD デモ</p>
      </header>

      <section className="card">
        <h2>{editingId ? '商品を更新' : '商品を登録'}</h2>
        <form onSubmit={handleSubmit} className="product-form">
          <label>
            商品名
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="例: ノートパソコン"
              required
            />
          </label>
          <label>
            説明
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="商品の説明を入力"
              rows={3}
            />
          </label>
          <div className="form-row">
            <label>
              価格 (円)
              <input
                type="number"
                name="price"
                value={formData.price}
                onChange={handleChange}
                min="0"
                step="0.01"
                required
              />
            </label>
            <label>
              在庫数
              <input
                type="number"
                name="quantity"
                value={formData.quantity}
                onChange={handleChange}
                min="0"
                step="1"
                required
              />
            </label>
          </div>
          <div className="form-actions">
            <button type="submit" disabled={submitting}>
              {submitting ? '送信中...' : editingId ? '更新する' : '登録する'}
            </button>
            {editingId && (
              <button type="button" className="secondary" onClick={resetForm}>
                キャンセル
              </button>
            )}
          </div>
        </form>
      </section>

      <section className="card">
        <div className="card__title">
          <h2>登録済み商品</h2>
          <span className="inventory-total">
            合計在庫額: ¥{totalInventoryValue.toLocaleString()}
          </span>
        </div>

        {error && <div className="error">{error}</div>}
        {loading ? (
          <div className="loading">読み込み中...</div>
        ) : products.length === 0 ? (
          <p>登録されている商品はありません。</p>
        ) : (
          <table className="product-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>商品名</th>
                <th>説明</th>
                <th>価格</th>
                <th>在庫数</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {products.map((product) => (
                <tr key={product.id}>
                  <td>{product.id}</td>
                  <td>{product.name}</td>
                  <td className="product-description">
                    {product.description ? product.description : '—'}
                  </td>
                  <td>¥{Number(product.price).toLocaleString()}</td>
                  <td>{product.quantity}</td>
                  <td className="table-actions">
                    <button type="button" onClick={() => startEdit(product)}>
                      編集
                    </button>
                    <button type="button" className="danger" onClick={() => handleDelete(product.id)}>
                      削除
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  )
}

export default App
