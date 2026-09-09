import React, { useState } from 'react';
import { Bot, Sparkles, Send, X, FileText, AlertTriangle, CheckCircle2, RefreshCw, Search, BookOpen } from 'lucide-react';
import apiService from '../services/api';

export const AiAssistantModal = ({ isOpen, onClose }) => {
  const [query, setQuery] = useState('');
  const [mode, setMode] = useState('ask'); // 'ask' | 'search'
  const [loading, setLoading] = useState(false);
  const [response, setResponse] = useState(null);
  const [errorState, setErrorState] = useState(null); // 'offline' | 'error' | null

  if (!isOpen) return null;

  const handleQuery = async (e) => {
    e?.preventDefault();
    if (!query.trim() || loading) return;

    setLoading(true);
    setResponse(null);
    setErrorState(null);

    try {
      if (mode === 'ask') {
        const res = await apiService.ai.ask({ question: query.trim() });
        if (res && res.success) {
          setResponse(res);
        } else if (res && res.isAiServiceOffline) {
          setErrorState('offline');
        } else {
          setResponse(res);
        }
      } else {
        const res = await apiService.ai.search({ query: query.trim(), top_k: 4 });
        if (res && res.success) {
          setResponse(res);
        } else if (res && res.isAiServiceOffline) {
          setErrorState('offline');
        } else {
          setResponse(res);
        }
      }
    } catch (err) {
      console.warn('AI Assistant error:', err.message);
      if (err.data?.isAiServiceOffline || err.status === 502 || err.status === 503 || err.status === 504 || err.isOffline || err.message?.includes('502') || err.message?.includes('503') || err.message?.includes('504') || err.message?.includes('Failed to fetch') || err.message?.includes('offline')) {
        setErrorState('offline');
      } else {
        setErrorState('error');
      }
    } finally {
      setLoading(false);
    }
  };

  const sampleQuestions = [
    'What is the principle of strict liability in anti-doping?',
    'Are dietary supplements guaranteed 100% doping free?',
    'What are the criteria for a Therapeutic Use Exemption (TUE)?',
    'Is Pseudoephedrine prohibited in competition?'
  ];

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-xl w-full p-5 sm:p-6 space-y-4 shadow-2xl relative animate-fade-in flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center space-x-2.5">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-600 flex items-center justify-center text-slate-950 shadow-lg shadow-emerald-500/20">
              <Bot className="w-5 h-5 stroke-[2.5]" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="text-lg font-bold text-white font-outfit">PlayClean AI Assistant</h3>
                <span className="text-[10px] bg-emerald-950 text-emerald-400 border border-emerald-800/60 px-2 py-0.5 rounded-full font-extrabold uppercase">
                  WADA RAG
                </span>
              </div>
              <p className="text-[11px] text-slate-400">Grounded in official 2026 NADA & WADA anti-doping documents</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1 rounded-xl hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Mode Switcher */}
        <div className="grid grid-cols-2 gap-2 bg-slate-950 p-1 rounded-2xl border border-slate-800 text-xs font-bold">
          <button
            onClick={() => { setMode('ask'); setResponse(null); setErrorState(null); }}
            className={`py-2 rounded-xl transition-all flex items-center justify-center space-x-1.5 cursor-pointer ${
              mode === 'ask' ? 'bg-emerald-500 text-slate-950 shadow' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Grounded Q&A</span>
          </button>
          <button
            onClick={() => { setMode('search'); setResponse(null); setErrorState(null); }}
            className={`py-2 rounded-xl transition-all flex items-center justify-center space-x-1.5 cursor-pointer ${
              mode === 'search' ? 'bg-emerald-500 text-slate-950 shadow' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Search className="w-3.5 h-3.5" />
            <span>Document Search</span>
          </button>
        </div>

        {/* Query Input */}
        <form onSubmit={handleQuery} className="flex gap-2">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={mode === 'ask' ? "Ask any anti-doping rule or question..." : "Search official guidelines and topics..."}
            className="flex-1 bg-slate-950 border border-slate-800 rounded-2xl px-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
          />
          <button
            type="submit"
            disabled={!query.trim() || loading}
            className="bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 font-extrabold px-4 rounded-2xl text-xs flex items-center space-x-1 shadow cursor-pointer"
          >
            {loading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
          </button>
        </form>

        {/* Quick Sample Questions (when no query/response) */}
        {!response && !loading && !errorState && (
          <div className="space-y-2 py-2">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Frequently Asked Questions:</span>
            <div className="space-y-1.5">
              {sampleQuestions.map((q, idx) => (
                <button
                  key={idx}
                  onClick={() => { setQuery(q); }}
                  className="w-full text-left bg-slate-950 hover:bg-slate-800/80 border border-slate-800/80 hover:border-emerald-500/40 p-2.5 rounded-xl text-xs text-slate-300 hover:text-emerald-300 transition-all flex items-center justify-between cursor-pointer"
                >
                  <span className="truncate mr-2">{q}</span>
                  <Sparkles className="w-3 h-3 text-emerald-400 shrink-0" />
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="p-8 text-center space-y-3 bg-slate-950 rounded-2xl border border-slate-800 animate-pulse">
            <RefreshCw className="w-8 h-8 text-emerald-400 animate-spin mx-auto" />
            <div>
              <p className="text-xs font-bold text-white uppercase tracking-wider">Consulting WADA & NADA Knowledge Base</p>
              <p className="text-[11px] text-slate-400 mt-1">Retrieving verified paragraphs and grounding response...</p>
            </div>
          </div>
        )}

        {/* Offline Service State */}
        {errorState === 'offline' && (
          <div className="p-4 bg-amber-950/30 border border-amber-800/60 rounded-2xl space-y-2 text-xs">
            <div className="flex items-center space-x-2 text-amber-300 font-bold">
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
              <span>AI Service Temporarily Offline</span>
            </div>
            <p className="text-slate-300 leading-relaxed">
              The AI knowledge service is currently unavailable. Core rule checking, Quizzes, and Substance Explorer remain fully active offline.
            </p>
          </div>
        )}

        {/* Generic Error State */}
        {errorState === 'error' && (
          <div className="p-4 bg-rose-950/30 border border-rose-800/60 rounded-2xl space-y-2 text-xs">
            <div className="flex items-center space-x-2 text-rose-300 font-bold">
              <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
              <span>Could not complete request</span>
            </div>
            <p className="text-slate-300">
              Please rephrase your query or verify your network connection.
            </p>
          </div>
        )}

        {/* Results Area */}
        {response && (
          <div className="overflow-y-auto space-y-3 flex-1 pr-1 text-xs">
            
            {/* Grounded Answer Card */}
            {mode === 'ask' && (
              <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-extrabold text-emerald-400 uppercase tracking-wider text-[10px] flex items-center space-x-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Verified Grounded Answer</span>
                  </span>
                  {response.grounded !== undefined && (
                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold border ${
                      response.grounded ? 'bg-emerald-950/80 text-emerald-300 border-emerald-800' : 'bg-amber-950/80 text-amber-300 border-amber-800'
                    }`}>
                      {response.grounded ? 'Directly Grounded' : 'Low Evidence'}
                    </span>
                  )}
                </div>

                <p className="text-slate-200 leading-relaxed font-normal whitespace-pre-line text-xs sm:text-sm">
                  {response.answer || response.message}
                </p>

                {/* Insufficient Grounding Banner */}
                {((response.grounded === false) || (response.answer && response.answer.includes('does not contain specific verified guidance'))) && (
                  <div className="bg-amber-950/40 border border-amber-800/60 p-2.5 rounded-xl text-[11px] text-amber-200 flex items-center space-x-2">
                    <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
                    <span>Safety Refusal: Insufficient grounded evidence in official files.</span>
                  </div>
                )}
              </div>
            )}

            {/* Document Citations & Sources */}
            {response.sources && response.sources.length > 0 && (
              <div className="space-y-1.5">
                <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider flex items-center space-x-1">
                  <FileText className="w-3 h-3" />
                  <span>Citations & Verified Sources ({response.sources.length})</span>
                </span>
                <div className="grid grid-cols-1 gap-1.5">
                  {response.sources.map((src, i) => (
                    <div key={i} className="bg-slate-950/80 border border-slate-800 p-2.5 rounded-xl flex items-center justify-between text-[11px]">
                      <div className="truncate mr-2">
                        <span className="font-bold text-slate-200 block truncate">{src.document || src.source || 'Official Anti-Doping Document'}</span>
                        <span className="text-slate-400 text-[10px]">Page {src.page || 1} • Topic: {src.topic || 'Regulations'}</span>
                      </div>
                      {src.score !== undefined && (
                        <span className="px-2 py-0.5 bg-emerald-950 text-emerald-400 rounded-lg text-[10px] font-mono border border-emerald-800/50">
                          {Math.round((1 - src.score) * 100)}% Match
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Semantic Search Result Chunks */}
            {mode === 'search' && response.results && (
              <div className="space-y-2">
                <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">
                  Relevant Matches ({response.results.length})
                </span>
                {response.results.length === 0 ? (
                  <p className="text-slate-400 text-center py-4">No relevant chunks found above similarity threshold.</p>
                ) : (
                  response.results.map((resItem, i) => (
                    <div key={i} className="bg-slate-950 border border-slate-800 p-3 rounded-2xl space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-emerald-400 text-[11px] truncate">{resItem.document} (p. {resItem.page})</span>
                        <span className="text-[10px] font-mono bg-slate-900 px-1.5 py-0.5 rounded text-slate-300">
                          Score: {(1 - resItem.score).toFixed(2)}
                        </span>
                      </div>
                      <p className="text-slate-300 text-[11px] leading-relaxed line-clamp-3">{resItem.text}</p>
                    </div>
                  ))
                )}
              </div>
            )}

          </div>
        )}

        {/* Educational Non-Diagnostic Disclaimer */}
        <div className="pt-2 border-t border-slate-800 text-[10px] text-slate-400 flex items-center justify-between shrink-0">
          <span className="flex items-center space-x-1.5 leading-tight">
            <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span>Educational Anti-Doping Assistant — Informational only, not diagnostic evaluation. Always consult medical staff.</span>
          </span>
          <span className="hidden sm:inline font-bold text-slate-500 uppercase tracking-widest text-[9px]">WADA 2026</span>
        </div>

      </div>
    </div>
  );
};

export default AiAssistantModal;
