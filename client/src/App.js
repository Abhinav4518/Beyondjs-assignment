import React, { useEffect, useState } from 'react';
import axios from 'axios';
import './App.css';

function App() {
  const [articles, setArticles] = useState([]);

  const fetchArticles = () => {
    axios.get('http://localhost:5000/api/articles')
      .then(res => setArticles(res.data))
      .catch(err => console.error(err));
  };

  const triggerScrape = () => {
    axios.get('http://localhost:5000/api/scrape-init')
      .then(() => {
        alert("Scraping started! Refresh in a few seconds.");
        fetchArticles();
      });
  };

  useEffect(fetchArticles, []);

  return (
    <div style={{ padding: '20px', fontFamily: 'Arial' }}>
      <h1>BeyondChats Blog Dashboard</h1>
      <button onClick={triggerScrape} style={{ padding: '10px 20px', marginBottom: '20px' }}>
        Scrape New Articles
      </button>

      {articles.map(article => (
        <div key={article.id} style={{ border: '1px solid #ddd', padding: '20px', marginBottom: '20px', borderRadius: '8px' }}>
          <h2>{article.title}</h2>
          <div style={{ display: 'flex', gap: '20px' }}>
            
            {}
            <div style={{ flex: 1 }}>
              <h3>Original</h3>
              <p style={{ color: '#555' }}>{article.content.substring(0, 300)}...</p>
              <a href={article.original_url} target="_blank" rel="noreferrer">Read Source</a>
            </div>

            {}
            {article.updated_content ? (
              <div style={{ flex: 1, background: '#f9f9f9', padding: '15px', borderRadius: '5px' }}>
                <h3>✨ AI Enhanced</h3>
                <div dangerouslySetInnerHTML={{ __html: article.updated_content }} />
                <h4>References:</h4>
                <ul>
                  {JSON.parse(article.reference_links || '[]').map((link, i) => (
                    <li key={i}><a href={link} target="_blank" rel="noreferrer">{link}</a></li>
                  ))}
                </ul>
              </div>
            ) : (
              <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#eee' }}>
                <p>Waiting for AI processing...</p>
              </div>
            )}

          </div>
        </div>
      ))}
    </div>
  );
}

export default App;