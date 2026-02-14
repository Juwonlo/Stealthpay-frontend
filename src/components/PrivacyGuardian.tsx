
import React, { useState } from 'react';
import { GoogleGenAI } from '@google/genai';
import { Shield, Sparkles, Loader2, RefreshCcw } from 'lucide-react';

const PrivacyGuardian: React.FC = () => {
  const [analysis, setAnalysis] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const analyzePrivacy = async () => {
    setLoading(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `
          Act as a world-class blockchain privacy expert. 
          Analyze this hypothetical user profile:
          - Assets: 12,450 USDC, 5.2 ETH
          - Transaction Hygiene: Uses stealth addresses for 85% of txs.
          - Relay Usage: Frequent.
          - Last 5 txs: 3 private, 2 public via mainnet.
          
          Provide a concise (3-4 bullet points) privacy health check and one specific tip to reach 100% privacy.
          Keep the tone professional and security-focused.
        `,
        config: {
          temperature: 0.7,
          maxOutputTokens: 250,
        }
      });
      setAnalysis(response.text || "Unable to generate analysis at this time.");
    } catch (error) {
      console.error("AI Analysis failed:", error);
      setAnalysis("Error: Could not connect to the Security Protocol for AI analysis.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-[#27272A] border border-[#3F3F46] rounded-2xl p-6 relative overflow-hidden group">
      <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
        <Sparkles size={80} className="text-[#8B5CF6]" />
      </div>
      
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 bg-indigo-500/10 rounded-lg flex items-center justify-center text-[#8B5CF6]">
          <Shield size={24} />
        </div>
        <h3 className="text-lg font-bold">Privacy Guardian AI</h3>
      </div>

      {!analysis ? (
        <>
          <p className="text-sm text-[#A1A1AA] mb-6 leading-relaxed">
            Let our AI-powered guardian analyze your transaction hygiene and provide custom privacy recommendations.
          </p>
          <button 
            onClick={analyzePrivacy}
            disabled={loading}
            className="w-full py-3 bg-[#8B5CF6] text-white rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-[#7C3AED] transition-all disabled:opacity-50"
          >
            {loading ? <Loader2 className="animate-spin" size={18} /> : <Sparkles size={18} />}
            {loading ? 'Analyzing Transactions...' : 'Analyze My Privacy'}
          </button>
        </>
      ) : (
        <div className="animate-in fade-in slide-in-from-bottom-2 duration-500">
          <div className="text-sm text-[#D4D4D8] space-y-3 prose-invert prose-sm">
            {analysis.split('\n').map((line, i) => (
              <p key={i} className="mb-1">{line}</p>
            ))}
          </div>
          <button 
            onClick={() => setAnalysis(null)}
            className="mt-6 text-xs font-bold text-[#8B5CF6] uppercase tracking-widest flex items-center gap-2 hover:text-white transition-colors"
          >
            <RefreshCcw size={14} /> New Scan
          </button>
        </div>
      )}
    </div>
  );
};

export default PrivacyGuardian;
