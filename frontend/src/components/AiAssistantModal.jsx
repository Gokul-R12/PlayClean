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
    <div className="fixed inset-0 z-50 bg-[#29170F]/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
      <div className="bg-[#FAF7F2] border-2 border-[#EADBC8] rounded-3xl max-w-xl w-full p-5 sm:p-6 space-y-4 shadow-2xl relative animate-fade-in flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b-2 border-[#EADBC8] pb-3">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-2xl bg-[#D66F1F] text-white flex items-center justify-center shadow-sm">
              <Bot className="w-5 h-5 stroke-[2.5]" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="text-lg font-black text-[#29170F] font-outfit">PlayClean AI Assistant</h3>
                <span className="text-[10px] bg-[#FAF0E6] text-[#D66F1F] border border-[#D66F1F]/30 px-2 py-0.5 rounded-full font-black uppercase">
                  WADA RAG
                </span>
              </div>
              <p className="text-[11px] font-semibold text-[#6B4636]">Grounded in official 2026 NADA & WADA anti-doping documents</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white border border-[#EADBC8] text-[#6B4636] hover:text-[#29170F] font-bold flex items-center justify-center text-sm cursor-pointer transition-colors shadow-2xs"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Mode Switcher */}
        <div className="grid grid-cols-2 gap-2 bg-[#F4E7D2]/60 p-1 rounded-2xl border border-[#EADBC8] text-xs font-black">
          <button
            onClick={() => { setMode('ask'); setResponse(null); setErrorState(null); }}
            className={`py-2 rounded-xl transition-all flex items-center justify-center space-x-1.5 cursor-pointer ${
              mode === 'ask' ? 'bg-[#D66F1F] text-white shadow-sm' : 'text-[#6B4636] hover:text-[#29170F]'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Grounded Q&A</span>
          </button>
          <button
            onClick={() => { setMode('search'); setResponse(null); setErrorState(null); }}
            className={`py-2 rounded-xl transition-all flex items-center justify-center space-x-1.5 cursor-pointer ${
              mode === 'search' ? 'bg-[#D66F1F] text-white shadow-sm' : 'text-[#6B4636] hover:text-[#29170F]'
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
            className="flex-1 bg-white border-2 border-[#EADBC8] rounded-2xl px-4 py-2.5 text-xs font-semibold text-[#29170F] placeholder-[#8D6B5A] focus:outline-none focus:border-[#D66F1F] transition-all"
          />
          <button
            type="submit"
            disabled={!query.trim() || loading}
            className="bg-[#D66F1F] hover:bg-[#B85814] disabled:opacity-50 text-white font-black px-4 rounded-2xl text-xs flex items-center space-x-1 shadow-sm cursor-pointer transition-all"
          >
            {loading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
          </button>
        </form>

        {/* Quick Sample Questions (when no query/response) */}
        {!response && !loading && !errorState && (
          <div className="space-y-2 py-2">
            <span className="text-[11px] font-black text-[#8D6B5A] uppercase tracking-wider block">Frequently Asked Questions:</span>
            <div className="space-y-1.5">
              {sampleQuestions.map((q, idx) => (
                <button
                  key={idx}
                  onClick={() => { setQuery(q); }}
                  className="w-full text-left bg-white hover:bg-[#FAF0E6] border border-[#EADBC8] hover:border-[#D66F1F]/40 p-2.5 rounded-xl text-xs font-semibold text-[#29170F] transition-all flex items-center justify-between cursor-pointer"
                >
                  <span className="truncate mr-2">{q}</span>
                  <Sparkles className="w-3 h-3 text-[#D66F1F] shrink-0" />
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="p-8 text-center space-y-3 bg-white rounded-2xl border-2 border-[#EADBC8] animate-pulse">
            <RefreshCw className="w-8 h-8 text-[#D66F1F] animate-spin mx-auto" />
            <div>
              <p className="text-xs font-black text-[#29170F] uppercase tracking-wider">Consulting WADA & NADA Knowledge Base</p>
              <p className="text-[11px] font-semibold text-[#6B4636] mt-1">Retrieving verified paragraphs and grounding response...</p>
            </div>
          </div>
        )}

        {/* Offline Service State */}
        {errorState === 'offline' && (
          <div className="p-4 bg-[#FFF8EE] border-2 border-[#F0D5B0] rounded-2xl space-y-2 text-xs">
            <div className="flex items-center space-x-2 text-[#B85814] font-black">
              <AlertTriangle className="w-4 h-4 text-[#D66F1F] shrink-0" />
              <span>AI Service Temporarily Offline</span>
            </div>
            <p className="text-[#6B4636] font-medium leading-relaxed">
              The AI knowledge service is currently unavailable. Core rule checking, Quizzes, and Substance Explorer remain fully active offline.
            </p>
          </div>
        )}

        {/* Generic Error State */}
        {errorState === 'error' && (
          <div className="p-4 bg-rose-50 border-2 border-rose-200 rounded-2xl space-y-2 text-xs">
            <div className="flex items-center space-x-2 text-rose-800 font-black">
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>Could not complete request</span>
            </div>
            <p className="text-rose-700 font-medium">
              Please rephrase your query or verify your network connection.
            </p>
          </div>
        )}

        {/* Results Area */}
        {response && (
          <div className="overflow-y-auto space-y-3 flex-1 pr-1 text-xs">
            
            {/* Grounded Answer Card */}
            {mode === 'ask' && (
              <div className="bg-white p-4 rounded-2xl border-2 border-[#EADBC8] space-y-3 shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="font-black text-emerald-700 uppercase tracking-wider text-[10px] flex items-center space-x-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Verified Grounded Answer</span>
                  </span>
                  {response.grounded !== undefined && (
                    <span className={`text-[10px] px-2.5 py-0.5 rounded-full font-bold border ${
                      response.grounded ? 'bg-emerald-50 text-emerald-800 border-emerald-200' : 'bg-amber-50 text-amber-800 border-amber-200'
                    }`}>
                      {response.grounded ? 'Directly Grounded' : 'Low Evidence'}
                    </span>
                  )}
                </div>

                <p className="text-[#29170F] leading-relaxed font-semibold whitespace-pre-line text-xs sm:text-sm">
                  {response.answer || response.message}
                </p>

                {/* Insufficient Grounding Banner */}
                {((response.grounded === false) || (response.answer && response.answer.includes('does not contain specific verified guidance'))) && (
                  <div className="bg-[#FFF8EE] border border-[#F0D5B0] p-2.5 rounded-xl text-[11px] text-[#6B4636] flex items-center space-x-2">
                    <AlertTriangle className="w-4 h-4 text-[#D66F1F] shrink-0" />
                    <span>Safety Refusal: Insufficient grounded evidence in official files.</span>
                  </div>
                )}
              </div>
            )}

            {/* Document Citations & Sources */}
            {response.sources && response.sources.length > 0 && (
              <div className="space-y-1.5">
                <span className="text-[10px] font-black text-[#8D6B5A] uppercase tracking-wider flex items-center space-x-1">
                  <FileText className="w-3 h-3" />
                  <span>Citations & Verified Sources ({response.sources.length})</span>
                </span>
                <div className="grid grid-cols-1 gap-1.5">
                  {response.sources.map((src, i) => (
                    <div key={i} className="bg-white border border-[#EADBC8] p-2.5 rounded-xl flex items-center justify-between text-[11px]">
                      <div className="truncate mr-2">
                        <span className="font-bold text-[#29170F] block truncate">{src.document || src.source || 'Official Anti-Doping Document'}</span>
                        <span className="text-[#8D6B5A] text-[10px]">Page {src.page || 1} • Topic: {src.topic || 'Regulations'}</span>
                      </div>
                      {src.score !== undefined && (
                        <span className="px-2 py-0.5 bg-emerald-50 text-emerald-800 rounded-lg text-[10px] font-bold border border-emerald-200">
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
                <span className="text-[10px] font-black text-[#8D6B5A] uppercase tracking-wider">
                  Relevant Matches ({response.results.length})
                </span>
                {response.results.length === 0 ? (
                  <p className="text-[#8D6B5A] text-center py-4 font-semibold">No relevant chunks found above similarity threshold.</p>
                ) : (
                  response.results.map((resItem, i) => (
                    <div key={i} className="bg-white border border-[#EADBC8] p-3 rounded-2xl space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-[#D66F1F] text-[11px] truncate">{resItem.document} (p. {resItem.page})</span>
                        <span className="text-[10px] font-mono bg-[#FAF7F2] px-1.5 py-0.5 rounded text-[#6B4636] border border-[#EADBC8]">
                          Score: {(1 - resItem.score).toFixed(2)}
                        </span>
                      </div>
                      <p className="text-[#6B4636] text-[11px] leading-relaxed line-clamp-3">{resItem.text}</p>
                    </div>
                  ))
                )}
              </div>
            )}

          </div>
        )}

        {/* Educational Non-Diagnostic Disclaimer */}
        <div className="pt-2 border-t border-[#EADBC8] text-[10px] text-[#8D6B5A] flex items-center justify-between shrink-0 font-medium">
          <span className="flex items-center space-x-1.5 leading-tight">
            <AlertTriangle className="w-3.5 h-3.5 text-[#D66F1F] shrink-0" />
            <span>Educational Anti-Doping Assistant — Informational only, not diagnostic evaluation. Always consult medical staff.</span>
          </span>
          <span className="hidden sm:inline font-black text-[#B85814] uppercase tracking-widest text-[9px]">WADA 2026</span>
        </div>

      </div>
    </div>
  );
};

export default AiAssistantModal;
