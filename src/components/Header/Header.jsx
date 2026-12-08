
import './Header.css';

export default function Header({
  query,
  setQuery,
  onSearch,
  onMenu,
  user
}) {
  const username =
    user?.username ||
    user?.name ||
    'User';

  const avatar =
    user?.avatar ||
    user?.profilePicture ||
    user?.profileImage;

  return (
    <header className="topbar">
      <button
        className="menu-button icon-button"
        onClick={onMenu}
        aria-label="Open menu"
      >
        ☰
      </button>

      <form
        className="search-form"
        onSubmit={(event) => {
          event.preventDefault();
          onSearch();
        }}
      >
        <span>⌕</span>

        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search songs, artists, albums..."
          aria-label="Search music"
        />

        <button type="submit">Search</button>
      </form>

      <div className="profile-chip">
        {avatar ? (
          <img
            className="profile-avatar"
            src={avatar}
            alt={username}
          />
        ) : (
          <span className="profile-avatar">
            {username.charAt(0).toUpperCase()}
          </span>
        )}

        <span className="profile-username">
          {username}
        </span>
      </div>
    </header>
  );
}
