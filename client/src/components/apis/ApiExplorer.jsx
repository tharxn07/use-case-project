import React, { useState } from 'react';
import { 
  Code2, 
  Send, 
  Copy, 
  Check, 
  Terminal, 
  Globe, 
  Key, 
  Layers, 
  CheckCircle2, 
  Play, 
  Loader2 
} from 'lucide-react';

export const ApiExplorer = ({ apiSpec }) => {
  if (!apiSpec || !apiSpec.endpoints || apiSpec.endpoints.length === 0) return null;

  const [activeEndpointIndex, setActiveEndpointIndex] = useState(0);
  const [selectedLanguage, setSelectedLanguage] = useState('curl'); // 'curl', 'js', 'python'
  const [copiedCode, setCopiedCode] = useState(false);
  const [executing, setExecuting] = useState(false);
  const [testResponse, setTestResponse] = useState(null);

  const endpoint = apiSpec.endpoints[activeEndpointIndex] || apiSpec.endpoints[0];

  const methodColors = {
    GET: 'bg-emerald-100 text-emerald-800 border-emerald-300 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800',
    POST: 'bg-blue-100 text-blue-800 border-blue-300 dark:bg-blue-950/60 dark:text-blue-300 dark:border-blue-800',
    PUT: 'bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800',
    DELETE: 'bg-rose-100 text-rose-800 border-rose-300 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800'
  };

  // Generate code snippet according to language
  const generateSnippet = (lang) => {
    const fullUrl = `${apiSpec.baseUrl || 'https://api.enterprise.internal/v1'}${endpoint.path}`;
    const headers = endpoint.headers || [];
    const body = endpoint.sampleRequest ? JSON.stringify(endpoint.sampleRequest, null, 2) : '';

    if (lang === 'curl') {
      let code = `curl -X ${endpoint.method} "${fullUrl}" \\\n`;
      headers.forEach(h => {
        code += `  -H "${h.key}: ${h.value}" \\\n`;
      });
      if (endpoint.method !== 'GET' && body) {
        code += `  -d '${body.replace(/\n/g, '\n  ')}'`;
      }
      return code.replace(/ \\\n$/, '');
    } else if (lang === 'js') {
      let headersObj = {};
      headers.forEach(h => { headersObj[h.key] = h.value; });
      return `const response = await fetch("${fullUrl}", {
  method: "${endpoint.method}",
  headers: ${JSON.stringify(headersObj, null, 4)}${endpoint.method !== 'GET' && body ? `,\n  body: JSON.stringify(${JSON.stringify(endpoint.sampleRequest, null, 4)})` : ''}
});
const data = await response.json();
console.log(data);`;
    } else if (lang === 'python') {
      let headersObj = {};
      headers.forEach(h => { headersObj[h.key] = h.value; });
      return `import requests

url = "${fullUrl}"
headers = ${JSON.stringify(headersObj, null, 4)}
${endpoint.method !== 'GET' && body ? `payload = ${JSON.stringify(endpoint.sampleRequest, null, 4)}\n\nresponse = requests.${endpoint.method.toLowerCase()}(url, json=payload, headers=headers)` : `\nresponse = requests.${endpoint.method.toLowerCase()}(url, headers=headers)`}

print(response.status_code)
print(response.json())`;
    }
    return '';
  };

  const handleTestRequest = () => {
    setExecuting(true);
    setTestResponse(null);
    setTimeout(() => {
      setTestResponse({
        status: 200,
        statusText: 'OK',
        latencyMs: Math.floor(Math.random() * 45) + 35,
        timestamp: new Date().toISOString(),
        data: endpoint.sampleResponse || { status: 'success', message: 'Request executed successfully' }
      });
      setExecuting(false);
    }, 600);
  };

  const copySnippet = () => {
    navigator.clipboard.writeText(generateSnippet(selectedLanguage));
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  return (
    <div className="space-y-6">
      
      {/* API Header & Overview */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h3 className="font-bold text-base text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <Code2 className="w-5 h-5 text-purple-600 dark:text-purple-400" />
            <span>Interactive OpenAPI Reference & Playground</span>
          </h3>
          <p className="text-xs text-slate-500 font-mono mt-0.5">
            Base URL: <span className="text-slate-800 dark:text-slate-200 font-semibold">{apiSpec.baseUrl}</span> • Auth: <span className="text-brand-600 dark:text-brand-400">{apiSpec.authType || 'Bearer JWT'}</span>
          </p>
        </div>
      </div>

      {/* Endpoint Tabs / Method Pills */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {apiSpec.endpoints.map((ep, idx) => {
          const isActive = idx === activeEndpointIndex;
          return (
            <button
              key={idx}
              onClick={() => {
                setActiveEndpointIndex(idx);
                setTestResponse(null);
              }}
              className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium border transition-all flex-shrink-0 ${
                isActive
                  ? 'bg-purple-50 dark:bg-purple-950/50 border-purple-300 dark:border-purple-800 text-purple-900 dark:text-purple-200 shadow-xs'
                  : 'bg-slate-50 dark:bg-slate-850 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-100'
              }`}
            >
              <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded font-mono border ${methodColors[ep.method]}`}>
                {ep.method}
              </span>
              <span className="font-mono">{ep.path}</span>
            </button>
          );
        })}
      </div>

      {/* Active Endpoint Detail Card */}
      <div className="p-5 rounded-xl bg-slate-50/70 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className={`text-xs font-bold px-2 py-1 rounded-md font-mono border ${methodColors[endpoint.method]}`}>
              {endpoint.method}
            </span>
            <span className="font-mono text-sm font-semibold text-slate-900 dark:text-slate-100">
              {endpoint.path}
            </span>
          </div>

          <button
            onClick={handleTestRequest}
            disabled={executing}
            className="flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold rounded-lg bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white shadow-xs transition-colors"
          >
            {executing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Play className="w-3.5 h-3.5 fill-current" />}
            <span>Try Endpoint</span>
          </button>
        </div>

        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
          {endpoint.description}
        </p>

        {/* Parameters & Headers Table */}
        {endpoint.parameters && endpoint.parameters.length > 0 && (
          <div className="space-y-2 pt-2">
            <h5 className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
              Request Parameters
            </h5>
            <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-800">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 font-semibold">
                  <tr>
                    <th className="p-2">Name</th>
                    <th className="p-2">Type</th>
                    <th className="p-2">In</th>
                    <th className="p-2">Required</th>
                    <th className="p-2">Description</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {endpoint.parameters.map((p, pIdx) => (
                    <tr key={pIdx} className="bg-white dark:bg-slate-900">
                      <td className="p-2 font-mono font-semibold text-purple-600 dark:text-purple-400">{p.name}</td>
                      <td className="p-2 font-mono text-slate-500">{p.type}</td>
                      <td className="p-2 font-mono text-slate-500">{p.in || 'body'}</td>
                      <td className="p-2">
                        {p.required ? (
                          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300">
                            Required
                          </span>
                        ) : (
                          <span className="text-[10px] text-slate-400">Optional</span>
                        )}
                      </td>
                      <td className="p-2 text-slate-600 dark:text-slate-300">{p.description}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Code Snippet Generator */}
        <div className="space-y-2 pt-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1 bg-slate-200 dark:bg-slate-800 p-0.5 rounded-lg text-xs">
              {['curl', 'js', 'python'].map((lang) => (
                <button
                  key={lang}
                  onClick={() => setSelectedLanguage(lang)}
                  className={`px-2.5 py-1 rounded-md font-medium capitalize transition-colors ${
                    selectedLanguage === lang
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                      : 'text-slate-500 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  {lang === 'js' ? 'JavaScript' : lang === 'curl' ? 'cURL' : 'Python'}
                </button>
              ))}
            </div>

            <button
              onClick={copySnippet}
              className="flex items-center gap-1 text-xs text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
            >
              {copiedCode ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedCode ? 'Copied' : 'Copy Code'}</span>
            </button>
          </div>

          <pre className="p-3.5 rounded-xl bg-slate-900 text-slate-100 font-mono text-xs overflow-x-auto border border-slate-800">
            <code>{generateSnippet(selectedLanguage)}</code>
          </pre>
        </div>

        {/* Live Test Response Viewer */}
        {testResponse && (
          <div className="space-y-2 pt-3 border-t border-slate-200 dark:border-slate-800 animate-in fade-in duration-150">
            <div className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <span className="font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 font-mono">
                  {testResponse.status} {testResponse.statusText}
                </span>
                <span className="text-slate-500 font-mono">
                  Latency: <strong>{testResponse.latencyMs}ms</strong>
                </span>
              </div>
              <span className="text-[11px] text-slate-400 font-mono">
                {testResponse.timestamp}
              </span>
            </div>

            <pre className="p-3.5 rounded-xl bg-slate-900 text-emerald-400 font-mono text-xs overflow-x-auto border border-slate-800 max-h-60">
              <code>{JSON.stringify(testResponse.data, null, 2)}</code>
            </pre>
          </div>
        )}

      </div>

    </div>
  );
};
