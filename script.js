 // small helper to keep copyright year current
  document.getElementById('year').textContent = new Date().getFullYear();

  /* ============================
     Step 1: PRODUCTS DATA (5 items)
     ============================ */
  const PRODUCTS = [
    {
      id: 'p1',
      title: "Executive Training Tee",
      type: "tees",
      price: 45,
      img: "images/t9.jpg",
      alt: "Executive Training Tee",
      desc: "Feather-light technical knit with a tonal crest and elevated breathability."
    },
    {
      id: 'p2',
      title: "Wall Hoodie",
      type: "hoodies",
      price: 85,
      img: "images/hody.jpg",
      alt: "Wall Hoodie",
      desc: "Structured fleece, concealed zip pockets and a tapered, athletic fit."
    },
    {
      id: 'p3',
      title: "Matchday Track Pants",
      type: "pants",
      price: 59,
      img: "images/pants.jpg",
      alt: "Matchday Track Pants",
      desc: "Tapered silhouette, reinforced knees and articulated movement."
    },
    {
      id: 'p4',
      title: "Performance Polo",
      type: "tees",
      price: 49,
      img: "images/t5.jpg",
      alt: "Performance Polo",
      desc: "Breathable polo with UV protection and moisture-wicking finish."
    },
    {
      id: 'p5',
      title: "Lightweight Windbreaker",
      type: "hoodies",
      price: 99,
      img: "images/kgp.jpeg",
      alt: "Lightweight Windbreaker",
      desc: "Packable, water-resistant shell for unpredictable weather."
    }
  ];

  /* ============================
     Cart logic with localStorage
     ============================ */
  const STORAGE_KEY = 'sc_cart_v1';
  let cart = loadCart();

  function loadCart(){
    try{
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch(e){
      console.error('Failed to load cart', e);
      return {};
    }
  }
  function saveCart(){
    try{
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
      updateCartCountUI();
    } catch(e){
      console.error('Failed to save cart', e);
    }
  }
  function addToCart(productId, qty=1){
    if(!cart[productId]) cart[productId] = 0;
    cart[productId] += qty;
    saveCart();
    renderCartModal();
    flashCartCount();
  }
  function setQty(productId, qty){
    if(qty <= 0) delete cart[productId];
    else cart[productId] = qty;
    saveCart();
    renderCartModal();
  }
  function removeFromCart(productId){
    delete cart[productId];
    saveCart();
    renderCartModal();
  }
  function cartSummary(){
    let items=0, total=0;
    for(const id in cart){
      const prod = PRODUCTS.find(p=>p.id===id);
      if(prod){
        items += cart[id];
        total += prod.price * cart[id];
      }
    }
    return {items,total};
  }

  /* ============================
     Render products dynamically
     ============================ */
  const productGrid = document.getElementById('productGrid');

  function createCardHTML(p){
    const div = document.createElement('article');
    div.className = 'card';
    div.dataset.type = p.type;
    div.innerHTML = `
      <span class="tag">${p.type === 'tees' ? "تيشيرت" : p.type === 'hoodies' ? "هودي" : "بناطيل"}</span>
      <img src="${p.img}" alt="${p.alt}" loading="lazy">
      <div class="prod-title">${p.title}</div>
      <div class="prod-desc">${p.desc}</div>
      <div class="prod-row"><div style="font-weight:800">$${p.price}</div><button class="btn-ghost addBtn" data-id="${p.id}" aria-label="أضف ${p.title} للسلة">أضف</button></div>
    `;
    return div;
  }

  function renderProducts(filter='all'){
    productGrid.innerHTML = '';
    const list = PRODUCTS.filter(p=> filter==='all' ? true : p.type===filter);
    if(list.length === 0){
      productGrid.innerHTML = '<div style="color:#6b7280">لا توجد منتجات في هذا القسم.</div>';
      return;
    }
    list.forEach(p => productGrid.appendChild(createCardHTML(p)));
    // attach listeners
    document.querySelectorAll('.addBtn').forEach(btn => {
      btn.addEventListener('click', e=>{
        const id = btn.dataset.id;
        btn.disabled = true;
        btn.textContent = 'أضيف';
        setTimeout(()=>{ btn.disabled=false; btn.textContent='أضف' }, 700);
        addToCart(id,1);
      });
    });
    // lightbox on images
    document.querySelectorAll('.card img').forEach(img => {
      img.addEventListener('click', ()=> openLight(img.src));
    });
  }

  /* ============================
     Filter handling
     ============================ */
  const filter = document.getElementById('filter');
  filter.addEventListener('change', ()=> renderProducts(filter.value));

  /* ============================
     Lightbox behavior
     ============================ */
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const closeLight = document.getElementById('closeLight');
  function openLight(src){
    lightboxImg.src = src;
    lightbox.classList.add('open');
    lightbox.setAttribute('aria-hidden','false');
  }
  function closeLightbox(){ lightbox.classList.remove('open'); lightbox.setAttribute('aria-hidden','true'); }
  document.getElementById('heroMock').addEventListener('click', ()=> openLight(document.querySelector('#heroMock img').src));
  closeLight.addEventListener('click', closeLightbox);
  lightbox.addEventListener('click', (e)=>{ if(e.target===lightbox) closeLightbox(); });
  document.addEventListener('keydown', e=>{ if(e.key==='Escape'){ closeLightbox(); closeCartModal(); } });

  /* ============================
     Cart modal render
     ============================ */
  const cartModal = document.getElementById('cartModal');
  const cartCountEl = document.getElementById('cartCount');

  function renderCartModal(){
    const body = document.getElementById('cartBody');
    body.innerHTML = '';
    const ids = Object.keys(cart);
    if(ids.length === 0){
      body.textContent = 'السلة فارغة.';
      updateCartCountUI();
      return;
    }
    const ul = document.createElement('div');
    ul.style.display='grid'; ul.style.gap='12px';
    ids.forEach(id=>{
      const product = PRODUCTS.find(p=>p.id===id);
      if(!product) return;
      const qty = cart[id];
      const row = document.createElement('div');
      row.style.display='flex'; row.style.gap='10px'; row.style.alignItems='center'; row.style.justifyContent='space-between';
      row.innerHTML = `
        <div style="display:flex;gap:10px;align-items:center">
          <img src="${product.img}" alt="${product.alt}" width="64" height="64" style="object-fit:cover;border-radius:6px" loading="lazy">
          <div>
            <div style="font-weight:700">${product.title}</div>
            <div style="color:#6b7280;font-size:13px">$${product.price} each</div>
          </div>
        </div>
        <div style="display:flex;gap:8px;align-items:center">
          <button class="btn-ghost qtyBtn" data-id="${id}" data-action="dec" aria-label="إنقاص الكمية">−</button>
          <div aria-live="polite" style="min-width:28px;text-align:center;font-weight:700">${qty}</div>
          <button class="btn-ghost qtyBtn" data-id="${id}" data-action="inc" aria-label="زيادة الكمية">+</button>
          <button class="btn-ghost removeBtn" data-id="${id}" aria-label="إزالة المنتج">حذف</button>
        </div>
      `;
      ul.appendChild(row);
    });
    const summary = cartSummary();
    const summaryRow = document.createElement('div');
    summaryRow.style.marginTop='10px';
    summaryRow.innerHTML = `<div style="text-align:right;color:#111;font-weight:800">المجموع: $${summary.total.toFixed(2)} — ${summary.items} عنصر</div>`;
    body.appendChild(ul);
    body.appendChild(summaryRow);

    // attach qty/remove handlers
    document.querySelectorAll('.qtyBtn').forEach(btn=>{
      btn.addEventListener('click', ()=>{
        const id = btn.dataset.id;
        const action = btn.dataset.action;
        const current = cart[id] || 0;
        if(action==='inc') setQty(id, current+1);
        else setQty(id, current-1);
      });
    });
    document.querySelectorAll('.removeBtn').forEach(btn=>{
      btn.addEventListener('click', ()=>{
        const id = btn.dataset.id;
        removeFromCart(id);
      });
    });
    updateCartCountUI();
  }

  function openCartModal(qty=0){
    renderCartModal();
    cartModal.classList.add('open');
    cartModal.setAttribute('aria-hidden','false');
  }
  function closeCartModal(){ cartModal.classList.remove('open'); cartModal.setAttribute('aria-hidden','true'); }
  document.getElementById('openCart').addEventListener('click', ()=> openCartModal());
  document.getElementById('closeCart')?.addEventListener('click', closeCartModal);
  document.getElementById('closeCartBtn')?.addEventListener('click', closeCartModal);

  document.getElementById('checkoutBtn').addEventListener('click', ()=>{
    const summary = cartSummary();
    if(summary.items === 0){
      alert('السلة فارغة.');
      return;
    }
    // placeholder for checkout flow (integrate gateway later)
    alert(`الدفع: إجمالي ${summary.items} عنصر — $${summary.total.toFixed(2)}. (هذا مثال تجريبي)`);
    // after demo checkout, clear cart:
    cart = {};
    saveCart();
    closeCartModal();
  });

  /* ============================
     Helpers: UI count + flash
     ============================ */
  function updateCartCountUI(){
    const sum = Object.values(cart).reduce((s,v)=>s+v,0);
    if(sum>0){
      cartCountEl.style.display = 'inline-block';
      cartCountEl.textContent = sum;
    } else {
      cartCountEl.style.display = 'none';
      cartCountEl.textContent = '0';
    }
  }
  function flashCartCount(){
    cartCountEl.animate([{transform:'scale(1)'},{transform:'scale(1.25)'},{transform:'scale(1)'}],{duration:350});
  }

  /* ============================
     Init render
     ============================ */
  renderProducts();
  updateCartCountUI();

  // Shop Now scroll
  document.getElementById('shopNow').addEventListener('click', ()=> document.getElementById('shop').scrollIntoView({behavior:'smooth'}));
  // image error fallback
  document.querySelectorAll('img').forEach(img=> img.addEventListener('error', ()=> img.src='images/hero.jpg'));