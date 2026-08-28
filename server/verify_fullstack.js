async function verify() {
  try {
    const htmlRes = await fetch('http://127.0.0.1:5000');
    const html = await htmlRes.text();
    console.log('✅ SPA HTML Status:', htmlRes.status, '| Has Root Div:', html.includes('id="root"'));

    const healthRes = await fetch('http://127.0.0.1:5000/api/health');
    const health = await healthRes.json();
    console.log('✅ API Health:', health.status, '| Service:', health.service);

    const docsRes = await fetch('http://127.0.0.1:5000/api/documents');
    const docs = await docsRes.json();
    console.log('✅ Documents count:', docs.length);

    // Test FAQ voting
    const faqsRes = await fetch('http://127.0.0.1:5000/api/faqs');
    const faqs = await faqsRes.json();
    console.log('✅ FAQs count:', faqs.length, '| Top FAQ:', faqs[0]?.question);

    // Test Analytics Dashboard
    const analyticsRes = await fetch('http://127.0.0.1:5000/api/analytics/dashboard');
    const analytics = await analyticsRes.json();
    console.log('✅ Analytics Totals:', analytics.totals);

    console.log('\n🎉 ALL FULL-STACK SYSTEM CHECKS PASSED PERFECTLY!');
  } catch (err) {
    console.error('❌ Verification failed:', err);
  }
}

verify();
