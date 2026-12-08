
import './Sidebar.css';

const items = [
  { id: 'home', icon: '⌂', label: 'Home' },
  { id: 'favorites', icon: '♡', label: 'Favorites' },
  { id: 'recent', icon: '◷', label: 'Recently played' },
  { id: 'downloads', icon: '↓', label: 'Downloads' },
  { id: 'membership', icon: '✦', label: 'Paid Membership' },
  { id: 'account', icon: '♙', label: 'My Account' }
];

export default function Sidebar({
  activeView,
  onChange,
  mobileOpen,
  onClose,
  ad,
  isPremium,
  isLoggedIn,
  onRequireLogin
}) {
  return (
    <>
      <button
        className={`sidebar-scrim ${mobileOpen ? 'visible' : ''}`}
        onClick={onClose}
        aria-label="Close navigation"
      />

      <aside className={`sidebar ${mobileOpen ? 'open' : ''}`}>
        <a
          className="brand"
          href="#home"
          onClick={() => {
            onChange('home');
            onClose();
          }}
        >
          <span className="brand-mark">♫</span>
          Helu<span>sic</span>
        </a>

        <p className="sidebar-label">LIBRARY</p>

        <nav>
          {items.map(item => (
            <button
              key={item.id}
              className={`nav-item ${
                activeView === item.id ? 'active' : ''
              }`}
              onClick={() => {
                if (!isLoggedIn && item.id !== 'home') {
                  onRequireLogin();
                  onClose();
                  return;
                }
                onChange(item.id);
                onClose();
              }}
            >
              <span className="nav-icon">{item.icon}</span>
              {item.label}
            </button>
          ))}
        </nav>

        {!isPremium && (ad?.imageUrl || ad?.image || ad?.banner || ad?.creativeUrl) && (
          <div className="sidebar-ad">
            <a
              href={ad.targetUrl || ad.url || ad.link || '#'}
              target="_blank"
              rel="noopener noreferrer"
              className="sidebar-ad-link"
            >
              <img
                src={ad.imageUrl || ad.image || ad.banner || ad.creativeUrl}
                alt={ad.title || 'Advertisement'}
              />
              <span className="ad-label">ADVERTISEMENT</span>
            </a>
          </div>
        )}
      </aside>
    </>
  );
}
