
import React, { useState } from 'react';
import PeriodicTable from './components/PeriodicTable';
import { predictChemical } from './services/api';
import { generateConclusion } from './services/gemini';
import { PredictionResult, BackendResponse } from './types';
import { 
  BeakerIcon, 
  BoltIcon, 
  ArrowPathIcon,
  TrashIcon
} from '@heroicons/react/24/outline';

const App: React.FC = () => {
  const [formula, setFormula] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<PredictionResult | null>(null);
  const [conclusion, setConclusion] = useState<string>("");
  const [conclusionLoading, setConclusionLoading] = useState(false);

  const handleElementClick = (symbol: string) => {
    setFormula((prev) => prev + symbol + "1");
  };

  const handleClear = () => {
    setFormula("");
    setResult(null);
    setConclusion("");
  };

  const handlePredict = async () => {
    if (!formula) return;
    
    setLoading(true);
    setResult(null);
    setConclusion("");

    try {
      const data: BackendResponse = await predictChemical(formula);
      if (data.status === 'success') {
        const predResult: PredictionResult = {
            class: data.prediction,
            confidence: data.confidence,
            probabilities: data.probabilities,
            features: data.features
        };
        setResult(predResult);
        
        // Auto-trigger conclusion if API key exists (optional, or user clicks button)
        // Here we trigger it automatically for better UX
        setConclusionLoading(true);
        generateConclusion(formula, predResult)
            .then(text => setConclusion(text))
            .catch(err => setConclusion("Failed to generate conclusion."))
            .finally(() => setConclusionLoading(false));

      } else {
        alert("Prediction failed: " + data.message);
      }
    } catch (error) {
      alert("An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 text-white font-sans selection:bg-teal-500 selection:text-white">
      {/* Header */}
      <header className="bg-slate-800 border-b border-slate-700 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-teal-500 rounded-lg">
                <BeakerIcon className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-xl font-bold bg-gradient-to-r from-teal-400 to-blue-500 bg-clip-text text-transparent">
              ChemPredict AI
            </h1>
          </div>
          <div className="text-xs text-slate-400 hidden sm:block">
            FastAPI • React • RandomForest • Gemini
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8 space-y-8">
        
        {/* Input Section */}
        <section className="max-w-3xl mx-auto space-y-4">
          <div className="bg-slate-800/80 p-6 rounded-2xl border border-slate-700 shadow-lg backdrop-blur-sm">
            <label className="block text-sm font-medium text-slate-400 mb-2 uppercase tracking-wider">
              Chemical Formula Construction
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={formula}
                readOnly
                placeholder="Click elements below..."
                className="w-full bg-slate-900 border border-slate-600 rounded-xl px-4 py-3 text-lg font-mono tracking-widest focus:outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500 transition-colors"
              />
              <button
                onClick={handleClear}
                className="px-4 py-2 bg-slate-700 hover:bg-red-500/20 hover:text-red-400 text-slate-300 rounded-xl border border-slate-600 transition-colors"
                title="Clear Formula"
              >
                <TrashIcon className="w-6 h-6" />
              </button>
            </div>
            
            <div className="mt-4 flex justify-end">
                <button
                    onClick={handlePredict}
                    disabled={!formula || loading}
                    className={`
                        flex items-center gap-2 px-8 py-3 rounded-xl font-bold text-lg shadow-lg
                        transition-all transform active:scale-95
                        ${!formula || loading 
                            ? "bg-slate-700 text-slate-500 cursor-not-allowed" 
                            : "bg-gradient-to-r from-teal-500 to-blue-600 hover:from-teal-400 hover:to-blue-500 text-white shadow-teal-500/20"
                        }
                    `}
                >
                    {loading ? (
                        <ArrowPathIcon className="w-6 h-6 animate-spin" />
                    ) : (
                        <BoltIcon className="w-6 h-6" />
                    )}
                    {loading ? "Analyzing..." : "Predict Properties"}
                </button>
            </div>
          </div>
        </section>

        {/* Periodic Table */}
        <section>
             <h2 className="text-center text-slate-400 text-sm mb-4">Select Elements to Append</h2>
             <PeriodicTable onElementClick={handleElementClick} />
        </section>

        {/* Results Section */}
        {result && (
            <section className="max-w-4xl mx-auto animate-fade-in-up">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    
                    {/* Main Prediction */}
                    <div className="bg-slate-800 p-6 rounded-2xl border border-teal-500/30 shadow-2xl relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-4 opacity-10">
                            <BeakerIcon className="w-32 h-32" />
                        </div>
                        <h3 className="text-slate-400 text-sm font-bold uppercase tracking-wider mb-1">Predicted Class</h3>
                        <div className="text-3xl font-extrabold text-white mb-4 break-words">
                            {result.class}
                        </div>
                        
                        <div className="mb-6">
                            <div className="flex justify-between text-sm mb-1">
                                <span className="text-slate-400">Confidence Score</span>
                                <span className="text-teal-400 font-bold">{(result.confidence * 100).toFixed(1)}%</span>
                            </div>
                            <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
                                <div 
                                    className="h-full bg-gradient-to-r from-teal-500 to-blue-500" 
                                    style={{ width: `${result.confidence * 100}%` }}
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <h4 className="text-xs text-slate-500 uppercase">Probability Distribution</h4>
                            {Object.entries(result.probabilities).map(([key, val]) => (
                                <div key={key} className="flex items-center gap-2 text-xs">
                                    <span className="w-24 truncate text-slate-300">{key}</span>
                                    <div className="flex-1 h-1.5 bg-slate-700 rounded-full">
                                        <div className="h-full bg-slate-500 rounded-full" style={{ width: `${(val as number) * 100}%` }} />
                                    </div>
                                    <span className="text-slate-400 w-8 text-right">{((val as number) * 100).toFixed(0)}%</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Extracted Features & AI Conclusion */}
                    <div className="space-y-6">
                        <div className="bg-slate-800 p-6 rounded-2xl border border-slate-700 shadow-lg">
                            <h3 className="text-slate-400 text-sm font-bold uppercase tracking-wider mb-4">Extracted Features</h3>
                            <div className="grid grid-cols-2 gap-4">
                                {Object.entries(result.features).map(([key, val]) => (
                                    <div key={key} className="bg-slate-900/50 p-3 rounded-lg border border-slate-700/50">
                                        <div className="text-xs text-slate-500 mb-1 capitalize">{key.replace(/_/g, ' ')}</div>
                                        <div className="font-mono text-teal-300 truncate">
                                            {typeof val === 'boolean' ? (val ? 'Yes' : 'No') : val}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="bg-gradient-to-br from-indigo-900 to-purple-900 p-6 rounded-2xl border border-indigo-500/30 shadow-lg">
                             <div className="flex items-center gap-2 mb-3">
                                <span className="text-indigo-200 text-sm font-bold uppercase tracking-wider">AI Conclusion</span>
                                {conclusionLoading && <ArrowPathIcon className="w-4 h-4 animate-spin text-indigo-300" />}
                             </div>
                             <p className="text-indigo-100 leading-relaxed text-sm">
                                {conclusionLoading ? "Analyzing molecular structure..." : conclusion || "No conclusion generated."}
                             </p>
                        </div>
                    </div>
                </div>
            </section>
        )}
      </main>
    </div>
  );
};

export default App;
