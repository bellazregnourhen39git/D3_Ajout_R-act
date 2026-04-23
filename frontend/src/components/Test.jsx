export default function Test() {
  return (
    <div style={{ padding: '40px', textAlign: 'center', fontFamily: 'Arial' }}>
      <h1 style={{ color: '#0284c7', marginBottom: '20px' }}>✅ React fonctionne!</h1>
      <p style={{ color: '#666', fontSize: '16px' }}>
        Si vous voyez ce message, React et Vite tournent correctement.
      </p>
      <div style={{ marginTop: '30px', padding: '20px', backgroundColor: '#f0f4f8', borderRadius: '8px' }}>
        <h2>Prochaines étapes:</h2>
        <ol style={{ textAlign: 'left', display: 'inline-block' }}>
          <li>Vérifiez les erreurs dans la console (F12)</li>
          <li>Vérifiez que Django tourne sur http://127.0.0.1:8000</li>
          <li>Vérifiez que CORS est configuré</li>
          <li>Vérifiez le fichier App.jsx pour les erreurs</li>
        </ol>
      </div>
    </div>
  );
}
