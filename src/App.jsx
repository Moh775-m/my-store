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
  const [toast, setToast] = useState('')
  const [payment, setPayment] = useState('cod')
  const [receipt, setReceipt] = useState(null)

  useEffect(() => { fetch('https://my-store-api-production-39b28de6.up.railway.app/api/products').then(r => r.json()).then(setProducts) }, [])
  useEffect(() => { localStorage.setItem('cart', JSON.stringify(cart)) }, [cart])

  const addToCart = (p) => {
    const f = cart.find(i => i.id === p.id)
    if (f) setCart(cart.map(i => i.id === p.id ? { ...i, qty: i.qty + 1 } : i))
    else setCart([...cart, { ...p, qty: 1 }])
    setToast(`تمت إضافة ${p.name} ✅`)
    setTimeout(() => setToast(''), 2000)
  }
  const total = cart.reduce((s, i) => s + Number(i.price) * i.qty, 0)
  const count = cart.reduce((s, i) => s + i.qty, 0)

  const checkout = async () => {
    if (!customerName || !phone) return alert('اكتب اسمك ورقم جوالك')
    if (!cart.length) return alert('السلة فاضية')
    if (payment !== 'cod' && !receipt) return alert('ارفع صورة سند الدفع أولاً')
    const res = await fetch('https://my-store-api-production-39b28de6.up.railway.app/api/orders', {
      method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify({ customer_name: customerName, phone, total, payment_method: payment, receipt_name: receipt ? receipt.name : '', items: cart.map(i => ({ id: i.id, name: i.name, price: i.price, qty: i.qty })) })
    })
    if (res.ok) {
      setOrderId(Math.floor(1000 + Math.random() * 9000))
      setCart([]); setCustomerName(''); setPhone(''); setShowCart(false); setReceipt(null)
      setShowSuccess(true)
    }
    else alert('في خطأ، حاول مرة ثانية')
  }

  const filtered = products.filter(p => p.name.toLowerCase().includes(search.toLowerCase()) && (category === 'الكل' || p.category === category))
  const categories = ['الكل', ...new Set(products.map(p => p.category || 'عام'))]

  const waText = `مرحباً محسن، طلب جديد من المتجر\nرقم الطلب: M-${orderId}\nطريقة الدفع: ${payment === 'cod' ? 'الدفع عند الاستلام' : payment === 'amjad' ? 'بنك أمجاد - دفع مقدم' : 'الكريمي - دفع مقدم'}\n${payment !== 'cod' ? 'سأرسل صورة السند الآن 👇' : ''}`

  return (
    <div style={{ fontFamily: 'Tahoma, sans-serif', direction: 'rtl', background: '#0f0f0f', minHeight: '100vh', color: '#fff' }}>
      {/* هيدر مضبوط للجوال - سطرين */}
      <header style={{ background: 'rgba(0,0,0,0.9)', padding: '12px 15px', position: 'sticky', top: 0, zIndex: 20, borderBottom: '1px solid #c9a227' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 44, height: 44, minWidth: 44, borderRadius: '50%', background: 'linear-gradient(135deg,#f5d76e,#c9a227)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24, fontWeight: '900', color: '#000', border: '2px solid #f5d76e' }}>م</div>
            <div>
              <h1 style={{ margin: 0, fontSize: 22, lineHeight: 1, fontWeight: '900' }}><span style={{ color: '#f5d76e' }}>محسن</span> <span style={{ fontSize: 10, color: '#aaa', letterSpacing: 2 }}>MOHSEN</span></h1>
              <p style={{ margin: '3px 0 0', fontSize: 10, color: '#c9a227', fontWeight: 'bold', whiteSpace: 'nowrap' }}>متجر فاخر • جودة تستحقها 👑</p>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <a href="https://wa.me/967775443254?text=مرحباً محسن، أريد الاستفسار عن متجرك" target="_blank" style={{ background: '#25D366', color: '#fff', textDecoration: 'none', padding: '9px 12px', borderRadius: 25, fontWeight: 'bold', fontSize: 13, whiteSpace: 'nowrap' }}>💬 تواصل</a>
            <button onClick={() => setShowCart(true)} style={{ background: 'linear-gradient(135deg,#c9a227,#f5d76e)', color: '#000', border: 'none', padding: '9px 14px', borderRadius: 25, cursor: 'pointer', fontWeight: 'bold', fontSize: 13, whiteSpace: 'nowrap' }}>🛒 ({count})</button>
          </div>
        </div>
        <input placeholder="🔍 ابحث عن منتج..." value={search} onChange={e => setSearch(e.target.value)} style={{ width: '100%', marginTop: 10, padding: '11px 15px', borderRadius: 25, border: '1px solid #333', background: '#1a1a1a', color: '#fff', outline: 'none', boxSizing: 'border-box' }} />
      </header>

      <div style={{ textAlign: 'center', padding: '30px 15px 10px' }}>
        <div style={{ display: 'inline-block', background: 'linear-gradient(90deg,#c9a227,#f5d76e,#c9a227)', color: '#000', fontSize: 11, fontWeight: 'bold', padding: '6px 14px', borderRadius: 25, marginBottom: 12 }}>✨ شحن سريع • دفع عند الاستلام • ضمان الجودة ✨</div>
        <h2 style={{ fontSize: 28, margin: 0 }}>تسوّق بـ <span style={{ color: '#c9a227' }}>فخامة</span> مع <span style={{ color: '#f5d76e' }}>محسن</span></h2>
        <p style={{ color: '#aaa', fontSize: 13 }}>أفضل المنتجات الأصلية • توصيل سريع • جودة مضمونة</p>
      </div>

      <div style={{ padding: '10px 15px', display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
        {categories.map(c => <button key={c} onClick={() => setCategory(c)} style={{ padding: '8px 18px', borderRadius: 25, border: '1px solid #c9a227', cursor: 'pointer', background: category === c ? '#c9a227' : 'transparent', color: category === c ? '#000' : '#fff', fontWeight: 'bold' }}>{c}</button>)}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(160px,1fr))', gap: 14, padding: 15 }}>
        {filtered.map(p => (
          <div key={p.id} style={{ background: '#1a1a1a', borderRadius: 20, overflow: 'hidden', border: '1px solid #2a2a2a', boxShadow: '0 10px 30px #0005' }}>
            <div style={{ position: 'relative' }}>
              <img src={p.image || 'https://via.placeholder.com/400'} style={{ width: '100%', height: 180, objectFit: 'cover' }} />
              <span style={{ position: 'absolute', top: 10, right: 10, background: '#c9a227', color: '#000', padding: '3px 10px', borderRadius: 20, fontSize: 11, fontWeight: 'bold' }}>{p.category}</span>
            </div>
            <div style={{ padding: 14 }}>
              <h3 style={{ margin: '0 0 4px', fontSize: 16 }}>{p.name}</h3>
              <p style={{ color: '#999', fontSize: 12, margin: '0 0 10px' }}>{p.description}</p>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <b style={{ color: '#c9a227', fontSize: 17 }}>{p.price} ر.ي</b>
                <span style={{ fontSize: 11, color: p.stock > 0 ? '#4caf50' : '#ff5252' }}>{p.stock > 0 ? `● متوفر ${p.stock}` : '● نفذت'}</span>
              </div>
              <button onClick={() => addToCart(p)} style={{ width: '100%', marginTop: 12, background: '#fff', color: '#000', border: 'none', padding: 12, borderRadius: 12, cursor: 'pointer', fontWeight: 'bold', fontSize: 14 }}>أضف للسلة 🛒</button>
            </div>
          </div>
        ))}
      </div>

      {toast && <div style={{ position: 'fixed', bottom: 20, left: '50%', transform: 'translateX(-50%)', background: '#25D366', color: '#fff', padding: '12px 20px', borderRadius: 25, fontWeight: 'bold', zIndex: 300, boxShadow: '0 10px 30px #000', whiteSpace: 'nowrap' }}>{toast}</div>}

      {showCart && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(5px)', display: 'flex', justifyContent: 'flex-end', zIndex: 99 }}>
          <div style={{ background: '#161616', width: '100%', maxWidth: 420, padding: 20, overflowY: 'auto', borderLeft: '2px solid #c9a227', color: '#fff' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 style={{ margin: 0, fontSize: 19 }}>🛒 سلة التسوق <span style={{ color: '#c9a227' }}>({count})</span></h2>
              <button onClick={() => setShowCart(false)} style={{ border: 'none', background: '#333', color: '#fff', width: 35, height: 35, borderRadius: '50%', cursor: 'pointer', fontSize: 16 }}>✕</button>
            </div>
            {cart.length === 0 && <div style={{ textAlign: 'center', padding: 40, color: '#777' }}><div style={{ fontSize: 50 }}>🛒</div><p>سلتك فاضية<br/>اكتشف منتجاتنا الفخمة</p></div>}
            {cart.map(i => (
              <div key={i.id} style={{ display: 'flex', gap: 12, marginBottom: 12, background: '#1f1f1f', padding: 12, borderRadius: 16, border: '1px solid #2a2a2a' }}>
                <img src={i.image || 'https://via.placeholder.com/100'} style={{ width: 65, height: 65, objectFit: 'cover', borderRadius: 12 }} />
                <div style={{ flex: 1 }}>
                  <b style={{ fontSize: 14 }}>{i.name}</b><div style={{ color: '#c9a227', fontSize: 13, marginTop: 2 }}>{i.price} ر.ي</div>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginTop: 8 }}>
                    <button onClick={() => setCart(cart.map(x => x.id === i.id ? { ...x, qty: Math.max(1, x.qty - 1) } : x))} style={{ background: '#333', color: '#fff', border: 'none', width: 28, height: 28, borderRadius: 8, cursor: 'pointer' }}>-</button>
                    <span>{i.qty}</span>
                    <button onClick={() => setCart(cart.map(x => x.id === i.id ? { ...x, qty: x.qty + 1 } : x))} style={{ background: '#c9a227', color: '#000', border: 'none', width: 28, height: 28, borderRadius: 8, cursor: 'pointer', fontWeight: 'bold' }}>+</button>
                    <button onClick={() => setCart(cart.filter(x => x.id !== i.id))} style={{ marginRight: 'auto', color: '#ff5252', border: 'none', background: 'none', cursor: 'pointer' }}>🗑️</button>
                  </div>
                </div>
              </div>
            ))}
            {cart.length > 0 && (
              <>
                <div style={{ background: 'linear-gradient(135deg,#c9a227,#f5d76e)', color: '#000', padding: 14, borderRadius: 14, display: 'flex', justifyContent: 'space-between', fontWeight: 'bold', marginTop: 12 }}>
                  <span>الإجمالي</span><span>{total} ر.ي</span>
                </div>
                <h3 style={{ marginTop: 18 }}>✨ إتمام الطلب</h3>
                <input placeholder="👤 اسمك الكامل" value={customerName} onChange={e => setCustomerName(e.target.value)} style={{ width: '100%', padding: 12, marginBottom: 10, borderRadius: 12, border: '1px solid #333', background: '#1f1f1f', color: '#fff', boxSizing: 'border-box' }} />
                <input placeholder="📞 رقم الجوال" value={phone} onChange={e => setPhone(e.target.value)} style={{ width: '100%', padding: 12, marginBottom: 14, borderRadius: 12, border: '1px solid #333', background: '#1f1f1f', color: '#fff', boxSizing: 'border-box' }} />

                <h3 style={{ margin: '0 0 10px', fontSize: 15 }}>💳 طريقة الدفع</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 12 }}>
                  <label style={{ display: 'flex', gap: 10, alignItems: 'center', background: payment === 'cod' ? '#c9a22722' : '#1f1f1f', border: payment === 'cod' ? '2px solid #c9a227' : '1px solid #333', padding: 12, borderRadius: 12, cursor: 'pointer' }}>
                    <input type="radio" name="pay" checked={payment === 'cod'} onChange={() => setPayment('cod')} /> 💵 الدفع عند الاستلام
                  </label>
                  <label style={{ display: 'flex', gap: 10, alignItems: 'center', background: payment === 'amjad' ? '#c9a22722' : '#1f1f1f', border: payment === 'amjad' ? '2px solid #c9a227' : '1px solid #333', padding: 12, borderRadius: 12, cursor: 'pointer' }}>
                    <input type="radio" name="pay" checked={payment === 'amjad'} onChange={() => setPayment('amjad')} /> 🏦 بنك أمجاد - دفع مقدم
                  </label>
                  <label style={{ display: 'flex', gap: 10, alignItems: 'center', background: payment === 'kuraimi' ? '#c9a22722' : '#1f1f1f', border: payment === 'kuraimi' ? '2px solid #c9a227' : '1px solid #333', padding: 12, borderRadius: 12, cursor: 'pointer' }}>
                    <input type="radio" name="pay" checked={payment === 'kuraimi'} onChange={() => setPayment('kuraimi')} /> 🏦 الكريمي - دفع مقدم
                  </label>
                </div>

                {payment === 'amjad' && (
                  <div style={{ background: '#1f1f1f', border: '1px dashed #c9a227', borderRadius: 12, padding: 12, marginBottom: 12, fontSize: 13, lineHeight: 1.8 }}>
                    <b style={{ color: '#f5d76e' }}>🏦 بنك أمجاد</b><br/>
                    الاسم: <b>محسن</b><br/>
                    رقم الحساب: <b style={{ color: '#fff', fontSize: 16, letterSpacing: 1 }}>1505952</b><br/>
                    <span style={{ color: '#aaa' }}>اودع المبلغ {total} ر.ي ثم ارفع صورة السند بالأسفل</span>
                  </div>
                )}
                {payment === 'kuraimi' && (
                  <div style={{ background: '#1f1f1f', border: '1px dashed #c9a227', borderRadius: 12, padding: 12, marginBottom: 12, fontSize: 13, lineHeight: 1.8 }}>
                    <b style={{ color: '#f5d76e' }}>🏦 الكريمي - Al Kuraimi</b><br/>
                    الاسم: <b>محسن</b><br/>
                    رقم الحساب: <b style={{ color: '#fff', fontSize: 16, letterSpacing: 1 }}>3217580853</b><br/>
                    <span style={{ color: '#aaa' }}>اودع المبلغ {total} ر.ي ثم ارفع صورة السند بالأسفل</span>
                  </div>
                )}
                {payment !== 'cod' && (
                  <div style={{ marginBottom: 12 }}>
                    <label style={{ display: 'block', fontSize: 13, marginBottom: 6, color: '#f5d76e', fontWeight: 'bold' }}>📎 ارفع صورة السند أو PDF:</label>
                    <input type="file" accept="image/*,.pdf" onChange={e => setReceipt(e.target.files[0])} style={{ width: '100%', padding: 10, borderRadius: 12, border: '1px solid #333', background: '#1f1f1f', color: '#fff', boxSizing: 'border-box' }} />
                    {receipt && <p style={{ color: '#4caf50', fontSize: 12, margin: '6px 0 0' }}>✅ تم اختيار: {receipt.name}</p>}
                    <p style={{ color: '#888', fontSize: 11, margin: '6px 0 0' }}>بعد تأكيد الطلب، بيفتح لك واتساب، ارفق صورة السند هناك عشان نأكد طلبك بسرعة.</p>
                  </div>
                )}

                <button onClick={checkout} style={{ width: '100%', background: '#25D366', color: '#fff', border: 'none', padding: 15, borderRadius: 14, cursor: 'pointer', fontWeight: 'bold', fontSize: 16 }}>تأكيد الطلب ✅</button>
                <p style={{ textAlign: 'center', color: '#777', fontSize: 12 }}>🔒 طلبك آمن ومحمي</p>
              </>
            )}
          </div>
        </div>
      )}

      {showSuccess && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(6px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 200, padding: 16 }}>
          <div style={{ background: '#161616', borderRadius: 28, padding: 28, maxWidth: 380, width: '100%', textAlign: 'center', border: '2px solid #c9a227', position: 'relative', overflow: 'hidden' }}>
            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 6, background: 'linear-gradient(90deg,#c9a227,#f5d76e,#c9a227)' }}></div>
            <div style={{ width: 80, height: 80, margin: '10px auto 16px', borderRadius: '50%', background: 'linear-gradient(135deg,#f5d76e,#c9a227)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 38, color: '#000', fontWeight: '900' }}>✓</div>
            <h2 style={{ margin: '0 0 6px', fontSize: 24 }}>شكراً لك! 👑</h2>
            <p style={{ color: '#f5d76e', fontWeight: 'bold', fontSize: 17, margin: '0 0 8px' }}>تم إرسال طلبك بنجاح</p>
            <p style={{ color: '#aaa', fontSize: 13, margin: '0 0 16px' }}>سيتواصل معك فريق <b style={{ color: '#fff' }}>محسن</b> قريباً لتأكيد طلبك</p>
            <div style={{ background: '#1f1f1f', borderRadius: 14, padding: 12, marginBottom: 16 }}>
              <div style={{ color: '#888', fontSize: 12 }}>رقم الطلب</div>
              <div style={{ fontWeight: '900', fontSize: 20, letterSpacing: 2, color: '#f5d76e' }}>#M-{orderId}</div>
              <div style={{ color: '#aaa', fontSize: 12, marginTop: 4 }}>طريقة الدفع: {payment === 'cod' ? 'الدفع عند الاستلام' : payment === 'amjad' ? 'بنك أمجاد' : 'الكريمي'}</div>
            </div>
            <button onClick={() => setShowSuccess(false)} style={{ width: '100%', background: '#fff', color: '#000', border: 'none', padding: 14, borderRadius: 14, fontWeight: 'bold', cursor: 'pointer' }}>متابعة التسوق</button>
            <a href={`https://wa.me/967775443254?text=${encodeURIComponent(waText)}`} target="_blank" style={{ display: 'block', marginTop: 10, border: '2px solid #25D366', color: '#25D366', padding: 13, borderRadius: 14, fontWeight: 'bold', textDecoration: 'none' }}>أرسل طلبي واتساب + ارفق السند 💬</a>
            {payment !== 'cod' && <p style={{ color: '#f5d76e', fontSize: 11, marginTop: 8 }}>⚠️ مهم: بعد ما تفتح الواتساب، اضغط على 📎 وارفق صورة السند</p>}
          </div>
        </div>
      )}
      <footer style={{ textAlign: 'center', padding: '20px 10px 30px', color: '#777', fontSize: 12, borderTop: '1px solid #222' }}>
        <div style={{ fontSize: 18, color: '#c9a227', fontWeight: '900', marginBottom: 4 }}>محسن • MOHSEN</div>
        جميع الحقوق محفوظة © 2026 • واتساب: 775443254
      </footer>
    </div>
  )
}