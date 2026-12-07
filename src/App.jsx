import { useEffect, useState } from 'react'

export default function App() {
  const [products, setProducts] = useState([])
  const [cart, setCart] = useState(() => JSON.parse(localStorage.getItem('cart') || '[]'))
  const [showCart, setShowCart] = useState(false)
  const [customerName, setCustomerName] = useState('')
  const [phone, setPhone] = useState('')
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('الكل')
  const [showSuccess, setShowSuccess] = useState(false)
  const [orderId, setOrderId] = useState('')

  useEffect(() => { fetch('https://my-store-api-production-39b28de6.up.railway.app/api/products').then(r => r.json()).then(setProducts) }, [])
  useEffect(() => { localStorage.setItem('cart', JSON.stringify(cart)) }, [cart])

  const addToCart = (p) => {
    const f = cart.find(i => i.id === p.id)
    if (f) setCart(cart.map(i => i.id === p.id ? { ...i, qty: i.qty + 1 } : i))
    else setCart([...cart, { ...p, qty: 1 }])
    setShowCart(true)
  }
  const total = cart.reduce((s, i) => s + Number(i.price) * i.qty, 0)
  const count = cart.reduce((s, i) => s + i.qty, 0)

  const checkout = async () => {
    if (!customerName || !phone) return alert('اكتب اسمك ورقم جوالك')
    if (!cart.length) return alert('السلة فاضية')
    const res = await fetch('https://my-store-api-production-39b28de6.up.railway.app/api/orders', {
      method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify({ customer_name: customerName, phone, total, items: cart.map(i => ({ id: i.id, name: i.name, price: i.price, qty: i.qty })) })
    })
    if (res.ok) {
      setOrderId(Math.floor(1000 + Math.random() * 9000))
      setCart([]); setCustomerName(''); setPhone(''); setShowCart(false)
      setShowSuccess(true)
    }
    else alert('في خطأ، حاول مرة ثانية')
  }

  const filtered = products.filter(p => p.name.toLowerCase().includes(search.toLowerCase()) && (category === 'الكل' || p.category === category))
  const categories = ['الكل', ...new Set(products.map(p => p.category || 'عام'))]

  return (
    <div style={{ fontFamily: 'Tahoma, sans-serif', direction: 'rtl', background: '#0f0f0f', minHeight: '100vh', color: '#fff' }}>
      {/* الهيدر الفخم - محسن */}
      <header style={{ background: 'rgba(0,0,0,0.9)', padding: '14px 25px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', position: 'sticky', top: 0, zIndex: 20, borderBottom: '1px solid #c9a227' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ width: 48, height: 48, borderRadius: '50%', background: 'linear-gradient(135deg,#f5d76e,#c9a227)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 26, fontWeight: '900', color: '#000', boxShadow: '0 0 20px #c9a22788', border: '2px solid #f5d76e' }}>م</div>
          <div>
            <h1 style={{ margin: 0, fontSize: 26, lineHeight: 1, fontWeight: '900' }}><span style={{ color: '#f5d76e' }}>محسن</span> <span style={{ fontSize: 11, color: '#aaa', letterSpacing: 3 }}>MOHSEN</span></h1>
            <p style={{ margin: '3px 0 0', fontSize: 11, color: '#c9a227', fontWeight: 'bold' }}>متجر فاخر • جودة تستحقها 👑</p>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <input placeholder="🔍 ابحث عن منتج..." value={search} onChange={e => setSearch(e.target.value)} style={{ padding: '10px 15px', borderRadius: 25, border: '1px solid #333', background: '#1a1a1a', color: '#fff', width: 160, outline: 'none' }} />
          <a href="https://wa.me/967775443254?text=مرحباً محسن، أريد الاستفسار عن متجرك" target="_blank" style={{ background: '#25D366', color: '#fff', textDecoration: 'none', padding: '10px 16px', borderRadius: 25, fontWeight: 'bold', fontSize: 14, boxShadow: '0 4px 15px #25D36644', whiteSpace: 'nowrap' }}>💬 تواصل معنا</a>
          <button onClick={() => setShowCart(true)} style={{ background: 'linear-gradient(135deg,#c9a227,#f5d76e)', color: '#000', border: 'none', padding: '10px 20px', borderRadius: 25, cursor: 'pointer', fontWeight: 'bold', boxShadow: '0 4px 15px #c9a22755' }}>
            🛒 السلة ({count})
          </button>
        </div>
      </header>

      {/* البانر */}
      <div style={{ textAlign: 'center', padding: '40px 20px 10px' }}>
        <div style={{ display: 'inline-block', background: 'linear-gradient(90deg,#c9a227,#f5d76e,#c9a227)', color: '#000', fontSize: 12, fontWeight: 'bold', padding: '6px 18px', borderRadius: 25, marginBottom: 12 }}>✨ شحن سريع • دفع عند الاستلام • ضمان الجودة ✨</div>
        <h2 style={{ fontSize: 32, margin: 0 }}>تسوّق بـ <span style={{ color: '#c9a227' }}>فخامة</span> مع <span style={{ color: '#f5d76e' }}>محسن</span></h2>
        <p style={{ color: '#aaa' }}>أفضل المنتجات الأصلية • توصيل سريع • جودة مضمونة</p>
      </div>

      <div style={{ padding: '10px 25px', display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
        {categories.map(c => <button key={c} onClick={() => setCategory(c)} style={{ padding: '8px 20px', borderRadius: 25, border: '1px solid #c9a227', cursor: 'pointer', background: category === c ? '#c9a227' : 'transparent', color: category === c ? '#000' : '#fff', fontWeight: 'bold' }}>{c}</button>)}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(260px,1fr))', gap: 20, padding: 25 }}>
        {filtered.map(p => (
          <div key={p.id} style={{ background: '#1a1a1a', borderRadius: 20, overflow: 'hidden', border: '1px solid #2a2a2a', transition: '0.3s', boxShadow: '0 10px 30px #0005' }}>
            <div style={{ position: 'relative' }}>
              <img src={p.image || 'https://via.placeholder.com/400'} style={{ width: '100%', height: 220, objectFit: 'cover' }} />
              <span style={{ position: 'absolute', top: 12, right: 12, background: '#c9a227', color: '#000', padding: '4px 12px', borderRadius: 20, fontSize: 12, fontWeight: 'bold' }}>{p.category}</span>
            </div>
            <div style={{ padding: 18 }}>
              <h3 style={{ margin: '0 0 6px', fontSize: 19 }}>{p.name}</h3>
              <p style={{ color: '#999', fontSize: 13, margin: '0 0 12px', minHeight: 20 }}>{p.description}</p>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <b style={{ color: '#c9a227', fontSize: 20 }}>{p.price} ر.ي</b>
                <span style={{ fontSize: 12, color: p.stock > 0 ? '#4caf50' : '#ff5252' }}>{p.stock > 0 ? `● متوفر ${p.stock}` : '● نفذت الكمية'}</span>
              </div>
              <button onClick={() => addToCart(p)} style={{ width: '100%', marginTop: 14, background: '#fff', color: '#000', border: 'none', padding: 13, borderRadius: 12, cursor: 'pointer', fontWeight: 'bold', fontSize: 15 }}>أضف للسلة 🛒</button>
            </div>
          </div>
        ))}
      </div>

      {/* السلة الفخمة */}
      {showCart && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(5px)', display: 'flex', justifyContent: 'flex-end', zIndex: 99 }}>
          <div style={{ background: '#161616', width: '100%', maxWidth: 420, padding: 25, overflowY: 'auto', borderLeft: '2px solid #c9a227', color: '#fff' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 style={{ margin: 0 }}>🛒 سلة التسوق <span style={{ color: '#c9a227' }}>({count})</span></h2>
              <button onClick={() => setShowCart(false)} style={{ border: 'none', background: '#333', color: '#fff', width: 35, height: 35, borderRadius: '50%', cursor: 'pointer', fontSize: 16 }}>✕</button>
            </div>
            <p style={{ color: '#888', fontSize: 13 }}>منتجاتك المختارة بعناية من محسن</p>
            {cart.length === 0 && <div style={{ textAlign: 'center', padding: 40, color: '#777' }}><div style={{ fontSize: 50 }}>🛒</div><p>سلتك فاضية<br/>اكتشف منتجاتنا الفخمة</p></div>}
            {cart.map(i => (
              <div key={i.id} style={{ display: 'flex', gap: 12, marginBottom: 12, background: '#1f1f1f', padding: 12, borderRadius: 16, border: '1px solid #2a2a2a' }}>
                <img src={i.image || 'https://via.placeholder.com/100'} style={{ width: 70, height: 70, objectFit: 'cover', borderRadius: 12 }} />
                <div style={{ flex: 1 }}>
                  <b>{i.name}</b><div style={{ color: '#c9a227', fontSize: 14, marginTop: 2 }}>{i.price} ر.ي</div>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginTop: 8 }}>
                    <button onClick={() => setCart(cart.map(x => x.id === i.id ? { ...x, qty: Math.max(1, x.qty - 1) } : x))} style={{ background: '#333', color: '#fff', border: 'none', width: 28, height: 28, borderRadius: 8, cursor: 'pointer' }}>-</button>
                    <span>{i.qty}</span>
                    <button onClick={() => setCart(cart.map(x => x.id === i.id ? { ...x, qty: x.qty + 1 } : x))} style={{ background: '#c9a227', color: '#000', border: 'none', width: 28, height: 28, borderRadius: 8, cursor: 'pointer', fontWeight: 'bold' }}>+</button>
                    <button onClick={() => setCart(cart.filter(x => x.id !== i.id))} style={{ marginRight: 'auto', color: '#ff5252', border: 'none', background: 'none', cursor: 'pointer' }}>🗑️ حذف</button>
                  </div>
                </div>
              </div>
            ))}
            {cart.length > 0 && (
              <>
                <div style={{ background: 'linear-gradient(135deg,#c9a227,#f5d76e)', color: '#000', padding: 15, borderRadius: 14, display: 'flex', justifyContent: 'space-between', fontWeight: 'bold', marginTop: 15 }}>
                  <span>الإجمالي</span><span>{total} ر.ي</span>
                </div>
                <h3 style={{ marginTop: 20 }}>✨ إتمام الطلب</h3>
                <input placeholder="👤 اسمك الكامل" value={customerName} onChange={e => setCustomerName(e.target.value)} style={{ width: '100%', padding: 13, marginBottom: 10, borderRadius: 12, border: '1px solid #333', background: '#1f1f1f', color: '#fff', boxSizing: 'border-box' }} />
                <input placeholder="📞 رقم الجوال" value={phone} onChange={e => setPhone(e.target.value)} style={{ width: '100%', padding: 13, marginBottom: 12, borderRadius: 12, border: '1px solid #333', background: '#1f1f1f', color: '#fff', boxSizing: 'border-box' }} />
                <button onClick={checkout} style={{ width: '100%', background: '#25D366', color: '#fff', border: 'none', padding: 15, borderRadius: 14, cursor: 'pointer', fontWeight: 'bold', fontSize: 16, boxShadow: '0 5px 20px #25D36644' }}>تأكيد الطلب ✅</button>
                <p style={{ textAlign: 'center', color: '#777', fontSize: 12 }}>🔒 طلبك آمن ومحمي</p>
              </>
            )}
          </div>
        </div>
      )}

      {/* مربع تم إرسال طلبك الفخم */}
      {showSuccess && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(6px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 200, padding: 16 }}>
          <div style={{ background: '#161616', borderRadius: 28, padding: 32, maxWidth: 380, width: '100%', textAlign: 'center', border: '2px solid #c9a227', boxShadow: '0 20px 60px #000, 0 0 40px #c9a22733', position: 'relative', overflow: 'hidden' }}>
            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 6, background: 'linear-gradient(90deg,#c9a227,#f5d76e,#c9a227)' }}></div>
            <div style={{ width: 80, height: 80, margin: '10px auto 16px', borderRadius: '50%', background: 'linear-gradient(135deg,#f5d76e,#c9a227)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 38, color: '#000', fontWeight: '900', boxShadow: '0 10px 30px #c9a22766' }}>✓</div>
            <h2 style={{ margin: '0 0 6px', fontSize: 24 }}>شكراً لك! 👑</h2>
            <p style={{ color: '#f5d76e', fontWeight: 'bold', fontSize: 17, margin: '0 0 8px' }}>تم إرسال طلبك بنجاح</p>
            <p style={{ color: '#aaa', fontSize: 13, margin: '0 0 16px', lineHeight: 1.7 }}>سيتواصل معك فريق <b style={{ color: '#fff' }}>محسن</b> قريباً لتأكيد طلبك</p>
            <div style={{ background: '#1f1f1f', borderRadius: 14, padding: 12, marginBottom: 18, border: '1px solid #2a2a2a' }}>
              <div style={{ color: '#888', fontSize: 12 }}>رقم الطلب</div>
              <div style={{ fontWeight: '900', fontSize: 20, letterSpacing: 2, color: '#f5d76e' }}>#M-{orderId}</div>
            </div>
            <button onClick={() => setShowSuccess(false)} style={{ width: '100%', background: '#fff', color: '#000', border: 'none', padding: 14, borderRadius: 14, fontWeight: 'bold', fontSize: 15, cursor: 'pointer' }}>متابعة التسوق</button>
            <a href={`https://wa.me/967775443254?text=${encodeURIComponent('مرحباً محسن، أريد الاستفسار عن طلبي رقم M-' + orderId)}`} target="_blank" style={{ display: 'block', marginTop: 10, border: '2px solid #25D366', color: '#25D366', padding: 13, borderRadius: 14, fontWeight: 'bold', textDecoration: 'none' }}>تابع طلبك واتساب 💬</a>
          </div>
        </div>
      )}

      {/* فوتر */}
      <footer style={{ textAlign: 'center', padding: '20px 10px 30px', color: '#777', fontSize: 12, borderTop: '1px solid #222', marginTop: 10 }}>
        <div style={{ fontSize: 18, color: '#c9a227', fontWeight: '900', marginBottom: 4 }}>محسن • MOHSEN</div>
        جميع الحقوق محفوظة © 2026 • تواصل معنا واتساب: 775443254
      </footer>
    </div>
  )
}