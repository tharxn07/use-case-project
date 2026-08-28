async function test() {
  try {
    const health = await (await fetch('http://127.0.0.1:5000/api/health')).json();
    console.log('✅ Health:', health.status, '| DB:', health.database);
    
    const docs = await (await fetch('http://127.0.0.1:5000/api/documents')).json();
    console.log('✅ Documents count:', docs.length);
    
    const search = await (await fetch('http://127.0.0.1:5000/api/ai/semantic-search', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query: 'deployment rollback' })
    })).json();
    console.log('✅ Semantic search results:', search.results.length, '| Top:', search.results[0]?.title);

    const rag = await (await fetch('http://127.0.0.1:5000/api/ai/ask', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question: 'How do I roll back a failed deployment?' })
    })).json();
    console.log('✅ RAG Citations:', rag.citations?.length, '| Top Citation:', rag.citations[0]?.title);

    const auth = await (await fetch('http://127.0.0.1:5000/api/auth/demo-switch', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ targetRole: 'admin' })
    })).json();
    console.log('✅ Auth Switch:', auth.name, '| Role:', auth.role, '| Token generated:', !!auth.token);
  } catch (err) {
    console.error('❌ Test failed:', err);
  }
}

test();
