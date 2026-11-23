import './Header.css';
export default function Header({ query, setQuery, onSearch, onMenu }) {
  return <header className="topbar"><button className="menu-button icon-button" onClick={onMenu} aria-label="Open menu">☰</button><form className="search-form" onSubmit={(event) => { event.preventDefault(); onSearch(); }}><span>⌕</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search songs, artists, albums..." aria-label="Search music"/><button type="submit">Search</button></form><div className="profile-chip"><span className="profile-avatar">H</span><span>Helusic listener</span></div></header>;
}
