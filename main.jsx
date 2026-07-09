import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Plane, Heart, Utensils, Sparkles, Camera, Compass, Home, Baby, Wand2, Moon, Sun, Plus, Trash2, Pencil, CheckCircle2, CalendarHeart, Infinity } from 'lucide-react';
import confetti from 'canvas-confetti';
import './styles.css';

const CATEGORIES = [
  ['Travel', Plane], ['Relationship', Heart], ['Food', Utensils], ['Experiences', Sparkles],
  ['Memories', Camera], ['Adventures', Compass], ['Future Home', Home], ['Family', Baby], ['Random Dreams', Wand2]
];

const initialItems = [
  { id: crypto.randomUUID(), title: 'Watch a sunset together in Prague', category: 'Travel', status: 'Dreaming' },
  { id: crypto.randomUUID(), title: 'Cook our favourite dinner together', category: 'Food', status: 'Planned' },
  { id: crypto.randomUUID(), title: 'Make a scrapbook page from our first trip', category: 'Memories', status: 'Dreaming' }
];

const initialFirsts = [
  'First meeting', 'First date', 'First trip', 'Becoming officially together', 'Future milestones'
].map((title, i) => ({ id: crypto.randomUUID(), title, date: i < 4 ? '' : 'Coming soon' }));

function useLocalStorage(key, fallback) {
  const [value, setValue] = useState(() => {
    try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
  });
  useEffect(() => localStorage.setItem(key, JSON.stringify(value)), [key, value]);
  return [value, setValue];
}

function App() {
  const [dark, setDark] = useLocalStorage('dk-dark', false);
  const [items, setItems] = useLocalStorage('dk-items', initialItems);
  const [notes, setNotes] = useLocalStorage('dk-notes', []);
  const [photos, setPhotos] = useLocalStorage('dk-photos', []);
  const [firsts, setFirsts] = useLocalStorage('dk-firsts', initialFirsts);
  const [filter, setFilter] = useState('All');
  const [form, setForm] = useState({ title: '', category: 'Travel', status: 'Dreaming' });
  const [editingId, setEditingId] = useState(null);
  const [nextVisit, setNextVisit] = useLocalStorage('dk-next-visit', '2026-09-01T12:00');
  const [countdown, setCountdown] = useState('');

  useEffect(() => {
    const tick = () => {
      const diff = new Date(nextVisit) - new Date();
      if (diff <= 0) return setCountdown('Today is the day ✨');
      const d = Math.floor(diff / 86400000), h = Math.floor(diff / 3600000) % 24, m = Math.floor(diff / 60000) % 60;
      setCountdown(`${d} days • ${h} hours • ${m} minutes`);
    };
    tick(); const id = setInterval(tick, 60000); return () => clearInterval(id);
  }, [nextVisit]);

  const shownItems = filter === 'All' ? items : items.filter(i => i.category === filter);
  const completed = items.filter(i => i.status === 'Completed').length;
  const percent = items.length ? Math.round((completed / items.length) * 100) : 0;

  function saveItem(e) {
    e.preventDefault();
    if (!form.title.trim()) return;
    if (editingId) {
      setItems(items.map(i => i.id === editingId ? { ...i, ...form } : i));
      setEditingId(null);
    } else setItems([{ id: crypto.randomUUID(), ...form }, ...items]);
    setForm({ title: '', category: 'Travel', status: 'Dreaming' });
  }

  function completeItem(id) {
    setItems(items.map(i => i.id === id ? { ...i, status: 'Completed' } : i));
    confetti({ particleCount: 120, spread: 80, origin: { y: 0.65 } });
  }

  function uploadPhoto(e) {
    [...e.target.files].forEach(file => {
      const reader = new FileReader();
      reader.onload = () => setPhotos(p => [{ id: crypto.randomUUID(), src: reader.result }, ...p]);
      reader.readAsDataURL(file);
    });
  }

  return <main className={dark ? 'dark app' : 'app'}>
    <div className="stars" />
    <button className="mode" onClick={() => setDark(!dark)}>{dark ? <Sun/> : <Moon/>}</button>

    <section className="hero">
      <div className="heroOverlay" />
      <div className="floatingHearts"><span>♡</span><span>♥</span><span>♡</span></div>
      <div className="heroText fadeIn">
        <Infinity className="infinity" />
        <h1>Deepii & Klarii's Bucket List</h1>
        <p>“One adventure at a time, one memory forever.”</p>
      </div>
    </section>

    <section className="wrap progressGrid reveal">
      <Stat label="Total dreams" value={items.length} />
      <Stat label="Adventures completed" value={completed} />
      <Stat label="Percentage completed" value={`${percent}%`} />
    </section>

    <section className="wrap card reveal">
      <h2>Add a dream</h2>
      <form onSubmit={saveItem} className="dreamForm">
        <input value={form.title} onChange={e => setForm({...form, title:e.target.value})} placeholder="Add something beautiful for us..." />
        <select value={form.category} onChange={e => setForm({...form, category:e.target.value})}>{CATEGORIES.map(([c]) => <option key={c}>{c}</option>)}</select>
        <select value={form.status} onChange={e => setForm({...form, status:e.target.value})}>{['Dreaming','Planned','Completed'].map(s => <option key={s}>{s}</option>)}</select>
        <button><Plus size={18}/> {editingId ? 'Update' : 'Add'}</button>
      </form>
      <div className="filters"><button onClick={()=>setFilter('All')} className={filter==='All'?'selected':''}>All</button>{CATEGORIES.map(([c,Icon]) => <button key={c} onClick={()=>setFilter(c)} className={filter===c?'selected':''}><Icon size={16}/>{c}</button>)}</div>
    </section>

    {['Dreaming','Planned','Completed'].map(status => <section className="wrap reveal" key={status}>
      <h2>{status}</h2>
      <div className="grid">{shownItems.filter(i=>i.status===status).map(i => <BucketCard key={i.id} item={i} onComplete={completeItem} onEdit={() => {setEditingId(i.id); setForm({title:i.title, category:i.category, status:i.status}); window.scrollTo({top:650, behavior:'smooth'});}} onDelete={() => setItems(items.filter(x=>x.id!==i.id))} />)}</div>
    </section>)}

    <section className="wrap card reveal">
      <h2>Memory Wall</h2>
      <p className="soft">Upload photos from our completed adventures.</p>
      <input type="file" accept="image/*" multiple onChange={uploadPhoto}/>
      <div className="photoGrid">{photos.map(p => <img key={p.id} src={p.src} />)}</div>
    </section>

    <section className="wrap card reveal">
      <h2>Our Firsts</h2>
      <div className="timeline">{firsts.map((f,idx) => <div className="timelineItem" key={f.id}><span>{idx+1}</span><input value={f.title} onChange={e=>setFirsts(firsts.map(x=>x.id===f.id?{...x,title:e.target.value}:x))}/><input value={f.date} onChange={e=>setFirsts(firsts.map(x=>x.id===f.id?{...x,date:e.target.value}:x))} placeholder="Date or memory"/></div>)}</div>
    </section>

    <section className="wrap card countdown reveal">
      <CalendarHeart size={34}/><h2>Countdown Until Our Next Visit</h2>
      <input type="datetime-local" value={nextVisit} onChange={e=>setNextVisit(e.target.value)} />
      <strong>{countdown}</strong>
    </section>

    <section className="wrap card reveal">
      <h2>Love Notes</h2>
      <LoveNotes notes={notes} setNotes={setNotes}/>
    </section>
  </main>
}

function Stat({label,value}) { return <div className="stat card"><strong>{value}</strong><span>{label}</span></div>; }
function BucketCard({item,onComplete,onEdit,onDelete}) {
  const Icon = CATEGORIES.find(([c])=>c===item.category)?.[1] || Heart;
  return <article className={`bucket card ${item.status==='Completed'?'done':''}`}><Icon/><h3>{item.title}</h3><p>{item.category}</p><div><button onClick={()=>onComplete(item.id)}><CheckCircle2 size={16}/>Done</button><button onClick={onEdit}><Pencil size={16}/></button><button onClick={onDelete}><Trash2 size={16}/></button></div></article>
}
function LoveNotes({notes,setNotes}) {
  const [text,setText]=useState('');
  return <><form className="noteForm" onSubmit={e=>{e.preventDefault(); if(text.trim()){setNotes([{id:crypto.randomUUID(),text},...notes]); setText('');}}}><input value={text} onChange={e=>setText(e.target.value)} placeholder="Leave a tiny note..."/><button>Add note</button></form><div className="notes">{notes.map(n=><div className="note" key={n.id}>{n.text}<button onClick={()=>setNotes(notes.filter(x=>x.id!==n.id))}>×</button></div>)}</div></>
}

createRoot(document.getElementById('root')).render(<App />);
