import { useEffect, useState } from 'react'

const ADMIN_PASSWORD = import.meta.env.VITE_ADMIN_PASSWORD// <-- غير كلمة المرور من هنا

export default function Admin() {
  const [isLogin, setIsLogin] = useState(localStorage.getItem('admin_login') === 'yes')
  const [password, setPassword] = useState('')
  const [products, setProducts] = useState([])
  const [orders, setOrders] = useState([])
  const [form, setForm] = useState({ name: '', description: '', price: '', category: '', stock: '', image: '' })

  const load = async () => {
    const res = await fetch('https://my-store-api-production-39b28de6.up.railway.app/api/products')
    setProducts(await res.json())
    const res2 = await fetch('https://my-store-api-production-39b28de6.up.railway.app/api/orders')
    if (res2.ok) setOrders(await res2.json())
  }
  useEffect(() => { if (isLogin) load() }, [isLogin])

  const login = () => {
    if (password === ADMIN_PASSWORD) {
      localStorage.setItem('admin_login', 'yes')
      setIsLogin(true)
    } else alert('كلمة المرور غلط ❌')
  }
  const logout = () => { localStorage.removeItem('admin_login'); setIsLogin(false); setPassword('') }

  // شاشة الدخول
  if (!isLogin) {
    return (
      <div style={{ direction: 'rtl', fontFamily: 'Tahoma', background: '#0f0f0f', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
        <div style={{ background: '#1a1a1a', padding: 35, borderRadius: 20, width: '100%', maxWidth: 380, textAlign: 'center', border: '1px solid #c9a227' }}>
          <div style={{ fontSize: 50 }}>🔐</div>
          <h2 style={{ color: '#fff', margin: '10px 0 5px' }}>لوحة المدير</h2>
          <p style={{ color: '#aaa', fontSize: 13 }}>هذه الصفحة للمدير فقط</p>
          <input type="password" placeholder="اكتب كلمة المرور" value={password} onChange={e => setPassword(e.target.value)} onKeyDown={e => e.key === 'Enter' && login()} style={{ width: '100%', padding: 13, borderRadius: 12, border: '1px solid #333', background: '#222', color: '#fff', boxSizing: 'border-box', marginTop: 15, textAlign: 'center' }} />
          <button onClick={login} style={{ width: '100%', background: '#c9a227', color: '#000', border: 'none', padding: 13, borderRadius: 12, marginTop: 12, fontWeight: 'bold', cursor: 'pointer' }}>دخول ✨</button>
          <a href="/" style={{ display: 'block', color: '#888', marginTop: 15, fontSize: 13 }}>العودة للمتجر</a>
        </div>
      </div>
    )
  }

  const addProduct = async (e) => {
    e.preventDefault()
    const res = await fetch('https://my-store-api-production-39b28de6.up.railway.app/api/products', {
      method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify({ name: form.name, description: form.description || 'بدون وصف', price: Number(form.price), category: form.category || 'عام', stock: Number(form.stock) || 0, image: form.image || null })
    })
    if (!res.ok) return alert('في خطأ')
    setForm({ name: '', description: '', price: '', category: '', stock: '', image: '' })
    load()
  }
  const deleteProduct = async (id) => { if (!confirm('تحذف المنتج؟')) return; await fetch(`https://my-store-api-production-39b28de6.up.railway.app/api/products/${id}`, { method: 'DELETE' }); load() }

  return (
    <div style={{ direction: 'rtl', fontFamily: 'Tahoma', background: '#0f0f0f', minHeight: '100vh', color: '#fff', padding: 20 }}>
      <div style={{ maxWidth: 1000, margin: 'auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h1>👑 لوحة تحكم <span style={{ color: '#c9a227' }}>المدير</span></h1>
          <button onClick={logout} style={{ background: '#ff5252', color: '#fff', border: 'none', padding: '8px 18px', borderRadius: 20, cursor: 'pointer' }}>خروج</button>
        </div>
        <div style={{ display: 'flex', gap: 12, marginBottom: 20 }}>
          <div style={{ background: '#1a1a1a', padding: 20, borderRadius: 16, flex: 1, border: '1px solid #2a2a2a', textAlign: 'center' }}><div style={{ fontSize: 28 }}>📦</div><b>{products.length} منتج</b></div>
          <div style={{ background: '#1a1a1a', padding: 20, borderRadius: 16, flex: 1, border: '1px solid #2a2a2a', textAlign: 'center' }}><div style={{ fontSize: 28 }}>🛒</div><b>{orders.length} طلب</b></div>
          <div style={{ background: '#1a1a1a', padding: 20, borderRadius: 16, flex: 1, border: '1px solid #2a2a2a', textAlign: 'center' }}><div style={{ fontSize: 28 }}>💰</div><b>{orders.reduce((s, o) => s + Number(o.total), 0)} ر.س مبيعات</b></div>
        </div>

        <form onSubmit={addProduct} style={{ background: '#1a1a1a', padding: 20, borderRadius: 16, display: 'grid', gap: 10, border: '1px solid #2a2a2a' }}>
          <h3 style={{ margin: 0 }}>➕ إضافة منتج جديد</h3>
          {['name', 'price', 'category', 'stock', 'image', 'description'].map(k => (
            <input key={k} placeholder={{ name: 'اسم المنتج', price: 'السعر', category: 'التصنيف', stock: 'المخزون', image: 'رابط الصورة', description: 'الوصف' }[k]} value={form[k]} onChange={e => setForm({ ...form, [k]: e.target.value })} required={k === 'name' || k === 'price'} style={{ padding: 11, borderRadius: 10, border: '1px solid #333', background: '#222', color: '#fff' }} />
          ))}
          <button style={{ background: '#c9a227', color: '#000', padding: 12, border: 'none', borderRadius: 10, fontWeight: 'bold', cursor: 'pointer' }}>إضافة المنتج ✅</button>
        </form>

        <h2 style={{ marginTop: 25 }}>📦 الطلبات</h2>
        {orders.length === 0 && <p style={{ color: '#888' }}>لا توجد طلبات بعد</p>}
        {orders.map(o => (
          <div key={o.id} style={{ background: '#1a1a1a', padding: 16, borderRadius: 14, marginBottom: 10, border: '1px solid #2a2a2a' }}>
            <b>طلب #{o.id} - {o.customer_name}</b> <span style={{ float: 'left', background: '#c9a227', color: '#000', padding: '3px 10px', borderRadius: 20, fontSize: 12 }}>{o.status}</span>
            <div style={{ color: '#aaa', fontSize: 13, marginTop: 6 }}>📞 {o.phone} | 💰 {o.total} ر.س | 🕒 {new Date(o.created_at).toLocaleString('ar')}</div>
            <div style={{ marginTop: 8, background: '#222', padding: 10, borderRadius: 10, fontSize: 13 }}>{o.items?.map((it, idx) => <div key={idx}>- {it.name} × {it.qty} = {it.price * it.qty} ر.س</div>)}</div>
          </div>
        ))}

        <h2>المنتجات</h2>
        {products.map(p => (
          <div key={p.id} style={{ display: 'flex', gap: 10, alignItems: 'center', background: '#1a1a1a', padding: 12, borderRadius: 12, marginBottom: 8 }}>
            <img src={p.image || 'https://via.placeholder.com/80'} style={{ width: 55, height: 55, objectFit: 'cover', borderRadius: 10 }} />
            <div style={{ flex: 1 }}><b>{p.name}</b><div style={{ color: '#aaa', fontSize: 13 }}>{p.price} ر.س - {p.category}</div></div>
            <button onClick={() => deleteProduct(p.id)} style={{ background: '#ff5252', color: '#fff', border: 'none', padding: '8px 14px', borderRadius: 8 }}>حذف</button>
          </div>
        ))}
      </div>
    </div>
  )
}