import { useEffect, useState } from 'react'

const ADMIN_PASSWORD = import.meta.env.VITE_ADMIN_PASSWORD
const IMGBB_KEY = '64e355ca96792b7ab41350d5bbe25717'

export default function Admin() {
  const [isLogin, setIsLogin] = useState(localStorage.getItem('admin_login') === 'yes')
  const [password, setPassword] = useState('')
  const [products, setProducts] = useState([])
  const [orders, setOrders] = useState([])
  const [form, setForm] = useState({ name: '', description: '', price: '', category: '', stock: '', image: '' })
  const [uploading, setUploading] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)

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

  const handleImageUpload = async (e) => {
    const file = e.target.files[0]
    if (!file) return
    setUploading(true)
    try {
      const formData = new FormData()
      formData.append('image', file)
      const res = await fetch(`https://api.imgbb.com/1/upload?key=${IMGBB_KEY}`, { method: 'POST', body: formData })
      const data = await res.json()
      if (data.success) {
        setForm(prev => ({ ...prev, image: data.data.url }))
        alert('تم رفع الصورة بنجاح ✅')
      } else alert('فشل رفع الصورة، حاول مرة ثانية')
    } catch { alert('في خطأ في الرفع، تأكد من النت') }
    setUploading(false)
  }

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

  // بدء التعديل - يعبي الفورم فوق
  const startEdit = (p) => {
    setEditingId(p.id)
    setForm({ name: p.name || '', description: p.description || '', price: String(p.price || ''), category: p.category || '', stock: String(p.stock || ''), image: p.image || '' })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
  const cancelEdit = () => {
    setEditingId(null)
    setForm({ name: '', description: '', price: '', category: '', stock: '', image: '' })
  }

  const addProduct = async (e) => {
    e.preventDefault()
    if (!form.image) return alert('ارفع صورة المنتج أولاً 📷')
    const payload = { name: form.name, description: form.description || 'بدون وصف', price: Number(form.price), category: form.category || 'عام', stock: Number(form.stock) || 0, image: form.image || null }
    let res
    if (editingId) {
      res = await fetch(`https://my-store-api-production-39b28de6.up.railway.app/api/products/${editingId}`, {
        method: 'PUT', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }, body: JSON.stringify(payload)
      })
    } else {
      res = await fetch('https://my-store-api-production-39b28de6.up.railway.app/api/products', {
        method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }, body: JSON.stringify(payload)
      })
    }
    if (!res.ok) return alert('في خطأ، تأكد أن السعر رقم بس')
    setForm({ name: '', description: '', price: '', category: '', stock: '', image: '' })
    setEditingId(null)
    load()
    alert(editingId ? 'تم حفظ التعديل ✅' : 'تمت إضافة المنتج ✅')
  }

  // الحذف الفخم - يفتح المربع، ما يحذف مباشرة
  const confirmDelete = async () => {
    if (!deleteTarget) return
    await fetch(`https://my-store-api-production-39b28de6.up.railway.app/api/products/${deleteTarget.id}`, { method: 'DELETE' })
    setDeleteTarget(null)
    load()
  }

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
          <div style={{ background: '#1a1a1a', padding: 20, borderRadius: 16, flex: 1, border: '1px solid #2a2a2a', textAlign: 'center' }}><div style={{ fontSize: 28 }}>💰</div><b>{orders.reduce((s, o) => s + Number(o.total), 0)} ر.ي مبيعات</b></div>
        </div>

        <form onSubmit={addProduct} style={{ background: editingId ? '#2a2200' : '#1a1a1a', padding: 20, borderRadius: 16, display: 'grid', gap: 10, border: editingId ? '2px solid #c9a227' : '1px solid #2a2a2a' }}>
          <h3 style={{ margin: 0 }}>{editingId ? '✏️ تعديل المنتج - عدل اللي تبغاه واضغط حفظ' : '➕ إضافة منتج جديد'}</h3>
          {editingId && <button type="button" onClick={cancelEdit} style={{ background: '#333', color: '#fff', border: 'none', padding: 10, borderRadius: 10, cursor: 'pointer' }}>إلغاء التعديل ✕ والعودة للإضافة</button>}
          <div>
            <label style={{ display: 'block', textAlign: 'center', background: uploading ? '#333' : '#25D366', color: '#fff', padding: 14, borderRadius: 10, cursor: 'pointer', fontWeight: 'bold' }}>
              {uploading ? '⏳ جاري رفع الصورة...' : '📷 اختر صورة من جوالك / جهازك'}
              <input type="file" accept="image/*" onChange={handleImageUpload} style={{ display: 'none' }} />
            </label>
            {form.image && (
              <div style={{ marginTop: 10, textAlign: 'center' }}>
                <img src={form.image} style={{ width: 150, height: 150, objectFit: 'cover', borderRadius: 12, border: '2px solid #c9a227' }} />
                <p style={{ color: '#4caf50', fontSize: 12, margin: '6px 0 0' }}>✅ تم رفع الصورة بنجاح</p>
              </div>
            )}
            <input placeholder="أو الصق رابط صورة هنا اذا حبيت" value={form.image} onChange={e => setForm({ ...form, image: e.target.value })} style={{ padding: 11, borderRadius: 10, border: '1px solid #333', background: '#222', color: '#fff', width: '100%', boxSizing: 'border-box', marginTop: 10 }} />
          </div>
          {['name', 'price', 'category', 'stock', 'description'].map(k => (
            <input key={k} placeholder={{ name: 'اسم المنتج', price: 'السعر - رقم بس', category: 'التصنيف', stock: 'المخزون', description: 'الوصف' }[k]} value={form[k]} onChange={e => setForm({ ...form, [k]: e.target.value })} required={k === 'name' || k === 'price'} style={{ padding: 11, borderRadius: 10, border: '1px solid #333', background: '#222', color: '#fff' }} />
          ))}
          <button style={{ background: editingId ? '#f5d76e' : '#c9a227', color: '#000', padding: 12, border: 'none', borderRadius: 10, fontWeight: 'bold', cursor: 'pointer' }}>{editingId ? 'حفظ التعديل ✅' : 'إضافة المنتج ✅'}</button>
        </form>

        <h2 style={{ marginTop: 25 }}>📦 الطلبات</h2>
        {orders.length === 0 && <p style={{ color: '#888' }}>لا توجد طلبات بعد</p>}
        {orders.map(o => (
          <div key={o.id} style={{ background: '#1a1a1a', padding: 16, borderRadius: 14, marginBottom: 10, border: '1px solid #2a2a2a' }}>
            <b>طلب #{o.id} - {o.customer_name}</b> <span style={{ float: 'left', background: '#c9a227', color: '#000', padding: '3px 10px', borderRadius: 20, fontSize: 12 }}>{o.status}</span>
            <div style={{ color: '#aaa', fontSize: 13, marginTop: 6 }}>📞 {o.phone} | 💰 {o.total} ر.ي | 🕒 {new Date(o.created_at).toLocaleString('ar')} | 💳 {o.payment_method === 'amjad' ? 'بنك أمجاد' : o.payment_method === 'kuraimi' ? 'الكريمي' : o.payment_method === 'cod' ? 'عند الاستلام' : o.payment_method || ''}</div>
            <div style={{ marginTop: 8, background: '#222', padding: 10, borderRadius: 10, fontSize: 13 }}>{o.items?.map((it, idx) => <div key={idx}>- {it.name} × {it.qty} = {it.price * it.qty} ر.ي</div>)}</div>
          </div>
        ))}

        <h2>المنتجات</h2>
        {products.map(p => (
          <div key={p.id} style={{ display: 'flex', gap: 10, alignItems: 'center', background: '#1a1a1a', padding: 12, borderRadius: 12, marginBottom: 8 }}>
            <img src={p.image || 'https://via.placeholder.com/80'} style={{ width: 55, height: 55, objectFit: 'cover', borderRadius: 10 }} />
            <div style={{ flex: 1 }}><b>{p.name}</b><div style={{ color: '#aaa', fontSize: 13 }}>{p.price} ر.ي - {p.category}</div></div>
            <button onClick={() => startEdit(p)} style={{ background: '#c9a227', color: '#000', border: 'none', padding: '8px 14px', borderRadius: 8, fontWeight: 'bold', cursor: 'pointer' }}>✏️ تعديل</button>
            <button onClick={() => setDeleteTarget(p)} style={{ background: '#ff5252', color: '#fff', border: 'none', padding: '8px 14px', borderRadius: 8, cursor: 'pointer' }}>🗑️ حذف</button>
          </div>
        ))}
      </div>

      {/* مربع الحذف الفخم - بدال confirm التقليدي */}
      {deleteTarget && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(6px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 200, padding: 16 }}>
          <div style={{ background: '#161616', borderRadius: 28, padding: 28, maxWidth: 380, width: '100%', textAlign: 'center', border: '2px solid #ff5252', position: 'relative', overflow: 'hidden' }}>
            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 6, background: 'linear-gradient(90deg,#ff5252,#ff8a80,#ff5252)' }}></div>
            <div style={{ width: 80, height: 80, margin: '10px auto 16px', borderRadius: '50%', background: '#ff525522', border: '2px solid #ff5252', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 36 }}>🗑️</div>
            <img src={deleteTarget.image} style={{ width: 90, height: 90, objectFit: 'cover', borderRadius: 14, marginBottom: 10, border: '1px solid #333' }} />
            <h2 style={{ margin: '0 0 6px', fontSize: 20 }}>هل تحذف هذا المنتج؟</h2>
            <p style={{ color: '#aaa', fontSize: 14, margin: '0 0 6px' }}>بتنحذف <b style={{ color: '#fff' }}>{deleteTarget.name}</b> نهائياً</p>
            <p style={{ color: '#ff8a80', fontSize: 12, margin: '0 0 18px' }}>⚠️ هذا الإجراء ما يتراجع</p>
            <div style={{ display: 'flex', gap: 10 }}>
              <button onClick={() => setDeleteTarget(null)} style={{ flex: 1, background: '#333', color: '#fff', border: 'none', padding: 13, borderRadius: 14, fontWeight: 'bold', cursor: 'pointer' }}>إلغاء</button>
              <button onClick={confirmDelete} style={{ flex: 1, background: '#ff5252', color: '#fff', border: 'none', padding: 13, borderRadius: 14, fontWeight: 'bold', cursor: 'pointer' }}>نعم، احذف 🗑️</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}