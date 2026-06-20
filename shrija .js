import React, { useState, useEffect } from 'react';
import { 
  Search, MapPin, Calendar, Umbrella, Thermometer, Wind, Droplets, Compass, 
  LogIn, LogOut, Save, Star, Heart
} from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

// Initialize Firebase App & Authentication
import { initializeApp } from 'firebase/app';
import { getAuth, signInWithPopup, GoogleAuthProvider, signOut, onAuthStateChanged, createUserWithEmailAndPassword, signInWithEmailAndPassword } from 'firebase/auth';
import { getFirestore, doc, setDoc, getDoc, increment, serverTimestamp } from 'firebase/firestore';
// 1. PLACE YOUR OPENWEATHER API KEY INSIDE THESE QUOTES
const API_KEY = "1be08beb3789149fabd30d6cc9c51725"; 

// 2. YOUR ACTIVE FIREBASE PROJECT CONFIGURATION
const firebaseConfig = {
  apiKey: "AIzaSyDlP6XJIV9Y_aWV-EMGkTDDcGsYvjW5ldI", // <-- Paste your actual Firebase Web API Key here!
  authDomain: "travel-weather-planner-b8fbb.firebaseapp.com",
  projectId: "travel-weather-planner-b8fbb",
  storageBucket: "travel-weather-planner-b8fbb.firebasestorage.app",
  messagingSenderId: "123012636157",
  appId: "1:123012636157:web:8734cbea1a0336b4bbcd94",
  measurementId: "G-C1TW2QTG7S"
};
// Initialize Firebase services safely
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const provider = new GoogleAuthProvider();
const db = getFirestore(app);
function App() {
  // User Authentication States
  const [user, setUser] = useState(null);
  const [user, setUser] = useState(null);
const [authMode, setAuthMode] = useState(null); // 'login' | 'register' | null
const [email, setEmail] = useState('');
const [password, setPassword] = useState('');
const [authError, setAuthError] = useState('');
  
  // Search & Global Destination States
  // Search & Global Destination States
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPlace, setSelectedPlace] = useState(null);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Live Weather & Dynamic Calculation States
  const [weatherData, setWeatherData] = useState(null);
  const [historicalClimate, setHistoricalClimate] = useState([]);
  const [bestMonths, setBestMonths] = useState([]);
  const [packingList, setPackingList] = useState([]);

  // User Journal & Experience Logs
  const [journalNote, setJournalNote] = useState('');
  const [savedExperiences, setSavedExperiences] = useState([]);
  const [interests, setInterests] = useState([]);

  // Inject beautiful layout styling rules directly into the DOM runtime environment
  useEffect(() => {
    const cssId = 'dynamic-premium-theme';
    if (!document.getElementById(cssId)) {
      const head = document.head;
      const link = document.createElement('style');
      link.id = cssId;
      link.type = 'text/css';
      link.appendChild(document.createTextNode(`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght=300;400;500;600;700;800&display=swap');
        body {
          margin: 0; padding: 0;
          background-color: #0b0f19 !important;
          color: #f8fafc !important;
          font-family: 'Plus Jakarta Sans', sans-serif !important;
          background-image: 
            radial-gradient(circle at 10% 20%, rgba(59, 130, 246, 0.08) 0%, transparent 40%),
            radial-gradient(circle at 90% 80%, rgba(16, 185, 129, 0.05) 0%, transparent 45%) !important;
          background-attachment: fixed;
          min-height: 100vh;
        }
       useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        const stored = localStorage.getItem(`travel_notes_${currentUser.uid}`);
        if (stored) setSavedExperiences(JSON.parse(stored));

        // ── Firestore Tally ──────────────────────────
        const userRef = doc(db, 'users', currentUser.uid);
        const snap = await getDoc(userRef);

        if (!snap.exists()) {
          // First time — new registration
          await setDoc(userRef, {
            email: currentUser.email,
            displayName: currentUser.displayName || '',
            createdAt: serverTimestamp(),
            loginCount: 1,
            lastLogin: serverTimestamp(),
          });
          await setDoc(doc(db, 'stats', 'global'), {
            totalRegistrations: increment(1),
            totalLogins: increment(1),
          }, { merge: true });
        } else {
          // Returning user — just log login
          await setDoc(userRef, {
            loginCount: increment(1),
            lastLogin: serverTimestamp(),
          }, { merge: true });
          await setDoc(doc(db, 'stats', 'global'), {
            totalLogins: increment(1),
          }, { merge: true });
        }
      } else {
        setSavedExperiences([]);
      }
    });
    return () => unsubscribe();
  }, []);
        if (stored) setSavedExperiences(JSON.parse(stored));
      } else {
        setSavedExperiences([]);
      }
    });
    return () => unsubscribe();
  }, []);

  // Authentication Handlers
  const handleLogin = async () => {
    try {
      await signInWithPopup(auth, provider);
    } catch (err) {
      console.error("Login failed", err);
    }
    const handleLogout = async () => {
    await signOut(auth);
    setSelectedPlace(null);
    setWeatherData(null);
  };

  const handleRegister = async () => {
    setAuthError('');
    try {
      await createUserWithEmailAndPassword(auth, email, password);
      setAuthMode(null);
    } catch (err) {
      setAuthError(err.message);
    }
  };

  const handleEmailLogin = async () => {
    setAuthError('');
    try {
      await signInWithEmailAndPassword(auth, email, password);
      setAuthMode(null);
    } catch (err) {
      setAuthError(err.message);
    }
  };
  };

  const handleLogout = async () => {
    await signOut(auth);
    setSelectedPlace(null);
    setWeatherData(null);
  };

  // Dynamic Calculation Matrix Engine
  const generateGlobalRecommendations = (lat, currentTemp, condition) => {
    const isNorthernHemisphere = lat >= 0;
    
    let peakMonths = [];
    if (Math.abs(lat) < 23.5) {
      peakMonths = ["November", "December", "January", "February"];
    } else if (isNorthernHemisphere) {
      peakMonths = ["May", "June", "September", "October"];
    } else {
      peakMonths = ["November", "December", "March", "April"];
    }
    setBestMonths(peakMonths);

    const baseline = Math.abs(lat) < 23.5 ? 28 : (isNorthernHemisphere ? 15 : 12);
    const mockCurve = [
      { month: "Jan", temp: Math.round(baseline - (isNorthernHemisphere ? 10 : -8)) },
      { month: "Mar", temp: Math.round(baseline - (isNorthernHemisphere ? 3 : -3)) },
      { month: "May", temp: Math.round(baseline + (isNorthernHemisphere ? 8 : -8)) },
      { month: "Jul", temp: Math.round(baseline + (isNorthernHemisphere ? 12 : -12)) },
      { month: "Sep", temp: Math.round(baseline + (isNorthernHemisphere ? 5 : -5)) },
      { month: "Nov", temp: Math.round(baseline - (isNorthernHemisphere ? 5 : -8)) }
    ];
    setHistoricalClimate(mockCurve);

    let items = ["Passport & Vitals", "Universal power adapter", "Comfortable walking shoes"];
    if (currentTemp > 24) {
      items.push("Sunscreen (SPF 50)", "Polarized sunglasses", "Light linen layers", "Swimwear");
    } else if (currentTemp >= 12 && currentTemp <= 24) {
      items.push("Versatile mid-layers", "Denim jacket", "Compact windbreaker");
    } else {
      items.push("Heavy thermal parka", "Tech gloves & beanie", "Insulated waterproof boots");
    }

    if (/rain|drizzle|thunderstorm/i.test(condition)) {
      items.push("Waterproof umbrella", "Rain shell outer jacket");
    }
    setPackingList(items);

    if (currentTemp > 23 && !interests.includes("Tropical Beach / Sun")) {
      setInterests(prev => [...prev, "Tropical Beach / Sun"]);
    } else if (currentTemp <= 11 && !interests.includes("Winter / Alpine Sightseeing")) {
      setInterests(prev => [...prev, "Winter / Alpine Sightseeing"]);
    }
  };

  const handleGlobalSearch = async (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    setLoading(true);
    setErrorMessage('');
    
    try {
      const geoUrl = `https://api.openweathermap.org/geo/1.0/direct?q=${encodeURIComponent(searchQuery)}&limit=1&appid=${API_KEY}`;
      const geoResponse = await fetch(geoUrl);
      const geoData = await geoResponse.json();

      if (!geoData || geoData.length === 0) {
        throw new Error("Destination could not be identified globally. Check spelling!");
      }

      const location = geoData[0];
      const weatherUrl = `https://api.openweathermap.org/data/2.5/weather?lat=${location.lat}&lon=${location.lon}&appid=${API_KEY}&units=metric`;
      const weatherResponse = await fetch(weatherUrl);
      const weather = await weatherResponse.json();

      setSelectedPlace({ city: location.name, country: location.country, lat: location.lat, lon: location.lon });
      setWeatherData({
        temp: Math.round(weather.main.temp),
        humidity: weather.main.humidity,
        wind: weather.wind.speed,
        condition: weather.weather[0].main,
        desc: weather.weather[0].description
      });

      generateGlobalRecommendations(location.lat, weather.main.temp, weather.weather[0].main);
      setSearchQuery('');
    } catch (err) {
      setErrorMessage(err.message || "Network error linking to climate core.");
    } finally {
      setLoading(false);
    }
  };

  const saveExperienceLog = () => {
    if (!journalNote.trim() || !user) return;
    const newLog = {
      id: Date.now(),
      destination: `${selectedPlace.city}, ${selectedPlace.country}`,
      note: journalNote,
      date: new Date().toLocaleDateString()
    };
    const updatedLogs = [newLog, ...savedExperiences];
    setSavedExperiences(updatedLogs);
    localStorage.setItem(`travel_notes_${user.uid}`, JSON.stringify(updatedLogs));
    setJournalNote('');
  };

  // Inline CSS Styles Matrix
  const styles = {
    container: { maxWidth: '1240px', margin: '0 auto', padding: '2.5rem 1.5rem' },
    header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1.5rem', marginBottom: '3rem', paddingBottom: '1.5rem', borderBottom: '1px solid rgba(255,255,255,0.08)' },
    brandTitle: { fontSize: '2.25rem', fontWeight: 800, margin: 0, letterSpacing: '-0.03em', background: 'linear-gradient(135deg, #ffffff 30%, #94a3b8 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', display: 'flex', alignItems: 'center', gap: '0.75rem' },
    brandSub: { color: '#94a3b8', margin: '0.5rem 0 0 0', fontSize: '1rem', maxWidth: '600px', lineHeight: 1.5 },
    authBtn: { display: 'inline-flex', alignItems: 'center', gap: '0.5rem', padding: '0.75rem 1.25rem', fontWeight: 600, fontSize: '0.9rem', borderRadius: '10px', cursor: 'pointer', border: '1px solid rgba(255,255,255,0.08)', background: 'linear-gradient(135deg, #3b82f6, #1d4ed8)', color: 'white', boxShadow: '0 4px 14px rgba(37, 99, 235, 0.3)' },
    searchBox: { maxWidth: '700px', marginBottom: '3.5rem' },
    searchForm: { display: 'flex', background: 'rgba(15, 22, 42, 0.6)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '16px', padding: '0.5rem', boxShadow: '0 8px 32px rgba(0,0,0,0.37)', backdropFilter: 'blur(12px)' },
    searchInput: { flex: 1, background: 'transparent', border: 'none', outline: 'none', padding: '0.75rem 1rem 0.75rem 1rem', color: '#f8fafc', fontSize: '1.05rem' },
    searchBtn: { background: '#f8fafc', color: '#0b0f19', border: 'none', padding: '0 1.75rem', fontWeight: 700, borderRadius: '10px', cursor: 'pointer' },
    grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '2rem' },
    card: { background: 'rgba(22, 28, 45, 0.65)', backdropFilter: 'blur(16px)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '16px', padding: '2rem', boxShadow: '0 4px 30px rgba(0,0,0,0.2)' },
    fullSpan: { gridColumn: '1 / -1' },
    cardTitle: { fontSize: '1.1rem', color: '#94a3b8', margin: '0 0 1.5rem 0', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', display: 'flex', alignItems: 'center', gap: '0.5rem' },
    metricRow: { display: 'flex', alignItems: 'center', gap: '1rem', fontSize: '1.05rem', color: '#94a3b8', marginBottom: '1.25rem' },
    tag: { background: 'rgba(59, 130, 246, 0.12)', color: '#60a5fa', padding: '0.5rem 1rem', borderRadius: '8px', fontWeight: 600, fontSize: '0.9rem', border: '1px solid rgba(59, 130, 246, 0.25)', marginRight: '0.5rem', display: 'inline-block' },
    emptyState: { textAlign: 'center', padding: '6rem 2rem', background: 'rgba(22, 28, 45, 0.4)', border: '1px dashed rgba(255,255,255,0.08)', borderRadius: '16px', maxWidth: '600px', margin: '4rem auto 0 auto' },
    textarea: { width: '100%', minHeight: '110px', background: 'rgba(15, 22, 42, 0.4)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '10px', padding: '1rem', color: '#f8fafc', fontSize: '1rem', outline: 'none', boxSizing: 'border-box' }
  };

  return (
    <div style={styles.container}>
      {/* Header Panel */}
      <header style={styles.header}>
        <div>
          <h1 style={styles.brandTitle}><Compass size={32} color="#3b82f6" /> Global Wanderlust Planner</h1>
          <p style={styles.brandSub}>Instantly fetch geospatial climates, booking parameters, and localized smart packing rules.</p>
        </div>
        <div>
          {user ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <span style={{ color: '#94a3b8', fontSize: '0.9rem' }}>Hi, {user.displayName || "Explorer"}</span>
             <div style={{ display: 'flex', gap: '0.5rem' }}>
  <button onClick={() => setAuthMode('login')} style={styles.authBtn}>
    <LogIn size={16} /> Sign In
  </button>
  <button onClick={() => setAuthMode('register')} style={{ ...styles.authBtn, background: 'rgba(16,185,129,0.2)', boxShadow: 'none' }}>
    Create Account
  </button>
</div>
            </div>
          ) : (
            <button onClick={handleLogin} style={styles.authBtn}><LogIn size={16} /> Connect Google Profile</button>
          )}
        </div>
      </header>

      {/* Dynamic Workspace Form */}
      <section style={styles.searchBox}>
        <form onSubmit={handleGlobalSearch} style={styles.searchForm}>
          <input 
            type="text" 
            placeholder="Type any city or territory across the world... (e.g. Kyoto, Reykjavik, Bali)" 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={styles.searchInput}
          />
          <button type="submit" disabled={loading} style={styles.searchBtn}>
            {loading ? "Locating..." : "Explore"}
          </button>
        </form>
        {errorMessage && <p style={{ color: '#f43f5e', fontSize: '0.9rem', marginTop: '0.75rem' }}>⚠️ {errorMessage}</p>}
      </section>

      {/* Primary Dashboard Modules */}
      {selectedPlace && weatherData ? (
        <main style={styles.grid}>
          
          {/* Card 1: Live Meteorology */}
          <div style={styles.card}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
              <h2 style={{ fontSize: '1.6rem', margin: 0 }}>{selectedPlace.city}, {selectedPlace.country}</h2>
              <span style={{ fontSize: '0.8rem', background: 'rgba(255,255,255,0.05)', padding: '0.35rem 0.65rem', borderRadius: '30px', color: '#94a3b8', fontFamily: 'monospace' }}>Lat: {selectedPlace.lat.toFixed(1)}°</span>
            </div>
            <hr style={{ border: 0, height: '1px', background: 'rgba(255,255,255,0.08)', margin: '1.5rem 0' }} />
            <h3 style={styles.cardTitle}>Current Conditions</h3>
            <div>
              <div style={styles.metricRow}><Thermometer color="#f59e0b" /> Temperature: <strong style={{ color: '#fff', marginLeft: 'auto' }}>{weatherData.temp}°C</strong></div>
              <div style={styles.metricRow}><Umbrella color="#3b82f6" /> Sky Matrix: <strong style={{ color: '#fff', marginLeft: 'auto', textTransform: 'capitalize' }}>{weatherData.desc}</strong></div>
              <div style={styles.metricRow}><Droplets color="#10b981" /> Humidity: <strong style={{ color: '#fff', marginLeft: 'auto' }}>{weatherData.humidity}%</strong></div>
              <div style={styles.metricRow}><Wind color="#fff" /> Wind Drift: <strong style={{ color: '#fff', marginLeft: 'auto' }}>{weatherData.wind} m/s</strong></div>
            </div>
          </div>

          {/* Card 2: Peak Target Windows */}
          <div style={styles.card}>
            <h3 style={styles.cardTitle}><Calendar size={18} color="#3b82f6" /> Recommended Target Window</h3>
            <p style={{ color: '#94a3b8', fontSize: '0.95rem', lineHeight: 1.5 }}>Climate optimization algorithms indicate maximum visual clarity during:</p>
            <div style={{ margin: '1.5rem 0' }}>
              {bestMonths.map((m, i) => <span key={i} style={styles.tag}>{m}</span>)}
            </div>
            <div style={{ display: 'flex', gap: '0.5rem', background: 'rgba(245,158,11,0.05)', padding: '1rem', borderRadius: '8px', borderLeft: '3px solid #f59e0b', fontSize: '0.85rem', color: '#94a3b8' }}>
              <Star size={16} color="#f59e0b" style={{ flexShrink: 0 }} />
              <span>Perfect sky visibility factors, localized seasonal festival breaks, and standard temperature security averages.</span>
            </div>
          </div>

          {/* Card 3: Intelligent Checklist */}
          <div style={styles.card}>
            <h3 style={styles.cardTitle}><Umbrella size={18} color="#10b981" /> Gear Selection Assistant</h3>
            <p style={{ color: '#94a3b8', fontSize: '0.85rem', margin: '-0.5rem 0 1rem 0' }}>Compiled for a local state metric of <strong>{weatherData.temp}°C</strong>:</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {packingList.map((item, idx) => (
                <label key={idx} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: '#94a3b8', cursor: 'pointer', fontSize: '0.95rem' }}>
                  <input type="checkbox" style={{ accentColor: '#10b981', width: '16px', height: '16px' }} />
                  {item}
                </label>
              ))}
            </div>
          </div>

          {/* Card 4: Historical Climate Graphics */}
          <div style={{ ...styles.card, ...styles.fullSpan }}>
            <h3 style={styles.cardTitle}>Geospatial Temperature Curve Calculations Across the Year (°C)</h3>
            <div style={{ width: '100%', height: 220, marginTop: '1.5rem' }}>
              <ResponsiveContainer>
                <LineChart data={historicalClimate} margin={{ top: 5, right: 20, left: -25, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="month" stroke="#64748b" tick={{ fontSize: 12 }} />
                  <YAxis stroke="#64748b" tick={{ fontSize: 12 }} />
                  <Tooltip contentStyle={{ background: '#1e293b', borderColor: 'rgba(255,255,255,0.1)', color: '#fff' }} />
                  <Line type="monotone" dataKey="temp" stroke="#3b82f6" strokeWidth={3} dot={{ r: 4, fill: '#3b82f6' }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Card 5: Travel Experience Vault */}
          <div style={{ ...styles.card, ...styles.fullSpan }}>
            <h3 style={styles.cardTitle}><Save size={18} color="#3b82f6" /> Trip Records Experience Log</h3>
            {user ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                <textarea 
                  placeholder={`Log custom vacation notes or bucket-list items for ${selectedPlace.city} here...`}
                  value={journalNote}
                  onChange={(e) => setJournalNote(e.target.value)}
                  style={styles.textarea}
                />
                <button onClick={saveExperienceLog} style={{ ...styles.authBtn, alignSelf: 'flex-start', background: 'rgba(255,255,255,0.08)' }}><Save size={14} /> Commit Entry to Database</button>
                
                {savedExperiences.length > 0 && (
                  <div style={{ marginTop: '1rem' }}>
                    <h4 style={{ color: '#94a3b8', margin: '0 0 0.75rem 0', fontSize: '0.95rem' }}>Historical Vault Feed:</h4>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', maxHeight: '200px', overflowY: 'auto' }}>
                      {savedExperiences.map((log) => (
                        <div key={log.id} style={{ padding: '1rem', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '8px' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '0.25rem' }}><strong>{log.destination}</strong> <span style={{ color: '#64748b' }}>{log.date}</span></div>
                          <p style={{ margin: 0, fontSize: '0.95rem', color: '#94a3b8', lineHeight: 1.4 }}>{log.note}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div style={{ textAlign: 'center', padding: '2rem', border: '1px dashed rgba(255,255,255,0.1)', borderRadius: '8px', color: '#94a3b8', fontSize: '0.95rem' }}>
                🔒 Google Cloud identity handshake required. Connect your account at the top header to unlock your travel profile storage diary logs.
              </div>
            )}
          </div>

        </main>
      ) : (
        <div style={styles.emptyState}>
          <Compass size={48} color="#64748b" style={{ marginBottom: '1rem', opacity: 0.7 }} />
          <h2 style={{ fontSize: '1.5rem', margin: '0 0 0.5rem 0' }}>Ready to Map Data?</h2>
          <p style={{ color: '#94a3b8', margin: 0, fontSize: '0.95rem', lineHeight: 1.5 }}>Search any destination worldwide to generate weather curves, dynamic packing lists, and custom tracking insights instantly.</p>
        </div>
      )}
{authMode && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div style={{ background: '#161c2d', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '16px', padding: '2rem', width: '360px' }}>
            <h3 style={{ color: '#fff', margin: '0 0 1.5rem 0' }}>
              {authMode === 'login' ? 'Sign In' : 'Create Account'}
            </h3>
            <input type="email" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)}
              style={{ ...styles.searchInput, border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', width: '100%', marginBottom: '0.75rem', boxSizing: 'border-box' }} />
            <input type="password" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)}
              style={{ ...styles.searchInput, border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', width: '100%', marginBottom: '1rem', boxSizing: 'border-box' }} />
            {authError && <p style={{ color: '#f43f5e', fontSize: '0.85rem', marginBottom: '1rem' }}>{authError}</p>}
            <button onClick={authMode === 'login' ? handleEmailLogin : handleRegister} style={{ ...styles.authBtn, width: '100%', justifyContent: 'center' }}>
              {authMode === 'login' ? 'Sign In' : 'Register'}
            </button>
            <button onClick={handleLogin} style={{ ...styles.authBtn, width: '100%', justifyContent: 'center', marginTop: '0.5rem', background: 'rgba(255,255,255,0.05)' }}>
              <LogIn size={16} /> Continue with Google
            </button>
            <button onClick={() => setAuthMode(null)} style={{ background: 'none', border: 'none', color: '#64748b', cursor: 'pointer', marginTop: '1rem', fontSize: '0.85rem' }}>
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
    