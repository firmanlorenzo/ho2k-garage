import { create } from 'zustand'
import api from '../lib/api'

const useCartStore = create((set, get) => ({
  items:    [],
  subtotal: 0,
  loading:  false,

  fetchCart: async () => {
    try {
      set({ loading: true })
      const res = await api.get('/api/cart')
      const { items, subtotal } = res.data.data
      set({ items, subtotal })
    } catch {
      // user belum login atau cart kosong — normal
    } finally {
      set({ loading: false })
    }
  },

  addItem: async (productId, quantity = 1) => {
    const res = await api.post('/api/cart/items', { product_id: productId, quantity })
    await get().fetchCart()
    return res.data
  },

  updateItem: async (itemId, quantity) => {
    await api.put(`/api/cart/items/${itemId}`, { quantity })
    await get().fetchCart()
  },

  removeItem: async (itemId) => {
    await api.delete(`/api/cart/items/${itemId}`)
    await get().fetchCart()
  },

  clearCart: async () => {
    await api.delete('/api/cart')
    set({ items: [], subtotal: 0 })
  },

  total:       () => get().items.reduce((s, it) => s + Number(it.price) * it.quantity, 0),
  itemCount:   () => get().items.reduce((s, it) => s + it.quantity, 0),
  reset:       () => set({ items: [], subtotal: 0 }),
}))

export default useCartStore
