import React, { useState, useEffect } from 'react';
import { ArrowRight, Box, Cpu, Shuffle, Type, Layers, BarChart, Settings, Play, RefreshCw, Terminal } from 'lucide-react';

const Slide = ({ title, children, isActive }) => {
  if (!isActive) return null;
  return (
    <div className="flex flex-col h-full animate-in fade-in duration-500">
      <h2 className="text-2xl font-bold text-slate-800 mb-6 border-b pb-4">{title}</h2>
      <div className="flex-1 overflow-y-auto">
        {children}
      </div>
    </div>
  );
};

const TokenizerDemo = () => {
  const [input, setInput] = useState("tiktok");
  const [tokens, setTokens] = useState([]);

  // Mock BPE logic for demonstration
  const simulateBPE = (text) => {
    const commonSubwords = ['tik', 'tok', 'ing', 'the', 'and', 'pre', 'view'];
    let result = [];
    let current = text;
    let idCounter = 1000;

    // Very naive split for visual demo purposes
    if (text.toLowerCase() === 'tiktok') {
        return [
            { text: 'tik', id: 1345, color: 'bg-blue-100' },
            { text: 'tok', id: 1346, color: 'bg-green-100' }
        ];
    }
    
    // Default split by spaces for other text
    const words = text.split(/(\s+)/);
    return words.map((w, i) => ({
        text: w,
        id: idCounter + i,
        color: i % 2 === 0 ? 'bg-blue-100' : 'bg-green-100'
    }));
  };

  useEffect(() => {
    setTokens(simulateBPE(input));
  }, [input]);

  return (
    <div className="space-y-8">
      <div className="bg-slate-50 p-6 rounded-lg border border-slate-200">
        <h3 className="text-lg font-semibold mb-2 flex items-center gap-2">
          <Type size={20} /> Input Text
        </h3>
        <input 
          type="text" 
          value={input}
          onChange={(e) => setInput(e.target.value)}
          className="w-full p-3 text-lg border rounded focus:ring-2 focus:ring-blue-500 outline-none"
          placeholder="Type here..."
        />
      </div>

      <div className="flex flex-col items-center justify-center">
        <ArrowRight className="text-slate-400 rotate-90 md:rotate-0 my-2" size={32} />
        <span className="text-sm text-slate-500 font-mono">Token Encoder (BPE)</span>
      </div>

      <div className="bg-slate-50 p-6 rounded-lg border border-slate-200">
        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <Terminal size={20} /> Token Sequence (Integers)
        </h3>
        <div className="flex flex-wrap gap-2">
            <div className="flex flex-col items-center p-2 bg-slate-200 rounded border border-slate-300 min-w-[60px]">
                <span className="text-xs text-slate-500 mb-1">Special</span>
                <span className="font-mono font-bold text-slate-700">&lt;bos&gt;</span>
                <span className="text-xs text-slate-400 mt-1">1</span>
            </div>
          {tokens.map((token, idx) => (
            <div key={idx} className={`flex flex-col items-center p-2 rounded border border-slate-300 min-w-[60px] ${token.color}`}>
              <span className="text-xs text-slate-500 mb-1">Token</span>
              <span className="font-mono font-bold text-slate-700">{token.text === ' ' ? '␣' : token.text}</span>
              <span className="text-xs text-slate-400 mt-1">{token.id}</span>
            </div>
          ))}
           <div className="flex flex-col items-center p-2 bg-slate-200 rounded border border-slate-300 min-w-[60px]">
                <span className="text-xs text-slate-500 mb-1">Special</span>
                <span className="font-mono font-bold text-slate-700">&lt;eos&gt;</span>
                <span className="text-xs text-slate-400 mt-1">2</span>
            </div>
        </div>
        <div className="mt-4 text-sm text-slate-600">
          <p>Each unique chunk of text is mapped to a static integer in the <strong>Vocabulary</strong>.</p>
        </div>
      </div>
    </div>
  );
};

const ProbabilityDemo = () => {
    const [sentence, setSentence] = useState(["The", "quick", "brown", "fox"]);
    const [history, setHistory] = useState(["The", "quick", "brown", "fox"]);
    
    // Mock Distribution
    const distributions = {
        "fox": [
            { token: "jumps", prob: 0.65 },
            { token: "sleeps", prob: 0.15 },
            { token: "runs", prob: 0.10 },
            { token: "eats", prob: 0.10 }
        ],
        "jumps": [
            { token: "over", prob: 0.80 },
            { token: "up", prob: 0.10 },
            { token: "high", prob: 0.05 },
            { token: "away", prob: 0.05 }
        ],
        "over": [
            { token: "the", prob: 0.90 },
            { token: "a", prob: 0.05 },
            { token: "lazy", prob: 0.05 }
        ],
        "the": [
            { token: "lazy", prob: 0.60 },
            { token: "dog", prob: 0.30 },
            { token: "moon", prob: 0.10 }
        ],
        "lazy": [
            { token: "dog", prob: 0.95 },
            { token: "cat", prob: 0.05 }
        ],
         "dog": [
            { token: ".", prob: 0.99 },
            { token: "barks", prob: 0.01 }
        ]
    };

    const lastWord = sentence[sentence.length - 1];
    const currentDist = distributions[lastWord] || [{token: "<end>", prob: 1.0}];

    const sample = () => {
        // Simple weighted random sample
        const r = Math.random();
        let cum = 0;
        let selected = currentDist[0].token;
        for (let opt of currentDist) {
            cum += opt.prob;
            if (r <= cum) {
                selected = opt.token;
                break;
            }
        }
        setSentence([...sentence, selected]);
    };

    const reset = () => {
        setSentence(["The", "quick", "brown", "fox"]);
    };

    return (
        <div className="space-y-6">
            {/* The Prompt / Context */}
            <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200">
                <h3 className="text-sm font-semibold text-slate-500 mb-2 uppercase tracking-wide">Context Window (Prompt)</h3>
                <div className="flex flex-wrap gap-2 text-xl font-mono">
                    {sentence.map((word, i) => (
                        <span key={i} className="bg-blue-50 text-blue-800 px-2 py-1 rounded border border-blue-100">
                            {word}
                        </span>
                    ))}
                    <span className="bg-yellow-50 text-yellow-800 px-2 py-1 rounded border border-yellow-100 animate-pulse">
                        ?
                    </span>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* The Model Logic */}
                <div className="bg-slate-900 text-white p-6 rounded-lg shadow-md flex flex-col justify-center items-center relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 to-purple-500"></div>
                    <Cpu size={48} className="text-blue-400 mb-4" />
                    <h3 className="text-xl font-bold mb-2">LLM "Black Box"</h3>
                    <p className="text-slate-400 text-center text-sm mb-4">
                        Consumes context tokens.<br/>
                        Outputs probability distribution for next token position ($t_{`n+1`}$).
                    </p>
                    <code className="bg-slate-800 p-2 rounded text-xs text-green-400 font-mono">
                        dist = P(token | prompt)
                    </code>
                </div>

                {/* The Distribution */}
                <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200">
                    <h3 className="text-sm font-semibold text-slate-500 mb-4 uppercase tracking-wide flex items-center justify-between">
                        <span>Predicted Probabilities</span>
                        <BarChart size={16} />
                    </h3>
                    <div className="space-y-3">
                        {currentDist.map((item, idx) => (
                            <div key={idx} className="relative">
                                <div className="flex justify-between text-sm mb-1">
                                    <span className="font-mono font-bold">{item.token}</span>
                                    <span className="text-slate-500">{(item.prob * 100).toFixed(0)}%</span>
                                </div>
                                <div className="w-full bg-slate-100 rounded-full h-2.5">
                                    <div 
                                        className="bg-blue-600 h-2.5 rounded-full transition-all duration-500" 
                                        style={{ width: `${item.prob * 100}%` }}
                                    ></div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Sampling Action */}
            <div className="flex flex-col items-center bg-blue-50 p-6 rounded-lg border border-blue-100">
                <div className="flex items-center gap-4 mb-4">
                    <Shuffle size={24} className="text-blue-600" />
                    <div className="text-center">
                        <h4 className="font-bold text-slate-800">Sampling Strategy</h4>
                        <p className="text-sm text-slate-600">Selects one token from the distribution.</p>
                    </div>
                </div>
                
                <div className="flex gap-3">
                    <button 
                        onClick={sample}
                        disabled={lastWord === "."}
                        className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded shadow transition flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        <Play size={16} /> Sample & Append
                    </button>
                    <button 
                        onClick={reset}
                        className="px-4 py-2 bg-white hover:bg-slate-50 text-slate-600 font-semibold rounded border border-slate-300 shadow-sm transition flex items-center gap-2"
                    >
                        <RefreshCw size={16} /> Reset
                    </button>
                </div>
            </div>
        </div>
    );
};

const ArchDemo = () => {
    return (
        <div className="flex flex-col items-center space-y-4">
            <div className="w-full max-w-2xl bg-white p-8 rounded-lg border border-slate-200 shadow-sm">
                <div className="flex flex-col gap-2">
                     {/* Input Embedding */}
                     <div className="flex items-center gap-4 p-4 bg-green-50 rounded border border-green-200">
                        <div className="bg-green-100 p-2 rounded">
                            <Layers size={24} className="text-green-600" />
                        </div>
                        <div>
                            <h4 className="font-bold text-green-900">1. Embeddings</h4>
                            <p className="text-sm text-green-700">Token ID (1345) → Vector <span className="font-mono text-xs">[0.1, -0.5, ...]</span></p>
                            <p className="text-xs text-green-600 mt-1">+ Position Embedding (adds order info)</p>
                        </div>
                    </div>

                     {/* Arrow */}
                     <div className="flex justify-center">
                        <ArrowRight className="text-slate-300 rotate-90" />
                     </div>

                    {/* Transformer Block */}
                    <div className="flex items-center gap-4 p-4 bg-purple-50 rounded border border-purple-200">
                        <div className="bg-purple-100 p-2 rounded">
                            <Box size={24} className="text-purple-600" />
                        </div>
                        <div>
                            <h4 className="font-bold text-purple-900">2. Transformer Layers</h4>
                            <p className="text-sm text-purple-700">Self-Attention Mechanism</p>
                            <p className="text-xs text-purple-600 mt-1">Allows tokens to "look back" at previous tokens.</p>
                        </div>
                    </div>

                    {/* Arrow */}
                    <div className="flex justify-center">
                        <ArrowRight className="text-slate-300 rotate-90" />
                    </div>

                    {/* Output Head */}
                    <div className="flex items-center gap-4 p-4 bg-red-50 rounded border border-red-200">
                        <div className="bg-red-100 p-2 rounded">
                            <BarChart size={24} className="text-red-600" />
                        </div>
                        <div>
                            <h4 className="font-bold text-red-900">3. Language Modeling Head</h4>
                            <p className="text-sm text-red-700">Vector → Vocabulary Logits</p>
                            <p className="text-xs text-red-600 mt-1">Converts internal state to probabilities.</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

const App = () => {
  const [activeTab, setActiveTab] = useState(0);

  const tabs = [
    { title: "1. Conditioned Probability", icon: <Shuffle size={18} /> },
    { title: "2. Tokenization", icon: <Type size={18} /> },
    { title: "3. Architecture Flow", icon: <Cpu size={18} /> },
  ];

  return (
    <div className="min-h-screen bg-slate-100 p-4 md:p-8 font-sans">
      <div className="max-w-4xl mx-auto bg-white rounded-xl shadow-xl overflow-hidden min-h-[600px] flex flex-col">
        {/* Header */}
        <div className="bg-slate-900 text-white p-6">
            <h1 className="text-2xl font-bold flex items-center gap-3">
                <Terminal className="text-blue-400" />
                LLM Mechanics: Engineer's Guide
            </h1>
            <p className="text-slate-400 mt-2">Interactive visualizer for autoregressive generation.</p>
        </div>

        {/* Navigation */}
        <div className="flex border-b border-slate-200 bg-slate-50 overflow-x-auto">
          {tabs.map((tab, idx) => (
            <button
              key={idx}
              onClick={() => setActiveTab(idx)}
              className={`flex items-center gap-2 px-6 py-4 font-medium transition whitespace-nowrap
                ${activeTab === idx 
                  ? 'bg-white text-blue-600 border-b-2 border-blue-600' 
                  : 'text-slate-500 hover:text-slate-800 hover:bg-slate-100'
                }`}
            >
              {tab.icon}
              {tab.title}
            </button>
          ))}
        </div>

        {/* Content Area */}
        <div className="p-6 md:p-8 flex-1 bg-white">
          <Slide title="The Conditional Probability Loop" isActive={activeTab === 0}>
             <p className="text-slate-600 mb-6">
                LLMs don't "think" in sentences. They calculate the conditional probability of the next token given the history.
                <br/>
                <code className="bg-slate-100 px-2 py-1 rounded text-sm text-blue-600 mt-2 inline-block">P(token | prompt)</code>
             </p>
             <ProbabilityDemo />
          </Slide>

          <Slide title="Tokenization & Vocabulary" isActive={activeTab === 1}>
            <p className="text-slate-600 mb-6">
                The model sees integers, not text. The <strong>Vocabulary</strong> is a massive map (e.g., 50k-100k entries) linking token strings to IDs.
            </p>
            <TokenizerDemo />
          </Slide>

          <Slide title="Architecture Data Flow" isActive={activeTab === 2}>
             <p className="text-slate-600 mb-6">
                How does the integer sequence become a prediction? This is the high-level flow through the Transformer architecture.
             </p>
             <ArchDemo />
          </Slide>
        </div>
        
        {/* Footer */}
        <div className="bg-slate-50 p-4 border-t border-slate-200 text-center text-slate-400 text-sm">
            Interactive Learning Canvas • Based on LLM Learning Roadmap
        </div>
      </div>
    </div>
  );
};

export default App;
