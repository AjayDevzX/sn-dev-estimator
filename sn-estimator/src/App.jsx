import React, { useState, useRef } from 'react';
import './App.css';
import { estimateFromText, estimateFromImage } from './groqService';
import Results from './Results';

const STORAGE_KEY = 'sn_estimator_apikey';

export default function App() {
  const [apiKey, setApiKey] = useState(() => localStorage.getItem(STORAGE_KEY) || '');
  const [showKey, setShowKey] = useState(false);
  const [tab, setTab] = useState('text');
  const [text, setText] = useState('');
  const [image, setImage] = useState(null); // { base64, mimeType, name, preview }
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const fileRef = useRef();

  const saveKey = (val) => {
    setApiKey(val);
    localStorage.setItem(STORAGE_KEY, val);
  };

  const handleImage = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      setImage({
        base64: ev.target.result.split(',')[1],
        mimeType: file.type,
        name: file.name,
        preview: ev.target.result
      });
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        setImage({
          base64: ev.target.result.split(',')[1],
          mimeType: file.type,
          name: file.name,
          preview: ev.target.result
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const analyze = async () => {
    setError('');
    setResult(null);
    if (!apiKey.trim()) { setError('Please enter your Groq API key above.'); return; }
    if (tab === 'text' && !text.trim()) { setError('Please enter a requirement description.'); return; }
    if (tab === 'image' && !image) { setError('Please upload a screenshot or image.'); return; }

    setLoading(true);
    try {
      const data = tab === 'text'
        ? await estimateFromText(apiKey, text)
        : await estimateFromImage(apiKey, image.base64, image.mimeType);
      setResult(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setResult(null);
    setError('');
    setText('');
    setImage(null);
  };

  return (
    <div className="app">
      <header className="app-header">
        <div className="app-header-inner">
          <div className="app-logo">
            <span className="logo-icon">⚙</span>
            <span className="logo-text">SN Dev Estimator</span>
          </div>
          <p className="app-tagline">Powered by Groq AI · ServiceNow effort estimation in seconds</p>
        </div>
      </header>

      <main className="app-main">
        <section className="api-key-section">
          <label className="field-label">
            <span>Groq API key</span>
            <a href="https://console.groq.com/keys" target="_blank" rel="noreferrer" className="link-sm">Get a key ↗</a>
          </label>
          <div className="key-input-row">
            <input
              type={showKey ? 'text' : 'password'}
              value={apiKey}
              onChange={e => saveKey(e.target.value)}
              placeholder="gsk_..."
              className="key-input"
              spellCheck={false}
            />
            <button className="icon-btn" onClick={() => setShowKey(v => !v)} title={showKey ? 'Hide' : 'Show'}>
              {showKey ? '🙈' : '👁'}
            </button>
          </div>
          <p className="key-hint">Stored locally in your browser. Never sent anywhere except Groq.</p>
        </section>

        <section className="input-section">
          <div className="tabs">
            <button className={`tab-btn ${tab === 'text' ? 'active' : ''}`} onClick={() => setTab('text')}>
              📝 Text requirement
            </button>
            <button className={`tab-btn ${tab === 'image' ? 'active' : ''}`} onClick={() => setTab('image')}>
              🖼 Screenshot / image
            </button>
          </div>

          {tab === 'text' && (
            <textarea
              className="req-textarea"
              value={text}
              onChange={e => setText(e.target.value)}
              placeholder="Describe your ServiceNow requirement in detail…&#10;&#10;e.g. Create a business rule on the Incident table that auto-assigns tickets to the correct group based on category and subcategory, sends an email notification to the assignment group manager, and writes an audit log entry with the assignment details."
              rows={7}
            />
          )}

          {tab === 'image' && (
            <div
              className={`drop-zone ${image ? 'has-image' : ''}`}
              onClick={() => !image && fileRef.current.click()}
              onDrop={handleDrop}
              onDragOver={e => e.preventDefault()}
            >
              {image ? (
                <div className="image-preview">
                  <img src={image.preview} alt="Uploaded requirement" />
                  <div className="image-meta">
                    <span>{image.name}</span>
                    <button className="remove-btn" onClick={(e) => { e.stopPropagation(); setImage(null); }}>✕ Remove</button>
                  </div>
                </div>
              ) : (
                <div className="drop-prompt">
                  <span className="drop-icon">📤</span>
                  <p>Drop a screenshot here, or <span className="link-inline">click to browse</span></p>
                  <p className="drop-hint">PNG, JPG, WEBP — requirements docs, Jira tickets, ServiceNow forms</p>
                </div>
              )}
              <input ref={fileRef} type="file" accept="image/*" onChange={handleImage} style={{ display: 'none' }} />
            </div>
          )}

          {error && <div className="error-box">⚠ {error}</div>}

          <button className="analyze-btn" onClick={analyze} disabled={loading}>
            {loading ? (
              <><span className="spinner" /> Analysing with Groq AI…</>
            ) : (
              <> Estimate development effort →</>
            )}
          </button>
        </section>

        {result && <Results data={result} onReset={reset} />}
      </main>

      <footer className="app-footer">
        <p>Built with Groq AI · <a href="https://console.groq.com" target="_blank" rel="noreferrer" className="footer-link">Groq Console</a> · <a href="https://developer.servicenow.com" target="_blank" rel="noreferrer" className="footer-link">ServiceNow Docs</a></p>
      </footer>
    </div>
  );
}
