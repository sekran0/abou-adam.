import { useEffect, useMemo, useState } from 'react';
import {
  ArrowDown, ArrowRight, ArrowUpRight, Check, ChevronLeft, ChevronRight,
  ImagePlus, LayoutDashboard, LogOut, Menu, PackagePlus, Pencil, Plus,
  Search, Settings2, ShieldAlert, Trash2, X, ZoomIn
} from 'lucide-react';
import artisanHero from './assets/artisan-hero.jpeg';

const emptyCatalog = { categories: [], products: [] };
const api = async (url, options = {}) => {
  const response = await fetch(url, { credentials: 'same-origin', headers: { 'Content-Type': 'application/json', ...(options.headers || {}) }, ...options });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || 'Une erreur est survenue.');
  return data;
};
const makeId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
const safeExternal = (value) => /^https?:\/\//i.test(String(value || '').trim());

function ImageLightbox({ images, index, onClose, onChange }) {
  useEffect(() => {
    const handle = (event) => {
      if (event.key === 'Escape') onClose();
      if (event.key === 'ArrowRight') onChange((index + 1) % images.length);
      if (event.key === 'ArrowLeft') onChange((index - 1 + images.length) % images.length);
    };
    window.addEventListener('keydown', handle);
    document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', handle); document.body.style.overflow = ''; };
  }, [images.length, index, onClose, onChange]);
  return <div className="lightbox" onClick={onClose} role="presentation">
    <button className="lightbox-close" onClick={onClose} aria-label="Fermer"><X/></button>
    {images.length > 1 && <button className="lightbox-prev" onClick={(e) => { e.stopPropagation(); onChange((index - 1 + images.length) % images.length); }} aria-label="Précédent"><ChevronLeft/></button>}
    <img src={images[index]} alt="Agrandissement" onClick={(e) => e.stopPropagation()} />
    {images.length > 1 && <button className="lightbox-next" onClick={(e) => { e.stopPropagation(); onChange((index + 1) % images.length); }} aria-label="Suivant"><ChevronRight/></button>}
    <div className="lightbox-count">{index + 1} / {images.length}</div>
  </div>;
}

function PublicSite() {
  const [catalog, setCatalog] = useState(emptyCatalog);
  const [activeCategory, setActiveCategory] = useState('all');
  const [lightbox, setLightbox] = useState(null);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [loading, setLoading] = useState(true);
  useEffect(() => { api('/api/catalog').then(setCatalog).catch(console.error).finally(() => setLoading(false)); }, []);
  const active = catalog.categories.find((c) => c.id === activeCategory);
  const visibleProducts = useMemo(() => activeCategory === 'all' ? catalog.products : catalog.products.filter((p) => p.categoryId === activeCategory), [catalog, activeCategory]);
  const openProduct = (product) => setLightbox({ images: [product.image, ...(product.gallery || []).filter(safeExternal)], index: 0 });
  const showCategory = (id) => {
    setActiveCategory(id);
    document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return <div className="public-site">
    <header className="site-nav">
      <a className="brand-lockup" href="#home" aria-label="ABOU ADAM accueil"><span className="brand-symbol">A</span><span><b>ABOU ADAM</b><small>MENUISERIE SUR MESURE</small></span></a>
      <button className="mobile-menu-btn" onClick={() => setMobileMenu(!mobileMenu)} aria-label="Menu">{mobileMenu ? <X/> : <Menu/>}</button>
      <nav className={mobileMenu ? 'main-nav mobile-open' : 'main-nav'}>
        <a href="#home" onClick={() => setMobileMenu(false)}>Accueil</a>
        <a href="#categories" onClick={() => setMobileMenu(false)}>Catégories</a>
        <a href="#about" onClick={() => setMobileMenu(false)}>Notre atelier</a>
        <a href="#contact" onClick={() => setMobileMenu(false)}>Contact</a>
      </nav>
      <a className="nav-cta" href="#categories">Découvrir <ArrowUpRight size={15}/></a>
    </header>

    <main id="home">
      <section className="hero-section">
        <div className="hero-backdrop" />
        <div className="hero-photo-wrap"><img src={artisanHero} alt="Artisan menuisier de la maison Abou Adam" className="hero-photo" /></div>
        <div className="hero-content">
          <p className="eyebrow"><span/> L'ART DU BOIS · DEPUIS L'ATELIER</p>
          <h1>Le détail fait<br/><em>la différence.</em></h1>
          <p className="hero-description">Des créations sur mesure pour donner du caractère à chaque espace. Découvrez nos univers et imaginez votre prochain projet.</p>
          <a href="#categories" className="gold-button">Explorer les catégories <ArrowRight size={17}/></a>
        </div>
        <div className="hero-bottom-note"><span>01</span><i/> CRÉATIONS SUR MESURE</div>
        <div className="hero-scroll">DÉFILER <ArrowDown size={14}/></div>
      </section>

      <section className="category-section" id="categories">
        <div className="section-topline"><div><p className="eyebrow dark"><span/> NOS UNIVERS</p><h2>Choisissez votre <em>inspiration.</em></h2></div><p className="section-note">Quatre univers, une seule exigence :<br/>le travail bien fait.</p></div>
        <div className="category-grid">
          {catalog.categories.map((category, index) => <article className={`category-card ${activeCategory === category.id ? 'selected' : ''}`} key={category.id}>
            <img src={category.cover} alt={category.name} loading="lazy" onError={(e) => { e.currentTarget.style.opacity = '.2'; }} />
            <span className="category-shade"/>
            <button className="category-select" onClick={() => showCategory(category.id)} aria-label={`Afficher ${category.name}`}>
              <span className="category-number">0{index + 1}</span>
              <span className="category-copy"><b>{category.name}</b><small>{category.subtitle || 'Création sur mesure'}</small></span>
              <span className="category-arrow"><ArrowUpRight size={19}/></span>
            </button>
            <button className="category-zoom" onClick={() => setLightbox({ images: [category.cover], index: 0 })} aria-label={`Agrandir la photo ${category.name}`}><ZoomIn size={15}/></button>
          </article>)}
        </div>
      </section>

      <section className="catalog-section" id="catalog">
        <div className="catalog-heading"><div><p className="eyebrow dark"><span/> GALERIE</p><h2>{active ? active.name : 'Nos réalisations'} <em>en images.</em></h2></div><div className="catalog-tools"><button className={activeCategory === 'all' ? 'filter-pill active' : 'filter-pill'} onClick={() => setActiveCategory('all')}>Tout voir</button>{active && <button className="filter-pill" onClick={() => setActiveCategory('all')}>Toutes les catégories <X size={13}/></button>}</div></div>
        {loading ? <div className="empty-state">Chargement du catalogue…</div> : visibleProducts.length ? <div className="product-grid">{visibleProducts.map((product) => <article className="product-card" key={product.id}>
          <button className="product-image-button" onClick={() => openProduct(product)} aria-label={`Agrandir ${product.name}`}><img src={product.image} alt={product.name} loading="lazy"/><span className="image-zoom"><ZoomIn size={17}/> Agrandir</span></button>
          <div className="product-card-copy"><div><small>{catalog.categories.find(c => c.id === product.categoryId)?.name || 'Collection'}</small><h3>{product.name}</h3>{product.description && <p>{product.description}</p>}</div><button className="product-open" onClick={() => openProduct(product)} aria-label="Voir les photos"><ArrowUpRight size={20}/></button></div>
        </article>)}</div> : <div className="empty-state"><span className="empty-icon"><ImagePlus/></span><h3>{active ? `Bientôt, les créations ${active.name.toLowerCase()}.` : 'Notre galerie se prépare.'}</h3><p>Les photos seront ajoutées prochainement. Revenez découvrir nos nouvelles réalisations.</p></div>}
      </section>

      <section className="about-strip" id="about"><div className="about-mark">AA</div><div><p className="eyebrow"><span/> NOTRE SAVOIR-FAIRE</p><h2>La passion du bois,<br/><em>le goût du travail bien fait.</em></h2><p>Chaque projet mérite une attention particulière. Nous imaginons des solutions pratiques, belles et adaptées à votre espace.</p></div><a className="outline-button" href="#contact">Parlons de votre projet <ArrowUpRight size={16}/></a></section>
    </main>

    <footer className="site-footer" id="contact"><div className="footer-main"><a className="brand-lockup" href="#home"><span className="brand-symbol">A</span><span><b>ABOU ADAM</b><small>MENUISERIE SUR MESURE</small></span></a><div className="footer-message"><small>UN PROJET EN TÊTE ?</small><a href="mailto:contact@abouadam.ma">Parlons-en <ArrowUpRight size={16}/></a></div><div className="footer-location">CASABLANCA · MAROC</div></div><div className="footer-bottom"><span>© {new Date().getFullYear()} ABOU ADAM. Tous droits réservés.</span><span>Created by <b>Adam</b></span><a href="/admin" className="admin-footer-link">Accès privé</a></div></footer>
    {lightbox && <ImageLightbox images={lightbox.images} index={lightbox.index} onClose={() => setLightbox(null)} onChange={(index) => setLightbox((prev) => ({ ...prev, index }))}/>}
  </div>;
}

function AdminLogin({ onLogin }) {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  async function submit(event) {
    event.preventDefault(); setBusy(true); setError('');
    try { await api('/api/auth/login', { method: 'POST', body: JSON.stringify({ password }) }); onLogin(); }
    catch (err) { setError(err.message); }
    finally { setBusy(false); }
  }
  return <div className="admin-shell admin-login-shell"><div className="horror-word">SEKRAN</div><div className="horror-grain"/><a href="/" className="admin-back">← RETOUR AU SITE</a><div className="login-card"><div className="login-emblem"><ShieldAlert size={27}/></div><p className="admin-kicker">ABOU ADAM · ZONE PRIVÉE</p><h1>ADMIN<span>ISTRATION</span></h1><p className="login-sub">Accès réservé à l'administrateur.</p><form onSubmit={submit}><label>Mot de passe</label><input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Entrez votre mot de passe" autoComplete="current-password" autoFocus/><button className="horror-submit" disabled={busy}>{busy ? 'VÉRIFICATION…' : 'ENTRER DANS LE PANEL'} <ArrowRight size={16}/></button>{error && <p className="login-error">{error}</p>}</form><div className="login-foot">ACCÈS SURVEILLÉ · SESSION PRIVÉE</div></div></div>;
}

function AdminPanel({ catalog, setCatalog, onLogout }) {
  const [tab, setTab] = useState('overview');
  const [editingCategory, setEditingCategory] = useState(null);
  const [editingProduct, setEditingProduct] = useState(null);
  const [categoryForm, setCategoryForm] = useState({});
  const [productForm, setProductForm] = useState({ name: '', categoryId: catalog.categories[0]?.id || '', image: '', galleryText: '', description: '' });
  const [search, setSearch] = useState('');
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [preview, setPreview] = useState(null);
  const [showProductForm, setShowProductForm] = useState(false);

  async function persist(next) {
    setSaving(true); setNotice(''); setError('');
    try { const response = await api('/api/catalog', { method: 'PUT', body: JSON.stringify(next) }); setCatalog(response.catalog); setNotice('Modifications enregistrées avec succès.'); }
    catch (err) { setError(err.message); }
    finally { setSaving(false); }
  }
  function editCategory(category) { setEditingCategory(category.id); setCategoryForm({ ...category }); setTab('categories'); }
  async function saveCategory(event) {
    event.preventDefault();
    const next = { ...catalog, categories: catalog.categories.map((c) => c.id === editingCategory ? categoryForm : c) };
    await persist(next); setEditingCategory(null);
  }
  function startNewProduct() { setEditingProduct(null); setProductForm({ name: '', categoryId: catalog.categories[0]?.id || '', image: '', galleryText: '', description: '' }); setShowProductForm(true); setTab('products'); }
  function editProduct(product) { setEditingProduct(product.id); setProductForm({ ...product, galleryText: (product.gallery || []).join('\n') }); setShowProductForm(true); setTab('products'); }
  async function saveProduct(event) {
    event.preventDefault();
    const galleries = String(productForm.galleryText || '').split(/\n|,/).map((s) => s.trim()).filter(safeExternal);
    const item = { id: editingProduct || makeId(), name: productForm.name.trim(), categoryId: productForm.categoryId, image: productForm.image.trim(), description: productForm.description.trim(), gallery: galleries };
    const products = editingProduct ? catalog.products.map((p) => p.id === editingProduct ? item : p) : [...catalog.products, item];
    await persist({ ...catalog, products }); setShowProductForm(false); setEditingProduct(null);
  }
  async function deleteProduct(id) {
    if (!window.confirm('Supprimer définitivement ce produit du catalogue ?')) return;
    await persist({ ...catalog, products: catalog.products.filter((p) => p.id !== id) });
  }
  const filteredProducts = catalog.products.filter((p) => `${p.name} ${p.description || ''}`.toLowerCase().includes(search.toLowerCase()));

  return <div className="admin-shell"><div className="horror-word">SEKRAN</div><div className="horror-grain"/>
    <aside className="admin-sidebar"><a href="/" className="admin-brand"><span>AA</span><b>ABOU ADAM<small>ADMIN STUDIO</small></b></a><div className="sidebar-caption">ESPACE DE CONTRÔLE</div><button className={tab === 'overview' ? 'side-link active' : 'side-link'} onClick={() => setTab('overview')}><LayoutDashboard size={17}/> Vue générale</button><button className={tab === 'categories' ? 'side-link active' : 'side-link'} onClick={() => { setEditingCategory(null); setTab('categories'); }}><ImagePlus size={17}/> Catégories</button><button className={tab === 'products' ? 'side-link active' : 'side-link'} onClick={() => { setShowProductForm(false); setTab('products'); }}><PackagePlus size={17}/> Produits & photos</button><div className="sidebar-bottom"><div className="admin-status"><i/> Session administrateur active</div><button className="side-link logout" onClick={onLogout}><LogOut size={17}/> Déconnexion</button><a href="/" className="back-public">↗ Voir le site public</a></div></aside>
    <main className="admin-main"><header className="admin-topbar"><div><p className="admin-kicker">ABOU ADAM / BACK OFFICE</p><h1>{tab === 'overview' ? 'Vue générale' : tab === 'categories' ? 'Catégories' : 'Produits & photos'}</h1></div><div className="admin-top-actions"><span className="secure-pill"><i/> SESSION PRIVÉE</span><button className="admin-avatar" title="Administrateur">A</button></div></header>
      {notice && <div className="admin-notice"><Check size={16}/>{notice}<button onClick={() => setNotice('')}><X size={14}/></button></div>}{error && <div className="admin-error"><ShieldAlert size={16}/>{error}<button onClick={() => setError('')}><X size={14}/></button></div>}
      {tab === 'overview' && <section className="admin-content"><div className="welcome-panel"><div><p className="admin-kicker">BON RETOUR DANS VOTRE ATELIER</p><h2>Votre catalogue,<br/><em>à portée de main.</em></h2><p>Gérez vos quatre catégories, ajoutez vos photos et organisez vos réalisations en quelques clics.</p><button className="admin-primary" onClick={startNewProduct}><Plus size={16}/> Ajouter une réalisation</button></div><div className="welcome-orbit"><span>AA</span><small>MENUISERIE<br/>SUR MESURE</small></div></div>
        <div className="stats-grid"><div className="stat-card"><span>CATÉGORIES</span><b>{catalog.categories.length.toString().padStart(2, '0')}</b><small>Univers du site</small></div><div className="stat-card"><span>RÉALISATIONS</span><b>{catalog.products.length.toString().padStart(2, '0')}</b><small>Produits publiés</small></div><div className="stat-card"><span>PHOTOS</span><b>{catalog.products.reduce((n, p) => n + 1 + (p.gallery?.length || 0), 0).toString().padStart(2, '0')}</b><small>Images du catalogue</small></div></div>
        <div className="admin-section-head"><div><p className="admin-kicker">STRUCTURE DU SITE</p><h2>Vos catégories</h2></div><button className="admin-text-button" onClick={() => setTab('categories')}>Gérer les catégories <ArrowRight size={15}/></button></div>
        <div className="admin-category-grid">{catalog.categories.map((c) => <button key={c.id} className="admin-category-card" onClick={() => editCategory(c)}><img src={c.cover} alt=""/><span><b>{c.name}</b><small>{catalog.products.filter((p) => p.categoryId === c.id).length} réalisation(s)</small></span><Pencil size={15}/></button>)}</div>
      </section>}
      {tab === 'categories' && <section className="admin-content"><div className="admin-section-head"><div><p className="admin-kicker">IMAGES DES CATÉGORIES</p><h2>Choisissez une catégorie à modifier</h2></div></div>
        <div className="category-manager-grid">{catalog.categories.map((c) => <div className="category-manager-card" key={c.id}><img src={c.cover} alt={c.name}/><div><b>{c.name}</b><p>{c.subtitle}</p><button className="admin-outline" onClick={() => editCategory(c)}><Pencil size={14}/> Modifier les informations</button></div></div>)}</div>
        {editingCategory && <form className="editor-panel" onSubmit={saveCategory}><div className="editor-title"><div><p className="admin-kicker">MODIFICATION</p><h3>Modifier {categoryForm.name}</h3></div><button type="button" className="icon-close" onClick={() => setEditingCategory(null)}><X/></button></div><label>Nom de la catégorie<input value={categoryForm.name || ''} onChange={(e) => setCategoryForm({ ...categoryForm, name: e.target.value })} required/></label><label>Description courte<input value={categoryForm.subtitle || ''} onChange={(e) => setCategoryForm({ ...categoryForm, subtitle: e.target.value })} placeholder="Une courte phrase pour présenter la catégorie"/></label><label>Lien de la photo de couverture<input value={categoryForm.cover || ''} onChange={(e) => setCategoryForm({ ...categoryForm, cover: e.target.value })} placeholder="https://..." required/></label><p className="field-hint">Collez le lien direct d'une image JPG, PNG ou WebP. La photo s'affichera sur la page d'accueil.</p>{safeExternal(categoryForm.cover) && <img className="edit-preview" src={categoryForm.cover} alt="Aperçu"/>}<div className="editor-actions"><button className="admin-primary" disabled={saving}><Check size={15}/> Enregistrer</button><button type="button" className="admin-cancel" onClick={() => setEditingCategory(null)}>Annuler</button></div></form>}
      </section>}
      {tab === 'products' && <section className="admin-content"><div className="admin-section-head"><div><p className="admin-kicker">GALERIE DU SITE</p><h2>Produits & photos</h2></div><button className="admin-primary" onClick={startNewProduct}><Plus size={16}/> Ajouter un produit</button></div>
        {showProductForm && <form className="editor-panel product-editor" onSubmit={saveProduct}><div className="editor-title"><div><p className="admin-kicker">{editingProduct ? 'MODIFICATION' : 'NOUVELLE RÉALISATION'}</p><h3>{editingProduct ? 'Modifier le produit' : 'Ajouter une réalisation'}</h3></div><button type="button" className="icon-close" onClick={() => setShowProductForm(false)}><X/></button></div><div className="form-two-col"><label>Nom du produit<input value={productForm.name} onChange={(e) => setProductForm({ ...productForm, name: e.target.value })} placeholder="Ex. Cuisine Atlas" required/></label><label>Catégorie<select value={productForm.categoryId} onChange={(e) => setProductForm({ ...productForm, categoryId: e.target.value })}>{catalog.categories.map((c) => <option value={c.id} key={c.id}>{c.name}</option>)}</select></label></div><label>Description (facultatif)<textarea value={productForm.description} onChange={(e) => setProductForm({ ...productForm, description: e.target.value })} placeholder="Décrivez brièvement cette réalisation..." rows="2"/></label><label>Lien direct de la photo principale<input value={productForm.image} onChange={(e) => setProductForm({ ...productForm, image: e.target.value })} placeholder="https://.../photo.jpg" required/></label><label>Autres liens de photos (un lien par ligne)<textarea value={productForm.galleryText} onChange={(e) => setProductForm({ ...productForm, galleryText: e.target.value })} placeholder={'https://.../photo-2.jpg\nhttps://.../photo-3.jpg'} rows="3"/></label><p className="field-hint">Astuce : hébergez vos photos en ligne puis collez leurs liens directs. Un clic sur une photo dans le site l'ouvrira en grand.</p><div className="editor-actions"><button className="admin-primary" disabled={saving}><Check size={15}/> {saving ? 'Enregistrement…' : 'Enregistrer le produit'}</button><button type="button" className="admin-cancel" onClick={() => setShowProductForm(false)}>Annuler</button></div></form>}
        <div className="products-toolbar"><div className="admin-search"><Search size={16}/><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Rechercher un produit..."/></div><span>{filteredProducts.length} produit(s)</span></div>
        {filteredProducts.length ? <div className="admin-product-list">{filteredProducts.map((p) => <div className="admin-product-row" key={p.id}><img src={p.image} alt="" onClick={() => setPreview(p.image)}/><div className="admin-product-name"><b>{p.name}</b><small>{catalog.categories.find((c) => c.id === p.categoryId)?.name || 'Catégorie'} · {(p.gallery || []).length + 1} photo(s)</small></div><button className="row-edit" onClick={() => editProduct(p)}><Pencil size={15}/> Modifier</button><button className="row-delete" onClick={() => deleteProduct(p.id)} aria-label="Supprimer"><Trash2 size={16}/></button></div>)}</div> : <div className="admin-empty"><ImagePlus size={28}/><b>Aucune réalisation pour le moment</b><span>Ajoutez votre première photo pour commencer à remplir le catalogue.</span><button className="admin-primary" onClick={startNewProduct}><Plus size={15}/> Ajouter un produit</button></div>}
      </section>}
      <div className="admin-footer-note">ABOU ADAM · ADMIN STUDIO <span>{saving ? 'ENREGISTREMENT…' : 'ENREGISTRÉ SUR CET ORDINATEUR'}</span></div>
    </main>
    {preview && <ImageLightbox images={[preview]} index={0} onClose={() => setPreview(null)} onChange={() => {}}/>}
  </div>;
}

function AdminApp() {
  const [authenticated, setAuthenticated] = useState(false);
  const [ready, setReady] = useState(false);
  const [catalog, setCatalog] = useState(emptyCatalog);
  useEffect(() => {
    Promise.all([api('/api/auth/status'), api('/api/catalog')]).then(([status, data]) => { setAuthenticated(status.authenticated); setCatalog(data); }).catch(console.error).finally(() => setReady(true));
  }, []);
  async function logout() { await api('/api/auth/logout', { method: 'POST', body: '{}' }); setAuthenticated(false); window.location.reload(); }
  if (!ready) return <div className="admin-loading">CHARGEMENT DU PANEL…</div>;
  if (!authenticated) return <AdminLogin onLogin={() => setAuthenticated(true)}/>;
  return <AdminPanel catalog={catalog} setCatalog={setCatalog} onLogout={logout}/>;
}

export default function App() {
  const isAdmin = window.location.pathname.replace(/\/$/, '') === '/admin';
  return isAdmin ? <AdminApp/> : <PublicSite/>;
}
