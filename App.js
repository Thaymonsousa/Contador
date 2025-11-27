import './App.css';
import React, { useState } from 'react';
import Counter from './components/Counter';
import GitHubRepos from './components/GitHubRepos';

function App() {
  const [page, setPage] = useState("counter");

  return (
    <div className='App'>
      <h1>Meu primeiro React</h1>

      <div style={{ marginBottom: 20 }}>
        <button onClick={() => setPage('counter')} style={{ marginRight: 8 }}>Página do contador</button>
        <button onClick={() => setPage('github')}>Página do GitHub</button>
      </div>

      {/* Página 1 - Contador */}
      {page === "counter" && (
        <>
          <h2>Contador</h2>
          <Counter />
        </>
      )}

      {/* Página 2 - Buscar repositórios */}
      {page === "github" && (
        <GitHubRepos/>
      )}
    </div>
  )
}

export default App;
