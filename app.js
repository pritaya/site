(() => {
  "use strict";
  const WHATSAPP_NUMBER = "201119220434"; // رقم مصر بصيغة دولية: 20 + الرقم بدون الصفر الأول
  const STORE_KEY = "printaya_products_v1";
  const CART_KEY = "printaya_cart_v1";
  const money = n => `${Number(n || 0).toLocaleString("ar-EG")} ج.م`;
  const categories = window.PRINTAYA_CATEGORIES || [];
  const defaults = window.PRINTAYA_PRODUCTS || [];
  let products = loadProducts();
  let cart = loadCart();
  let selectedCategory = "الكل";
  let searchTerm = "";
  let gallery = window.PRINTAYA_GALLERY || [];
  const $ = id => document.getElementById(id);
  const safe = value => String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  function loadProducts(){try{const v=localStorage.getItem(STORE_KEY);return v?JSON.parse(v):defaults.map(p=>({...p}));}catch{return defaults.map(p=>({...p}));}}
  function saveProducts(){try{localStorage.setItem(STORE_KEY,JSON.stringify(products));}catch{toast("مساحة التخزين ممتلئة. جرّب صورة أصغر.");}}
  function loadCart(){try{return JSON.parse(localStorage.getItem(CART_KEY)||"[]");}catch{return [];}}
  function saveCart(){localStorage.setItem(CART_KEY,JSON.stringify(cart));}
  function toast(msg){const t=$("toast");t.textContent=msg;t.classList.add("show");clearTimeout(toast.timer);toast.timer=setTimeout(()=>t.classList.remove("show"),2600);}
  function imageMarkup(p,cls=""){return p.image?`<img class="${cls}" src="${safe(p.image)}" alt="${safe(p.name||p.title||"صورة المنتج")}" loading="lazy">`:`<span class="image-placeholder ${cls}">${safe(p.emoji||"🎁")}</span>`;}
  function renderCategories(){
    $("categoryGrid").innerHTML=categories.map(c=>`<button class="category-card ${selectedCategory===c.name?"active":""}" data-category="${safe(c.name)}"><span class="category-icon">${safe(c.icon)}</span><strong>${safe(c.name)}</strong><small>${products.filter(p=>p.category===c.name).length} منتجات</small></button>`).join("");
    $("filterRow").innerHTML=[`<button class="filter-chip ${selectedCategory==="الكل"?"active":""}" data-category="الكل">كل المنتجات</button>`,...categories.map(c=>`<button class="filter-chip ${selectedCategory===c.name?"active":""}" data-category="${safe(c.name)}">${safe(c.name)}</button>`)].join("");
    $("productCategory").innerHTML=categories.map(c=>`<option value="${safe(c.name)}">${safe(c.name)}</option>`).join("");
  }
  function renderProducts(){
    const shown=products.filter(p=>(selectedCategory==="الكل"||p.category===selectedCategory)&&(`${p.name} ${p.description} ${p.category}`).toLowerCase().includes(searchTerm.toLowerCase()));
    $("productGrid").innerHTML=shown.map(p=>`<article class="product-card"><div class="product-image">${imageMarkup(p)}${p.tag?`<span class="product-tag">${safe(p.tag)}</span>`:""}</div><div class="product-info"><span class="product-category">${safe(p.category)}</span><h3>${safe(p.name)}</h3><p>${safe(p.description||"منتج مخصص من برنتاية.")}</p><div class="product-bottom"><span class="price">${money(p.price)} <small></small></span><button class="add-cart" data-add="${safe(p.id)}" aria-label="أضف ${safe(p.name)} للسلة">+</button></div></div></article>`).join("");
    $("emptyProducts").hidden=shown.length>0;
    renderCategories();
  }
  function renderGallery(){
    $("galleryGrid").innerHTML=gallery.map(g=>`<div class="gallery-tile">${g.image?`<img src="${safe(g.image)}" alt="${safe(g.title)}" loading="lazy">`:`<span class="gallery-emoji">${safe(g.emoji||"✨")}</span>`}<span class="gallery-caption">${safe(g.title)}</span></div>`).join("");
  }
  function count(){return cart.reduce((s,i)=>s+i.qty,0);}
  function total(){return cart.reduce((s,i)=>{const p=products.find(p=>p.id===i.id);return s+(p?Number(p.price)*i.qty:0);},0);}
  function renderCart(){
    cart=cart.filter(i=>products.some(p=>p.id===i.id));saveCart();
    $("cartCount").textContent=count();$("drawerCount").textContent=`(${count()})`;$("cartTotal").textContent=money(total());
    if(!cart.length){$("cartItems").innerHTML='<div class="cart-empty"><span>🛍️</span><b>السلة لسه فاضية</b><p>ضيف المنتجات اللي عجبتك وهنجمعهالك هنا.</p></div>';return;}
    $("cartItems").innerHTML=cart.map(i=>{const p=products.find(p=>p.id===i.id);return `<div class="cart-item"><div class="cart-thumb">${imageMarkup(p)}</div><div><h4>${safe(p.name)}</h4><small>${money(p.price)} للقطعة</small><div class="qty-controls"><button data-qty="${safe(i.id)}" data-delta="-1" aria-label="تقليل الكمية">−</button><b>${i.qty}</b><button data-qty="${safe(i.id)}" data-delta="1" aria-label="زيادة الكمية">+</button></div></div><button class="remove-item" data-remove="${safe(i.id)}" aria-label="حذف المنتج">×</button></div>`;}).join("");
  }
  function addToCart(id){const item=cart.find(i=>i.id===id);if(item)item.qty++;else cart.push({id,qty:1});saveCart();renderCart();toast("اتضاف للسلة بنجاح ✨");}
  function openCart(){ $("cartOverlay").hidden=false;requestAnimationFrame(()=>$("cartDrawer").classList.add("open"));$("cartDrawer").setAttribute("aria-hidden","false");document.body.classList.add("no-scroll");}
  function closeCart(){ $("cartDrawer").classList.remove("open");$("cartDrawer").setAttribute("aria-hidden","true");$("cartOverlay").hidden=true;document.body.classList.remove("no-scroll");}
  function checkout(){
    if(!cart.length){toast("السلة فاضية، ضيف منتج الأول.");return;}
    const lines=cart.map((i,n)=>{const p=products.find(p=>p.id===i.id);return `${n+1}/ ${p.name}${i.qty>1?` × ${i.qty}`:""} — ${money(p.price*i.qty)}`;});
    const message=`السلام عليكم، عايز أطلب المنتجات دي من برنتاية - Printaya:\n\n${lines.join("\n")}\n\nالإجمالي التقريبي: ${money(total())}\n\nبرجاء تأكيد الطلب وتفاصيل التنفيذ.`;
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`,"_blank","noopener,noreferrer");
  }
  function openAdmin(){ $("adminBackdrop").hidden=false;document.body.classList.add("no-scroll");renderAdminList(); }
  function closeAdmin(){ $("adminBackdrop").hidden=true;document.body.classList.remove("no-scroll"); }
  function renderAdminList(){
    $("adminProductList").innerHTML=products.map(p=>`<div class="admin-row"><div class="cart-thumb">${imageMarkup(p)}</div><div class="admin-row-info"><b>${safe(p.name)}</b><small>${safe(p.category)} · ${money(p.price)}</small></div><button data-edit="${safe(p.id)}">تعديل</button><button data-delete="${safe(p.id)}">حذف</button></div>`).join("")||"<p>لا توجد منتجات بعد.</p>";
  }
  function resetForm(){ $("productForm").reset();$("editId").value="";$("saveProduct").textContent="حفظ المنتج"; }
  function editProduct(id){
    const p=products.find(p=>p.id===id);if(!p)return;
    $("editId").value=p.id;$("productName").value=p.name;$("productPrice").value=p.price;$("productCategory").value=p.category;$("productDescription").value=p.description||"";$("productImageUrl").value=p.image&&!p.image.startsWith("data:")?p.image:"";$("productImageFile").value="";$("saveProduct").textContent="حفظ التعديلات";$("productName").focus();
  }
  function readFile(file){return new Promise((resolve,reject)=>{if(!file)return resolve("");const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=reject;reader.readAsDataURL(file);});}
  $("categoryGrid").addEventListener("click",e=>{const b=e.target.closest("[data-category]");if(!b)return;selectedCategory=b.dataset.category;renderProducts();$("products").scrollIntoView({behavior:"smooth"});});
  $("filterRow").addEventListener("click",e=>{const b=e.target.closest("[data-category]");if(!b)return;selectedCategory=b.dataset.category;renderProducts();});
  $("productGrid").addEventListener("click",e=>{const b=e.target.closest("[data-add]");if(b)addToCart(b.dataset.add);});
  $("searchInput").addEventListener("input",e=>{searchTerm=e.target.value;renderProducts();});
  $("openCart").addEventListener("click",openCart);$("closeCart").addEventListener("click",closeCart);$("cartOverlay").addEventListener("click",closeCart);$("continueShopping").addEventListener("click",closeCart);$("checkoutBtn").addEventListener("click",checkout);
  $("cartItems").addEventListener("click",e=>{const q=e.target.closest("[data-qty]"),r=e.target.closest("[data-remove]");if(q){const item=cart.find(i=>i.id===q.dataset.qty);if(item){item.qty+=Number(q.dataset.delta);if(item.qty<1)cart=cart.filter(i=>i.id!==item.id);saveCart();renderCart();}}if(r){cart=cart.filter(i=>i.id!==r.dataset.remove);saveCart();renderCart();}});
  $("openAdmin").addEventListener("click",openAdmin);$("closeAdmin").addEventListener("click",closeAdmin);$("adminBackdrop").addEventListener("click",e=>{if(e.target===$("adminBackdrop"))closeAdmin();});$("resetProduct").addEventListener("click",resetForm);
  $("productForm").addEventListener("submit",async e=>{
    e.preventDefault();
    try{
      const id=$("editId").value||`custom-${Date.now()}`,old=products.find(p=>p.id===id);
      const file=$("productImageFile").files[0];let image=$("productImageUrl").value.trim()||old?.image||"";
      if(file){if(file.size>1500000){toast("الصورة كبيرة؛ اختار صورة أقل من 1.5 ميجابايت.");return;}image=await readFile(file);}
      const p={id,name:$("productName").value.trim(),price:Number($("productPrice").value),category:$("productCategory").value,description:$("productDescription").value.trim(),image,emoji:old?.emoji||"🎁",tag:old?.tag||""};
      if(old)products=products.map(x=>x.id===id?p:x);else products.unshift(p);
      saveProducts();renderProducts();renderAdminList();renderCart();resetForm();toast("تم حفظ المنتج على هذا الجهاز.");
    }catch{toast("حصلت مشكلة أثناء حفظ المنتج.");}
  });
  $("adminProductList").addEventListener("click",e=>{
    const ed=e.target.closest("[data-edit]"),del=e.target.closest("[data-delete]");
    if(ed)editProduct(ed.dataset.edit);
    if(del){const p=products.find(p=>p.id===del.dataset.delete);if(p&&confirm(`حذف المنتج «${p.name}»؟`)){products=products.filter(p=>p.id!==del.dataset.delete);saveProducts();renderProducts();renderAdminList();renderCart();toast("تم حذف المنتج.");}}
  });
  $("exportProducts").addEventListener("click",()=>{const blob=new Blob([JSON.stringify(products,null,2)],{type:"application/json"});const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="printaya-products.json";a.click();URL.revokeObjectURL(a.href);});
  $("importProducts").addEventListener("change",async e=>{const f=e.target.files[0];if(!f)return;try{const data=JSON.parse(await f.text());if(!Array.isArray(data)||!data.every(p=>p.id&&p.name&&p.category))throw Error();products=data;saveProducts();renderProducts();renderAdminList();renderCart();toast("تم استيراد المنتجات.");}catch{toast("ملف JSON غير صالح.");}e.target.value="";});
  $("menuToggle").addEventListener("click",()=>$("mainNav").classList.toggle("show"));$("mainNav").addEventListener("click",e=>{if(e.target.closest("a"))$("mainNav").classList.remove("show");});
  const waUrl=`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent("السلام عليكم، عندي استفسار عن منتجات برنتاية - Printaya.")}`;
  const catalogUrl=`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent("السلام عليكم، ممكن كتالوج الأسعار الخاص ببرنتاية - Printaya؟")}`;
  $("whatsappContact").href=waUrl;
  $("catalogContact").href=catalogUrl;
  $("customOrder").href=`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent("السلام عليكم، عايز أستفسر عن تصميم أو طلب خاص من برنتاية - Printaya.")}`;
  $("year").textContent=new Date().getFullYear();
  renderProducts();renderGallery();renderCart();
})();