
import { useEffect, useMemo, useState } from 'react';

import Sidebar from './components/Sidebar/Sidebar';
import Header from './components/Header/Header';
import Hero from './components/Hero/Hero';
import SongGrid from './components/SongGrid/SongGrid';
import Player from './components/Player/Player';

import useMusicPlayer from './hooks/useMusicPlayer';

import {
  searchSongs,
  getSongDetails,
  normalizeSong
} from './services/musicApi';

import { platformApi } from './services/platformApi';

import {
  addToList,
  readStorage,
  writeStorage
} from './utils/storage';

import './App.css';


// =============================
// AD SLOT
// =============================

function AdSlot({
  ad,
  placement = 'inline',
  isPremium = false
}) {
  if (isPremium) return null;

  const image =
    ad?.imageUrl ||
    ad?.image ||
    ad?.banner ||
    ad?.creativeUrl;

  const link =
    ad?.targetUrl ||
    ad?.url ||
    ad?.link;

  const active =
    ad?.active === true &&
    Boolean(image);

  // Do not render an empty ad section when no active creative exists.
  if (!active) return null;

  if (active) {
    return (
      <div className={`ad-slot ad-slot-${placement}`}>
        {link ? (
          <a
            href={link}
            target="_blank"
            rel="noreferrer"
          >
            <img
              src={image}
              alt={ad.title || 'Sponsored ad'}
            />
          </a>
        ) : (
          <img
            src={image}
            alt={ad.title || 'Sponsored ad'}
          />
        )}

        <span className="ad-label">
          ADVERTISEMENT
        </span>
      </div>
    );
  }

  return null;
}


// =============================
// AUTH MODAL
// =============================

function AuthModal({
  mode,
  onClose,
  onModeChange,
  onAuth
}) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function submit(e) {
    e.preventDefault();

    setBusy(true);
    setError('');

    try {
      await onAuth(mode, {
        name,
        email,
        password
      });

      onClose();
    } catch (err) {
      setError(err.message || 'Authentication failed');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div
      className="auth-backdrop"
      onMouseDown={e => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="auth-modal">
        <button
          className="modal-close"
          onClick={onClose}
        >
          ×
        </button>

        <div className="auth-logo">♫</div>

        <h2>
          {mode === 'signup'
            ? 'Create your account'
            : 'Welcome back'}
        </h2>

        <p>
          {mode === 'signup'
            ? 'Join Helusic and keep your music close.'
            : 'Sign in to your Helusic account.'}
        </p>

        <form onSubmit={submit}>
          {mode === 'signup' && (
            <label>
              Name
              <input
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="Your name"
                required
              />
            </label>
          )}

          <label>
            Email
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
            />
          </label>

          <label>
            Password
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              minLength={mode === 'signup' ? 8 : undefined}
              required
              placeholder={mode === 'signup' ? 'At least 8 characters' : 'Your password'}
            />
          </label>

          {error && (
            <div className="auth-error">
              {error}
            </div>
          )}

          <button
            className="auth-submit"
            disabled={busy}
          >
            {busy
              ? 'Please wait…'
              : mode === 'signup'
                ? 'Create account'
                : 'Login'}
          </button>
        </form>

        <div className="auth-switch">
          {mode === 'signup'
            ? 'Already have an account?'
            : "Don't have an account?"}

          <button
            onClick={() =>
              onModeChange(
                mode === 'signup' ? 'login' : 'signup'
              )
            }
          >
            {mode === 'signup' ? 'Login' : 'Sign up'}
          </button>
        </div>
      </div>
    </div>
  );
}


// =============================
// MEMBERSHIP PAGE
// =============================

function MembershipView({
  onLogin,
  isLoggedIn
}) {
  const [plans, setPlans] = useState([]);
  const [membership, setMembership] = useState(null);
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let stop = false;

    (async () => {
      try {
        const r = await platformApi.getPlans();

        const list =
          r.plans ||
          r.data?.plans ||
          r.data ||
          [];

        if (!stop) {
          setPlans(
            Array.isArray(list)
              ? list.filter(
                  p =>
                    p.isActive !== false &&
                    p.active !== false
                )
              : []
          );
        }
      } catch (e) {
        if (!stop) setError(e.message);
      }

      if (isLoggedIn) {
        try {
          const m = await platformApi.getMembership();

          if (!stop) {
            setMembership(
              m.membership ||
              m.data?.membership ||
              m.data ||
              m
            );
          }
        } catch {
          if (!stop) setMembership(null);
        }
      }

      if (!stop) setBusy(false);
    })();

    return () => {
      stop = true;
    };
  }, [isLoggedIn]);

  return (
    <section className="membership-page">
      <div className="membership-head">
        <span className="section-kicker">
          HELUSIC MEMBERSHIP
        </span>

        <h2>More music. More perks.</h2>

        <p>
          Membership plans appear here when published by the Helusic admin.
        </p>
      </div>

      {membership && (
        <div className="membership-current">
          Your membership:{' '}
          <strong>
            {membership.planName ||
              membership.plan?.name ||
              membership.name ||
              membership.status ||
              'Active'}
          </strong>
        </div>
      )}

      {busy ? (
        <p className="membership-status">
          Loading plans…
        </p>
      ) : error ? (
        <p className="membership-status">
          {error}
        </p>
      ) : plans.length ? (
        <div className="plans-grid">
          {plans.map((p, i) => (
            <article
              className="plan-card"
              key={p._id || p.id || p.name || i}
            >
              <span className="plan-eyebrow">
                HELUSIC PLAN
              </span>

              <h3>{p.name || p.title || 'Membership'}</h3>

              <div className="plan-price">
                {p.price != null
                  ? `${p.currency || 'PKR'} ${p.price}`
                  : p.amount != null
                    ? `${p.currency || 'PKR'} ${p.amount}`
                    : 'Details on request'}

                <small>
                  {p.durationLabel ||
                    p.duration ||
                    p.interval ||
                    (p.durationDays ? `${p.durationDays} days` : '')}
                </small>
              </div>

              <p>
                {p.description ||
                  p.features?.join?.(' • ') ||
                  'Membership benefits and details.'}
              </p>

              {Array.isArray(p.features) && (
                <ul>
                  {p.features.map((f, j) => (
                    <li key={j}>
                      {typeof f === 'string'
                        ? f
                        : f.label || f.name}
                    </li>
                  ))}
                </ul>
              )}

              <button
                onClick={() =>
                  isLoggedIn
                    ? alert(
                        'Membership activation/payment is not connected yet.'
                      )
                    : onLogin()
                }
              >
                {isLoggedIn
                  ? 'Membership details'
                  : 'Login to continue'}
              </button>
            </article>
          ))}
        </div>
      ) : (
        <div className="plans-empty">
          <div className="plans-empty-icon">✦</div>

          <h3>No membership plans yet</h3>

          <p>
            There are no plans published right now.
            Plans added from admin will show up here automatically.
          </p>
        </div>
      )}
    </section>
  );
}


// =============================
// ACCOUNT PAGE
// =============================

function AccountView({
  user,
  membership,
  isPremium,
  onLogin,
  onLogout,
  onMembershipUpdated
}) {
  const [redeemInput, setRedeemInput] = useState("");
  const [redeemBusy, setRedeemBusy] = useState(false);
  const [redeemMessage, setRedeemMessage] = useState("");
  const [redeemError, setRedeemError] = useState(false);
  const submitRedeem = async event => {
    event.preventDefault();
    if (!redeemInput.trim() || redeemBusy) return;
    setRedeemBusy(true); setRedeemMessage(""); setRedeemError(false);
    try {
      const result = await platformApi.redeemCode(redeemInput.trim().toUpperCase());
      const latest = await platformApi.getMembership();
      onMembershipUpdated?.(latest.membership || latest.data?.membership || latest.data || latest);
      setRedeemMessage(result.message || "Membership activated successfully.");
      setRedeemInput("");
    } catch (error) {
      setRedeemError(true); setRedeemMessage(error.message || "Unable to redeem this code.");
    } finally { setRedeemBusy(false); }
  };
  if (!user) {
    return (
      <section className="account-page">
        <div className="account-page-header">
          <span className="section-kicker">YOUR PROFILE</span>
          <h2>My Account</h2>
          <p>Login to view your account details.</p>
        </div>

        <div className="account-details-card">
          <h3>Welcome to Helusic</h3>
          <p>Sign in to manage your profile and membership.</p>

          <button
            className="account-button"
            onClick={onLogin}
          >
            Login to your account
          </button>
        </div>
      </section>
    );
  }

  const username =
    user.username ||
    user.name ||
    user.email?.split('@')[0] ||
    'User';

  const avatar =
    user.avatar ||
    user.profilePicture ||
    user.profileImage ||
    '';

  const planName =
    membership?.plan?.name ||
    membership?.planName ||
    (isPremium ? 'Premium' : 'Free');

  const expiry =
    membership?.expiresAt ||
    membership?.expiryDate ||
    membership?.endDate;

  return (
    <section className="account-page">
      <div className="account-page-header">
        <span className="section-kicker">YOUR PROFILE</span>
        <h2>My Account</h2>
        <p>Manage your Helusic account and membership.</p>
      </div>

      <div className="account-profile-card">
        <div className="account-profile-avatar">
          {avatar ? (
            <img
              src={avatar}
              alt={username}
              onError={e => {
                e.currentTarget.style.display = 'none';
              }}
            />
          ) : (
            username.charAt(0).toUpperCase()
          )}
        </div>

        <div>
          <h3>{username}</h3>
          <p>{user.email || 'Email not available'}</p>

          <span className="account-plan-badge">
            {planName}
          </span>
        </div>
      </div>

      <div className="account-details-card">
        <h3>Account Details</h3>

        <div className="account-detail-row">
          <span>Full name</span>
          <strong>{user.name || 'Not available'}</strong>
        </div>

        <div className="account-detail-row">
          <span>Username</span>
          <strong>{user.username || 'Not set'}</strong>
        </div>

        <div className="account-detail-row">
          <span>Email</span>
          <strong>{user.email || 'Not available'}</strong>
        </div>
      </div>

      <div className="account-details-card">
        <h3>Membership Details</h3>

        <div className="account-detail-row">
          <span>Current plan</span>
          <strong>{planName}</strong>
        </div>

        <div className="account-detail-row">
          <span>Status</span>
          <strong>
            {isPremium ? 'Active' : 'Free'}
          </strong>
        </div>

        <div className="account-detail-row">
          <span>Expiry date</span>
          <strong>
            {expiry
              ? new Date(expiry).toLocaleDateString()
              : 'No expiry'}
          </strong>
        </div>
      </div>

            <div className="account-details-card redeem-card">
        <h3>Redeem a code</h3>
        <p>Enter a one-time Helusic code to activate its membership plan.</p>
        <form className="redeem-form" onSubmit={submitRedeem}>
          <input value={redeemInput} onChange={event => setRedeemInput(event.target.value.toUpperCase())} placeholder="Enter redeem code" aria-label="Redeem code" maxLength={40} required />
          <button className="account-button" disabled={redeemBusy}>{redeemBusy ? "Activating…" : "Redeem code"}</button>
        </form>
        {redeemMessage && <p className={redeemError ? "redeem-feedback error" : "redeem-feedback success"} role="status">{redeemMessage}</p>}
      </div>

<button
        className="account-button account-logout"
        onClick={onLogout}
      >
        Logout
      </button>
    </section>
  );
}


// =============================
// MEMBERSHIP CHECK
// =============================

function membershipIsPremium(membership) {
  if (!membership) return false;

  const status = String(
    membership.status ||
    membership.membershipStatus ||
    ''
  ).toLowerCase();

  const isActive =
    membership.active === true ||
    membership.isActive === true ||
    status === 'active';

  if (!isActive) return false;

  const expiry =
    membership.expiresAt ||
    membership.expiryDate ||
    membership.endDate;

  if (!expiry) return true;

  const expiryTime = new Date(expiry).getTime();

  return (
    !Number.isNaN(expiryTime) &&
    expiryTime > Date.now()
  );
}


// =============================
// MAIN APP
// =============================

export default function App() {
  const [query, setQuery] = useState('');
  const [songs, setSongs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [activeView, setActiveView] = useState('home');
  const [mobileOpen, setMobileOpen] = useState(false);

  const [favorites, setFavorites] = useState(
    () => readStorage('helusicFavorites')
  );

  const [recent, setRecent] = useState(
    () => readStorage('recentlyPlayed')
  );

  const [downloaded, setDownloaded] = useState(
    () => readStorage('helusicDownloads')
  );

 const [ads, setAds] = useState([]);
const [chosenAds, setChosenAds] = useState({});

  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem('helusicUser') || 'null'
      );
    } catch {
      return null;
    }
  });

  const [membership, setMembership] = useState(null);

  const [authMode, setAuthMode] = useState('login');
  const [authOpen, setAuthOpen] = useState(false);


  const player = useMusicPlayer();
  const [sharedSongLoading, setSharedSongLoading] = useState(false);
  const [sharedSongError, setSharedSongError] = useState('');

  const shareSong = async song => {
    const id = song?.id || song?.songId;
    if (!id) return;
    const url = window.location.origin + '/song/' + encodeURIComponent(id);
    const title = song.name || song.title || 'Listen on Helusic';
    const artist = song.primaryArtists || song.artists?.primary?.map(item => item.name).join(', ') || 'Helusic';
    try {
      if (navigator.share) {
        await navigator.share({ title: title + ' - ' + artist, text: 'Listen to this song on Helusic', url });
      } else {
        await navigator.clipboard.writeText(url);
        window.alert('Song link copied!');
      }
    } catch (error) {
      if (error?.name !== 'AbortError') {
        try { await navigator.clipboard.writeText(url); window.alert('Song link copied!'); }
        catch { window.prompt('Copy this song link:', url); }
      }
    }
  };

  useEffect(() => {
    const loadSharedSong = async id => {
      if (!id) return;
      setSharedSongLoading(true);
      setSharedSongError('');
      try {
        const raw = await getSongDetails(id);
        if (!raw) throw new Error('This song could not be found.');
        player.playSong(normalizeSong(raw));
        window.history.replaceState({}, '', '/song/' + encodeURIComponent(id));
      } catch (error) {
        setSharedSongError(error.message || 'Unable to load this shared song.');
      } finally {
        setSharedSongLoading(false);
      }
    };
    const queryId = new URLSearchParams(window.location.search).get('helusicSong');
    const pathMatch = window.location.pathname.match(/^\/song\/([^/]+)\/?$/);
    const id = queryId || (pathMatch ? decodeURIComponent(pathMatch[1]) : null);
    if (id) loadSharedSong(id);
    const onPopState = () => {
      const match = window.location.pathname.match(/^\/song\/([^/]+)\/?$/);
      if (match) loadSharedSong(decodeURIComponent(match[1]));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    const id = player.currentSong?.id;
    if (!id) return;
    const nextPath = '/song/' + encodeURIComponent(id);
    if (window.location.pathname !== nextPath) {
      window.history.replaceState({}, '', nextPath);
    }
  }, [player.currentSong?.id]);

  const isPremium = useMemo(
    () => membershipIsPremium(membership),
    [membership]
  );

  // Shuffle
  const shuffle = list => {
    const s = [...list];

    for (let i = s.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [s[i], s[j]] = [s[j], s[i]];
    }

    return s;
  };

  // Load songs
  const loadSongs = async (
    search = 'top hindi songs',
    randomize = false
  ) => {
    setLoading(true);
    setError('');

    try {
      const result = await searchSongs(search);

      if (randomize && result.length > 1) {
        const mixed = shuffle(result);

        if (
          mixed[0]?.id === songs[0]?.id &&
          mixed.length > 1
        ) {
          mixed.push(mixed.shift());
        }

        setSongs(mixed);
      } else {
        setSongs(result);
      }

      if (!result.length) {
        setError('No songs found. Try another search.');
      }
    } catch (e) {
      setSongs([]);
      setError(e.message || 'Unable to load songs');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSongs('top hindi songs', true);
  }, []);

  // Load ads
  useEffect(() => {
    let cancelled = false;

    platformApi.getAds()
      .then(r => {
        const raw =
          r.ads ||
          r.data?.ads ||
          r.data ||
          [];

        const arr = Array.isArray(raw)
          ? raw
          : raw.items || [];

        if (!cancelled) {
          setAds(arr.filter(ad => ad.active === true));
        }
      })
      .catch(() => {
        if (!cancelled) setAds([]);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  // Load membership
  useEffect(() => {
    let cancelled = false;

    if (!user) {
      setMembership(null);
      return;
    }

    (async () => {
      try {
        const result = await platformApi.getMembership();

        const data =
          result.membership ||
          result.data?.membership ||
          result.data ||
          result;

        if (!cancelled) {
          setMembership(data);
        }
      } catch {
        if (!cancelled) setMembership(null);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [user]);

  // Recent songs storage
  useEffect(() => {
    const refresh = () => {
      setRecent(readStorage('recentlyPlayed'));
    };

    window.addEventListener('storage', refresh);

    return () => {
      window.removeEventListener('storage', refresh);
    };
  }, []);

  // Authentication
  const authenticate = async (mode, data) => {
    const r =
      mode === 'signup'
        ? await platformApi.register(data)
        : await platformApi.login({
            email: data.email.trim().toLowerCase(),
            password: data.password
          });

    const token =
      r.token ||
      r.accessToken ||
      r.data?.token ||
      r.data?.accessToken;

    const account =
      r.user ||
      r.data?.user ||
      r.account;

    if (!token) {
      throw new Error(
        'Auth response missing token; please check backend auth response shape.'
      );
    }

    localStorage.setItem('helusicToken', token);

    const loggedInUser = account || {
      name: data.name || data.email.split('@')[0],
      email: data.email
    };

    localStorage.setItem(
      'helusicUser',
      JSON.stringify(loggedInUser)
    );

    setUser(loggedInUser);
    setActiveView('home');
  };

  // Logout
  const logout = () => {
    platformApi.logout();

    localStorage.removeItem('helusicToken');
    localStorage.removeItem('helusicUser');

    setUser(null);
    setMembership(null);
    setActiveView('home');
  };

  // Favorites
  const toggleFavorite = song => {
    const has = favorites.some(x => x.id === song.id);

    const next = has
      ? favorites.filter(x => x.id !== song.id)
      : [normalizeSong(song), ...favorites];

    setFavorites(next);
    writeStorage('helusicFavorites', next);
  };

  // Visible songs
  const visible = useMemo(() => {
    if (activeView === 'favorites') return favorites;
    if (activeView === 'recent') return recent;
    if (activeView === 'downloads') return downloaded;

    return songs;
  }, [
    activeView,
    favorites,
    recent,
    downloaded,
    songs
  ]);

  const titles = {
    home: query
      ? `Search results for “${query}”`
      : 'Made for your mood',
    favorites: 'Your favorites',
    recent: 'Recently played',
    downloads: 'Your downloads',
    account: 'My Account'
  };

  // Auth modal
  const openAuth = mode => {
    setAuthMode(mode);
    setAuthOpen(true);
  };

  // Rotate eligible ads randomly when the song or page/view changes.
  // Ads are selected independently for each placement.
  useEffect(() => {
    if (isPremium) {
      setChosenAds({});
      return;
    }

    const placements = ['home', 'sidebar', 'player'];
    const next = {};

    placements.forEach(placement => {
      const candidates = ads.filter(ad =>
        ad.active === true &&
        String(ad.placement || '').toLowerCase() === placement &&
        Boolean(ad.imageUrl || ad.image || ad.banner || ad.creativeUrl)
      );

      if (candidates.length) {
        next[placement] = candidates[Math.floor(Math.random() * candidates.length)];
      }
    });

    setChosenAds(next);
  }, [ads, activeView, player.currentSong?.id, isPremium]);

  const homeAd = chosenAds.home || null;
  const sidebarAd = chosenAds.sidebar || null;
  const playerAd = chosenAds.player || null;

  return (
    <div className="app-shell">

      <Sidebar
        activeView={activeView}
        onChange={setActiveView}
        mobileOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
        ad={sidebarAd}
        isPremium={isPremium}
        isLoggedIn={!!user}
        onRequireLogin={() => openAuth('login')}
      />

      <main className="main-content">

        <Header
          query={query}
          setQuery={setQuery}
          onSearch={() => {
            setActiveView('home');

            if (query.trim()) {
              loadSongs(query.trim());
            }
          }}
          onMenu={() => setMobileOpen(true)}
          user={user}
        />

        {/* Login / Signup controls only */}
        <div className="account-toolbar">
          {!user && (
            <>
              <button
                className="account-button ghost"
                onClick={() => openAuth('login')}
              >
                Login
              </button>

              <button
                className="account-button"
                onClick={() => openAuth('signup')}
              >
                Sign up
              </button>
            </>
          )}
        </div>

        {/* Membership */}
        {activeView === 'membership' ? (
          <MembershipView
            onLogin={() => openAuth('login')}
            isLoggedIn={!!user}
          />
        ) : activeView === 'account' ? (
          <AccountView
            user={user}
            membership={membership}
            isPremium={isPremium}
            onLogin={() => openAuth('login')}
            onLogout={logout}
            onMembershipUpdated={setMembership}
          />
        ) : (
          <>
            <AdSlot
              ad={homeAd}
              placement="home"
              isPremium={isPremium}
            />

            {activeView === 'home' && (
              <Hero
                song={player.currentSong}
                isPlaying={player.isPlaying}
                onToggle={player.togglePlay}
              />
            )}

            {player.playerError && (
              <div className="app-alert">
                {player.playerError}
              </div>
            )}

            {sharedSongLoading && <div className="app-alert">Loading shared song…</div>}
            {sharedSongError && <div className="app-alert">{sharedSongError}</div>}
            <section className="music-section">
              <div className="section-heading">
                <div>
                  <span className="section-kicker">
                    {activeView === 'home'
                      ? 'EXPLORE'
                      : 'YOUR COLLECTION'}
                  </span>

                  <h2>{titles[activeView]}</h2>
                </div>

                {activeView === 'home' && (
                  <button
                    className="refresh-button"
                    onClick={() =>
                      loadSongs(
                        query.trim() || 'top hindi songs',
                        true
                      )
                    }
                    disabled={loading}
                  >
                    {loading ? 'Loading...' : 'Discover More ↻'}
                  </button>
                )}
              </div>

              <SongGrid
                songs={visible}
                loading={
                  activeView === 'home' && loading
                }
                error={
                  activeView === 'home' ? error : ''
                }
                currentSong={player.currentSong}
                favorites={favorites}
                onPlay={song => {
                  window.history.pushState({}, '', '/song/' + encodeURIComponent(song.id));
                  player.playSong(song);
                  setRecent(readStorage('recentlyPlayed'));
                }}
                onShare={shareSong}
                onFavorite={song => {
                  if (!user) { openAuth('login'); return; }
                  toggleFavorite(song);
                }}
                isLoggedIn={!!user}
                onRequireLogin={() => openAuth('login')}
                onDownloaded={song =>
                  setDownloaded(
                    addToList(
                      'helusicDownloads',
                      normalizeSong(song)
                    )
                  )
                }
                emptyText={
                  activeView === 'downloads'
                    ? 'No downloaded tracks saved in this library yet. Use the download arrow on a song.'
                    : undefined
                }
              />
            </section>

            <footer className="page-footer">
              Helusic <span>•</span> Music for every moment{' '}
              <span>•</span>{' '}
              <button
                onClick={() => setActiveView('membership')}
              >
                Paid Membership
              </button>
            </footer>
          </>
        )}

      </main>

      {/* Music Player */}
      <Player
        audioRef={player.audioRef}
        song={player.currentSong}
        onShare={shareSong}
        playing={player.isPlaying}
        currentTime={player.currentTime}
        duration={player.duration}
        volume={player.volume}
        onVolume={player.setVolume}
        onToggle={player.togglePlay}
        onNext={() => player.playNext(songs)}
        onPrevious={() => player.playPrevious(songs)}
        onSeek={player.seek}
        onTime={() =>
          player.setCurrentTime(
            player.audioRef.current?.currentTime || 0
          )
        }
        onDuration={() =>
          player.setDuration(
            player.audioRef.current?.duration || 0
          )
        }
        onEnded={() => player.playNext(songs)}
        onError={() => {
          if (player.audioRef.current?.error) {
            player.setPlayerError(
              'Audio could not be loaded. Try another track.'
            );
          }
        }}
        formatTime={player.formatTime}
        ad={playerAd}
        isPremium={isPremium}
        isLoggedIn={!!user}
        onRequireLogin={() => openAuth('login')}
      />

      {/* Auth Modal */}
      {authOpen && (
        <AuthModal
          mode={authMode}
          onClose={() => setAuthOpen(false)}
          onModeChange={setAuthMode}
          onAuth={authenticate}
        />
      )}

    </div>
  );
}
