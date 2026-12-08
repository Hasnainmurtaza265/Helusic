import { useState } from 'react';
import { getAudioUrl } from '../../services/musicApi';
import './DownloadButton.css';

const qualities = ['96kbps', '160kbps', '320kbps'];
export default function DownloadButton({ song, compact = false, onDownloaded, isLoggedIn = false, onRequireLogin }) {
  const [quality, setQuality] = useState('320kbps');
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState('');

  const download = () => {
    if (!isLoggedIn) { onRequireLogin?.(); setOpen(false); return; }
    const url = getAudioUrl(song, quality);
    if (!url) { setMessage('Download unavailable'); return; }
    const safeName = (song.name || 'Helusic-track').replace(/[\\/:*?"<>|]/g, '').trim();
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `${safeName}-${quality}.mp4`;
    anchor.target = '_blank';
    anchor.rel = 'noopener noreferrer';
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    onDownloaded?.(song);
    setMessage('Download started');
    window.setTimeout(() => setMessage(''), 2500);
    setOpen(false);
  };

  return <div className="download-control">
    <button className={`icon-button download-trigger ${compact ? 'compact' : ''}`} onClick={() => isLoggedIn ? setOpen((value) => !value) : onRequireLogin?.()} aria-label="Download song" title="Download song">↓</button>
    {open && <div className="download-popover">
      <strong>Download quality</strong>
      <select value={quality} onChange={(event) => setQuality(event.target.value)} aria-label="Download quality">
        {qualities.map((item) => <option key={item} value={item}>{item}</option>)}
      </select>
      <button className="download-action" onClick={download}>Download track</button>
      {message && <small>{message}</small>}
    </div>}
  </div>;
}
