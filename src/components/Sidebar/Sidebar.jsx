import './Sidebar.css';
const items = [{ id: 'home', icon: '⌂', label: 'Home' }, { id: 'favorites', icon: '♡', label: 'Favorites' }, { id: 'recent', icon: '◷', label: 'Recently played' }, { id: 'downloads', icon: '↓', label: 'Downloads' }];
export default function Sidebar({ activeView, onChange, mobileOpen, onClose }) {
  return <><button className={`sidebar-scrim ${mobileOpen ? 'visible' : ''}`} onClick={onClose} aria-label="Close navigation"/><aside className={`sidebar ${mobileOpen ? 'open' : ''}`}>
    <a className="brand" href="#home" onClick={() => { onChange('home'); onClose(); }}><span className="brand-mark">♫</span> Helu<span>sic</span></a>
    <p className="sidebar-label">LIBRARY</p>
    <nav>{items.map((item) => <button key={item.id} className={`nav-item ${activeView === item.id ? 'active' : ''}`} onClick={() => { onChange(item.id); onClose(); }}><span className="nav-icon">{item.icon}</span>{item.label}</button>)}</nav>
    <div className="sidebar-note"><span>♫</span><strong>Your music, your mood.</strong><p>Discover something worth replaying.</p></div>
  </aside></>;
}
