import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

// Composant Dashboard simple
function Dashboard() {
  const navigate = useNavigate();
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchId, setSearchId] = useState('');
  const [filterDate, setFilterDate] = useState('');
  const [filterGender, setFilterGender] = useState('');

  useEffect(() => {
    loadPatients();
  }, []);

  const loadPatients = async () => {
    try {
      const token = localStorage.getItem('access_token');
      if (!token) {
        localStorage.removeItem('access_token');
        window.location.reload();
        return;
      }
      const response = await fetch('/api/patients/', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.status === 401) {
        // Token expired - force re-login
        localStorage.removeItem('access_token');
        window.location.reload();
        return;
      }
      if (!response.ok) {
        throw new Error(`Erreur API: ${response.status}`);
      }
      const data = await response.json();
      setPatients(Array.isArray(data) ? data : data.results || []);
    } catch (err) {
      console.error('Erreur chargement patients:', err);
    } finally {
      setLoading(false);
    }
  };

  // Extraire le nom au format FHIR ou simple
  const getPatientName = (patient) => {
    // Format FHIR: name = [{ family: "X", given: ["Y"] }]
    if (patient.name && Array.isArray(patient.name) && patient.name.length > 0) {
      const nameObj = patient.name[0];
      const given = Array.isArray(nameObj.given) ? nameObj.given.join(' ') : (nameObj.given || '');
      return `${given} ${nameObj.family || ''}`.trim();
    }
    // Format simple: given_name, family_name
    return `${patient.given_name || ''} ${patient.family_name || ''}`.trim() || 'Nom manquant';
  };

  // Calculer l'âge
  const calculateAge = (birthDate) => {
    const today = new Date();
    const birth = new Date(birthDate);
    let age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
      age--;
    }
    return age;
  };

  // Filtrer les patients
  const filteredPatients = patients.filter(p => {
    const matchId = searchId === '' || p.id.toString().includes(searchId);
    const matchGender = filterGender === '' || p.gender === filterGender;
    const matchDate = filterDate === '' || (p.birth_date && p.birth_date === filterDate);
    return matchId && matchGender && matchDate;
  });

  const handleLogout = () => {
    localStorage.removeItem('access_token');
    window.location.reload();
  };

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', background: '#f5f5f5' }}>
      <div style={{ textAlign: 'center' }}>
        <div style={{ fontSize: '40px', marginBottom: '10px' }}>⏳</div>
        <p style={{ color: '#0284c7', fontSize: '16px', fontWeight: 'bold' }}>Chargement des données...</p>
      </div>
    </div>
  );

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)' }}>
      {/* Header avec gradient */}
      <div style={{
        background: 'linear-gradient(135deg, #0284c7 0%, #0369a1 100%)',
        color: 'white',
        padding: '40px 20px',
        boxShadow: '0 4px 20px rgba(2, 132, 199, 0.2)',
        marginBottom: '40px'
      }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1 style={{ margin: '0 0 5px 0', fontSize: '32px', fontWeight: 'bold' }}>🏥 FHIR Medical Dashboard</h1>
            <p style={{ margin: 0, fontSize: '14px', opacity: 0.9 }}>Gestion professionnelle des patients au format FHIR</p>
          </div>
          <button onClick={handleLogout} style={{
            padding: '12px 24px',
            background: '#ff5252',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            cursor: 'pointer',
            fontWeight: 'bold',
            fontSize: '14px',
            transition: 'transform 0.2s',
            boxShadow: '0 4px 12px rgba(255, 82, 82, 0.3)'
          }}
            onMouseEnter={(e) => e.target.style.transform = 'scale(1.05)'}
            onMouseLeave={(e) => e.target.style.transform = 'scale(1)'}
          >
            Déconnexion
          </button>
        </div>
      </div>

      {/* Contenu principal */}
      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 20px 40px' }}>
        {/* Section titre avec stats */}
        <div style={{ marginBottom: '40px' }}>
          <h2 style={{ color: '#333', fontSize: '24px', marginBottom: '15px', fontWeight: 'bold' }}>
            Patients ({filteredPatients.length})
          </h2>
          <div style={{
            background: 'white',
            padding: '15px 20px',
            borderRadius: '8px',
            boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
            fontSize: '14px',
            color: '#666',
            marginBottom: '20px'
          }}>
            📋 Total: <strong>{patients.length}</strong> | 👨 Hommes: <strong>{patients.filter(p => p.gender === 'male').length}</strong> | 👩 Femmes: <strong>{patients.filter(p => p.gender === 'female').length}</strong>
          </div>

          {/* Barre de filtres */}
          <div style={{
            background: 'white',
            padding: '20px',
            borderRadius: '8px',
            boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '15px'
          }}>
            {/* Filtre par ID */}
            <div>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold', color: '#333', fontSize: '13px' }}>
                🔍 Rechercher par ID
              </label>
              <input
                type="text"
                placeholder="Ex: 1, 2, 3..."
                value={searchId}
                onChange={(e) => setSearchId(e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px',
                  border: '2px solid #e0e0e0',
                  borderRadius: '6px',
                  fontSize: '14px',
                  boxSizing: 'border-box',
                  transition: 'border-color 0.3s'
                }}
                onFocus={(e) => e.target.style.borderColor = '#0284c7'}
                onBlur={(e) => e.target.style.borderColor = '#e0e0e0'}
              />
            </div>

            {/* Filtre par genre */}
            <div>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold', color: '#333', fontSize: '13px' }}>
                ⚧️ Filtre par genre
              </label>
              <select
                value={filterGender}
                onChange={(e) => setFilterGender(e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px',
                  border: '2px solid #e0e0e0',
                  borderRadius: '6px',
                  fontSize: '14px',
                  boxSizing: 'border-box',
                  cursor: 'pointer'
                }}
              >
                <option value="">Tous les genres</option>
                <option value="male">👨 Hommes</option>
                <option value="female">👩 Femmes</option>
              </select>
            </div>

            {/* Filtre par date */}
            <div>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold', color: '#333', fontSize: '13px' }}>
                📅 Filtre par date de naissance
              </label>
              <input
                type="date"
                value={filterDate}
                onChange={(e) => setFilterDate(e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px',
                  border: '2px solid #e0e0e0',
                  borderRadius: '6px',
                  fontSize: '14px',
                  boxSizing: 'border-box',
                  cursor: 'pointer'
                }}
              />
            </div>

            {/* Bouton reset */}
            <div style={{ display: 'flex', alignItems: 'flex-end' }}>
              <button
                onClick={() => {
                  setSearchId('');
                  setFilterGender('');
                  setFilterDate('');
                }}
                style={{
                  width: '100%',
                  padding: '10px',
                  background: '#9e9e9e',
                  color: 'white',
                  border: 'none',
                  borderRadius: '6px',
                  fontSize: '14px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  transition: 'background 0.2s'
                }}
                onMouseEnter={(e) => e.target.style.background = '#757575'}
                onMouseLeave={(e) => e.target.style.background = '#9e9e9e'}
              >
                🔄 Réinitialiser
              </button>
            </div>
          </div>
        </div>

        {/* Grille de patients */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '25px' }}>
          {filteredPatients.map((p, index) => {
            const birthDate = p.birth_date || p.birthDate;
            const age = birthDate ? calculateAge(birthDate) : 'N/A';
            const isMale = p.gender === 'male';
            
            return (
              <div
                key={p.id}
                style={{
                  background: 'white',
                  borderRadius: '12px',
                  overflow: 'hidden',
                  boxShadow: '0 4px 16px rgba(0,0,0,0.08)',
                  transition: 'all 0.3s ease',
                  borderLeft: `5px solid ${isMale ? '#0284c7' : '#e91e63'}`,
                  cursor: 'pointer',
                  transform: 'translateY(0)',
                  animation: `slideIn 0.3s ease ${index * 0.05}s both`
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-8px)';
                  e.currentTarget.style.boxShadow = '0 12px 24px rgba(0,0,0,0.12)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = '0 4px 16px rgba(0,0,0,0.08)';
                }}
              >
                {/* Header de la carte */}
                <div style={{
                  background: isMale ? 'linear-gradient(135deg, #e3f2fd 0%, #bbdefb 100%)' : 'linear-gradient(135deg, #fce4ec 0%, #f8bbd0 100%)',
                  padding: '20px',
                  borderBottom: '1px solid rgba(0,0,0,0.05)'
                }}>
                  <h3 style={{ margin: '0 0 10px 0', color: '#333', fontSize: '18px', fontWeight: 'bold' }}>
                    {getPatientName(p)}
                  </h3>
                  <span style={{
                    display: 'inline-block',
                    padding: '6px 14px',
                    background: isMale ? '#0284c7' : '#e91e63',
                    color: 'white',
                    borderRadius: '24px',
                    fontSize: '12px',
                    fontWeight: 'bold'
                  }}>
                    {isMale ? '♂ Homme' : '♀ Femme'}
                  </span>
                </div>

                {/* Contenu de la carte */}
                <div style={{ padding: '20px' }}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                    {/* Âge */}
                    <div style={{
                      background: '#f5f5f5',
                      padding: '12px',
                      borderRadius: '8px',
                      textAlign: 'center'
                    }}>
                      <div style={{ fontSize: '12px', color: '#666', marginBottom: '5px' }}>🎂 Âge</div>
                      <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#0284c7' }}>{age} ans</div>
                    </div>

                    {/* ID */}
                    <div style={{
                      background: '#f5f5f5',
                      padding: '12px',
                      borderRadius: '8px',
                      textAlign: 'center'
                    }}>
                      <div style={{ fontSize: '12px', color: '#666', marginBottom: '5px' }}>🔐 ID</div>
                      <div style={{ fontSize: '18px', fontWeight: 'bold', color: '#0284c7' }}>#{p.id}</div>
                    </div>
                  </div>

                  {/* Date de naissance */}
                  <div style={{
                    marginTop: '15px',
                    padding: '12px',
                    background: '#fffbea',
                    borderRadius: '8px',
                    borderLeft: '3px solid #ff9800',
                    fontSize: '13px'
                  }}>
                    📅 Né le <strong>{birthDate ? new Date(birthDate).toLocaleDateString('fr-FR', { year: 'numeric', month: 'long', day: 'numeric' }) : 'N/A'}</strong>
                  </div>

                  {/* Badges infos */}
                  <div style={{ marginTop: '15px', display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    <span style={{
                      padding: '4px 12px',
                      background: '#e8f5e9',
                      color: '#2e7d32',
                      borderRadius: '20px',
                      fontSize: '12px',
                      fontWeight: 'bold'
                    }}>
                      ✓ Actif
                    </span>
                    <span style={{
                      padding: '4px 12px',
                      background: '#fce4ec',
                      color: '#c2185b',
                      borderRadius: '20px',
                      fontSize: '12px',
                      fontWeight: 'bold'
                    }}>
                      📋 FHIR
                    </span>
                  </div>
                </div>

                {/* Footer de la carte */}
                <div
                  onClick={() => navigate(`/patients/${p.id}`)}
                  style={{
                    padding: '12px 20px',
                    background: '#e3f2fd',
                    borderTop: '1px solid rgba(0,0,0,0.05)',
                    textAlign: 'center',
                    fontSize: '13px',
                    fontWeight: 'bold',
                    color: '#0284c7',
                    cursor: 'pointer',
                    transition: 'background 0.2s'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.background = '#bbdefb'}
                  onMouseLeave={(e) => e.currentTarget.style.background = '#e3f2fd'}
                >
                  👁️ Voir les détails →
                </div>
              </div>
            );
          })}
        </div>

        {/* Message quand aucun résultat */}
        {filteredPatients.length === 0 && patients.length > 0 && (
          <div style={{
            textAlign: 'center',
            padding: '60px 20px',
            color: '#999'
          }}>
            <div style={{ fontSize: '48px', marginBottom: '15px' }}>🔍</div>
            <h3 style={{ fontSize: '18px', marginBottom: '10px' }}>Aucun patient ne correspond aux filtres</h3>
            <p style={{ fontSize: '14px' }}>Essayez d'ajuster vos critères de recherche</p>
          </div>
        )}
      </div>

      {/* Animation CSS */}
      <style>{`
        @keyframes slideIn {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </div>
  );
}

export default function Login() {
  const [isAuthenticated, setIsAuthenticated] = useState(!!localStorage.getItem('access_token'));
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      console.log('Tentative de connexion avec:', username);
      const response = await fetch('/api/token/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });

      if (!response.ok) {
        throw new Error('Erreur d\'authentification');
      }

      const data = await response.json();
      console.log('Token reçu:', data.access);
      localStorage.setItem('access_token', data.access);
      setIsAuthenticated(true);
    } catch (err) {
      setError(err.message || 'Erreur de connexion');
      console.error('Erreur login:', err);
    } finally {
      setLoading(false);
    }
  };

  // Si authentifié, affiche dashboard simple
  if (isAuthenticated) {
    return <Dashboard />;
  }

  return (
    <div style={{ 
      minHeight: '100vh', 
      background: 'linear-gradient(to bottom right, #0284c7, #0c2340)',
      display: 'flex', 
      alignItems: 'center', 
      justifyContent: 'center',
      padding: '20px',
      fontFamily: 'Arial, sans-serif'
    }}>
      <div style={{ 
        maxWidth: '400px', 
        width: '100%',
        background: 'white',
        borderRadius: '12px',
        boxShadow: '0 20px 25px rgba(0,0,0,0.2)',
        padding: '40px'
      }}>
        <h1 style={{ color: '#0284c7', marginBottom: '10px', textAlign: 'center' }}>
          FHIR Medical
        </h1>
        <p style={{ color: '#666', textAlign: 'center', marginBottom: '30px' }}>
          Tableau de bord médical intelligent
        </p>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
          <div>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold', color: '#333' }}>
              Nom d'utilisateur
            </label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="admin"
              disabled={loading}
              style={{
                width: '100%',
                padding: '10px',
                border: '1px solid #ddd',
                borderRadius: '6px',
                fontSize: '14px',
                boxSizing: 'border-box'
              }}
              required
            />
          </div>

          <div>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold', color: '#333' }}>
              Mot de passe
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="admin123"
              disabled={loading}
              style={{
                width: '100%',
                padding: '10px',
                border: '1px solid #ddd',
                borderRadius: '6px',
                fontSize: '14px',
                boxSizing: 'border-box'
              }}
              required
            />
          </div>

          {error && (
            <div style={{ 
              padding: '10px', 
              background: '#fee', 
              border: '1px solid #fcc', 
              borderRadius: '6px',
              color: '#c33',
              fontSize: '14px'
            }}>
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            style={{
              padding: '12px',
              background: loading ? '#ccc' : '#0284c7',
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              fontSize: '16px',
              fontWeight: 'bold',
              cursor: loading ? 'not-allowed' : 'pointer',
              marginTop: '10px'
            }}
          >
            {loading ? 'Connexion...' : 'Se connecter'}
          </button>
        </form>

        <div style={{ 
          marginTop: '20px', 
          padding: '15px', 
          background: '#eff6fc',
          borderRadius: '6px',
          border: '1px solid #0284c7'
        }}>
          <p style={{ margin: '0 0 10px 0', fontSize: '12px', fontWeight: 'bold', color: '#0284c7' }}>
            Identifiants de démo:
          </p>
          <p style={{ margin: '5px 0', fontSize: '12px', color: '#0284c7' }}>
            Username: <code style={{ background: 'white', padding: '2px 6px', borderRadius: '3px' }}>admin</code>
          </p>
          <p style={{ margin: '5px 0', fontSize: '12px', color: '#0284c7' }}>
            Password: <code style={{ background: 'white', padding: '2px 6px', borderRadius: '3px' }}>admin123</code>
          </p>
        </div>
      </div>
    </div>
  );
}
