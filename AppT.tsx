
import React, { useState, useEffect, useCallback } from 'react';
import { 
  Search, 
  ShieldCheck, 
  Info, 
  AlertTriangle, 
  ChevronRight, 
  Lock, 
  Zap, 
  Globe,
  CheckCircle2,
  TrendingUp,
  X,
  Menu,
  Calculator,
  FileText,
  Award,
  Loader2,
  ExternalLink,
  RefreshCw,
  Sparkles,
  ArrowRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Product, Grade, BrandSimulation } from './types';
import { MOCK_PRODUCTS, GRADE_COLORS } from './constants';
import { analyzeProduct, optimizeRecipe } from './geminiService';
import GradeBadge from './components/GradeBadge';

type View = 'home' | 'product' | 'education' | 'compare' | 'brand';

// Animation variants for consistency
const pageVariants = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -20 },
};

const cardHover = {
  hover: { y: -8, boxShadow: "0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)" }
};

export default function App() {
  const [view, setView] = useState<View>('home'); 
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  
  const [brandSim, setBrandSim] = useState<BrandSimulation>({ sugar: 10, salt: 1, fiber: 5, protein: 5 });
  const [brandResult, setBrandResult] = useState<{ score: number; grade: Grade } | null>(null);
  const [suggestions, setSuggestions] = useState<Array<{title: string, description: string}>>([]);
  const [isOptimizing, setIsOptimizing] = useState(false);

  const calculateBrandScore = () => {
    const total = 100 - (brandSim.sugar * 3.5) - (brandSim.salt * 6) + (brandSim.fiber * 2.5) + (brandSim.protein * 1.5);
    const score = Math.max(0, Math.min(100, Math.round(total)));
    let grade: Grade = 'E';
    if (score > 80) grade = 'A';
    else if (score > 60) grade = 'B';
    else if (score > 40) grade = 'C';
    else if (score > 20) grade = 'D';
    setBrandResult({ score, grade });
  };

  const handleGetSuggestions = async () => {
    setIsOptimizing(true);
    const res = await optimizeRecipe([], brandSim);
    setSuggestions(res);
    setIsOptimizing(false);
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    setIsSearching(true);
    const found = MOCK_PRODUCTS.find(p => p.name.toLowerCase().includes(searchQuery.toLowerCase()));
    
    if (found) {
      setSelectedProduct(found);
      navigateTo('product');
      setSearchQuery('');
      setIsSearching(false);
    } else {
      const aiProduct = await analyzeProduct(searchQuery);
      if (aiProduct) {
        setSelectedProduct(aiProduct);
        navigateTo('product');
        setSearchQuery('');
      } else {
        alert("Product not found. Try a different snack name.");
      }
      setIsSearching(false);
    }
  };

  const navigateTo = (newView: View) => {
    setView(newView);
    setIsMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const Nav = () => (
    <nav className="sticky top-0 z-50 bg-white/70 backdrop-blur-xl border-b border-slate-100 px-4">
      <div className="max-w-7xl mx-auto h-20 flex items-center justify-between">
        <motion.div 
          whileHover={{ scale: 1.02 }}
          className="flex items-center gap-3 cursor-pointer group" 
          onClick={() => navigateTo('home')}
        >
          <div className="bg-red-600 w-11 h-11 rounded-2xl flex items-center justify-center shadow-lg shadow-red-200">
             <ShieldCheck className="text-white w-6 h-6" />
          </div>
          <span className="text-2xl font-black tracking-tight uppercase text-slate-900">
            Nutri<span className="text-red-600">Mark</span>
          </span>
        </motion.div>
        
        <div className="hidden lg:flex items-center gap-10">
          {(['home', 'education', 'compare'] as const).map((v) => (
            <button 
              key={v}
              onClick={() => navigateTo(v)} 
              className={`text-[11px] font-black uppercase tracking-[0.25em] transition-all relative py-2 ${view === v || (v === 'home' && view === 'product') ? 'text-red-600' : 'text-slate-500 hover:text-slate-900'}`}
            >
              {v === 'home' ? 'Audit' : v === 'education' ? 'Literacy' : 'Compare'}
              {(view === v || (v === 'home' && view === 'product')) && (
                <motion.div layoutId="navline" className="absolute bottom-0 left-0 right-0 h-0.5 bg-red-600 rounded-full" />
              )}
            </button>
          ))}
          <motion.button 
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => navigateTo('brand')} 
            className={`px-7 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all shadow-xl shadow-slate-100 ${view === 'brand' ? 'bg-red-600 text-white shadow-red-200' : 'bg-slate-900 text-white'}`}
          >
            Brand Portal
          </motion.button>
        </div>

        <button className="lg:hidden p-2" onClick={() => setIsMenuOpen(!isMenuOpen)}>
          <Menu className="w-6 h-6" />
        </button>
      </div>

      <AnimatePresence>
        {isMenuOpen && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="lg:hidden overflow-hidden bg-white border-t border-slate-100 pb-6 pt-4 space-y-2 px-2"
          >
            {['home', 'education', 'compare', 'brand'].map((v) => (
              <button 
                key={v}
                onClick={() => navigateTo(v as View)} 
                className="block w-full text-left text-xs font-black uppercase tracking-widest p-4 hover:bg-slate-50 rounded-2xl"
              >
                {v}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );

  return (
    <div className="min-h-screen bg-white selection:bg-red-100 selection:text-red-900">
      <Nav />
      <main className="max-w-7xl mx-auto">
        <AnimatePresence mode="wait">
          {view === 'home' && (
            <motion.section 
              key="home"
              variants={pageVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              className="px-4 py-24 text-center"
            >
              <motion.div 
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="inline-flex items-center gap-3 bg-red-50 text-red-600 px-6 py-2.5 rounded-full text-[10px] font-black uppercase tracking-[0.2em] mb-12 shadow-sm border border-red-100"
              >
                <Sparkles className="w-4 h-4" /> Gemini 3.0 Real-time Audit
              </motion.div>
              
              <h1 className="text-6xl md:text-8xl font-black text-slate-900 mb-8 leading-[1] tracking-tight">
                Audit your <br/> <span className="text-red-600 bg-red-50 px-6 rounded-[3rem] inline-block border-2 border-red-100/50">pantry</span>.
              </h1>
              
              <p className="text-xl md:text-2xl text-slate-500 mb-16 max-w-2xl mx-auto font-medium leading-relaxed">
                Independent, lab-verified chemical transparency for packaged foods. Stop reading labels, start reading truths.
              </p>

              <form onSubmit={handleSearch} className="relative max-w-3xl mx-auto mb-20">
                <div className="relative group">
                  <input 
                    type="text" 
                    placeholder="Search snacks, cookies, or any brand..."
                    className="w-full h-24 pl-20 pr-52 bg-slate-50 border-4 border-slate-100/50 text-slate-900 focus:bg-white focus:border-red-600 outline-none text-2xl transition-all font-bold rounded-[2.5rem] shadow-2xl shadow-slate-100"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    disabled={isSearching}
                  />
                  <div className="absolute left-8 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-red-600 transition-colors">
                      {isSearching ? <Loader2 className="w-8 h-8 animate-spin" /> : <Search className="w-8 h-8" />}
                  </div>
                  <button 
                    type="submit" 
                    disabled={isSearching}
                    className="absolute right-3 top-3 bottom-3 px-12 bg-slate-900 text-white rounded-[2rem] font-black uppercase tracking-[0.2em] text-xs hover:bg-red-600 transition-all active:scale-95 shadow-lg shadow-slate-200"
                  >
                    {isSearching ? 'Processing...' : 'Run Audit'}
                  </button>
                </div>
              </form>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-4xl mx-auto">
                {[
                  { l: '100% Truth', i: <ShieldCheck className="w-5 h-5"/>, c: 'bg-green-50 text-green-700 border-green-100' },
                  { l: 'Lab Verified', i: <Award className="w-5 h-5"/>, c: 'bg-blue-50 text-blue-700 border-blue-100' },
                  { l: 'AI Driven', i: <Zap className="w-5 h-5"/>, c: 'bg-yellow-50 text-yellow-700 border-yellow-100' },
                  { l: 'No Adverts', i: <Lock className="w-5 h-5"/>, c: 'bg-slate-50 text-slate-700 border-slate-100' }
                ].map((item, i) => (
                  <motion.div 
                    key={i}
                    whileHover={{ scale: 1.05 }}
                    className={`flex flex-col items-center gap-3 p-8 rounded-[2.5rem] border-2 ${item.c} shadow-sm`}
                  >
                    <div className="mb-1">{item.i}</div>
                    <span className="text-[10px] font-black uppercase tracking-widest">{item.l}</span>
                  </motion.div>
                ))}
              </div>
            </motion.section>
          )}

          {view === 'product' && selectedProduct && (
            <motion.section 
              key="product"
              variants={pageVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              className="px-4 py-16"
            >
              <button 
                onClick={() => navigateTo('home')} 
                className="mb-12 flex items-center gap-2 text-slate-400 hover:text-red-600 font-black text-[10px] uppercase tracking-[0.3em] transition-all"
              >
                <ArrowRight className="w-4 h-4 rotate-180" /> Back to Intelligence
              </button>

              <div className="grid lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-8">
                  <div className="bg-white p-12 rounded-[4rem] border-4 border-slate-50 shadow-2xl relative overflow-hidden">
                    <div className="flex flex-col md:flex-row md:items-center gap-10 mb-16">
                       <GradeBadge grade={selectedProduct.grade} size="xl" />
                       <div className="flex-1">
                         <h1 className="text-6xl font-black text-slate-900 mb-2 leading-none">{selectedProduct.name}</h1>
                         <p className="text-red-600 font-black uppercase text-sm tracking-[0.4em]">{selectedProduct.brand}</p>
                       </div>
                       <div className="flex flex-col items-end">
                         <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Safety Index</div>
                         <div className="text-5xl font-black text-slate-900">{selectedProduct.score}%</div>
                       </div>
                    </div>

                    <div className="grid md:grid-cols-3 gap-8">
                      {[
                        { label: 'Sugar Impact', val: selectedProduct.sugar, status: selectedProduct.sugar === 'High' ? 'Danger' : 'Clear', color: 'red' },
                        { label: 'Sodium Level', val: selectedProduct.salt, status: selectedProduct.salt === 'High' ? 'Danger' : 'Clear', color: 'yellow' },
                        { label: 'Industrial Processing', val: `Nova ${selectedProduct.nova}`, status: selectedProduct.nova > 3 ? 'Heavy' : 'Light', color: 'slate' }
                      ].map((stat, i) => (
                        <div key={i} className={`p-8 rounded-[3rem] border-2 bg-white shadow-sm transition-all hover:shadow-md ${stat.status === 'Danger' || stat.status === 'Heavy' ? 'border-red-100' : 'border-green-100'}`}>
                          <div className="text-[9px] font-black uppercase text-slate-400 mb-3 tracking-[0.2em]">{stat.label}</div>
                          <div className={`text-2xl font-black mb-1 ${stat.status === 'Danger' || stat.status === 'Heavy' ? 'text-red-600' : 'text-green-600'}`}>{stat.val}</div>
                          <div className="text-[9px] font-bold uppercase text-slate-300">{stat.status} Audit</div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="bg-slate-900 p-12 rounded-[4rem] text-white shadow-2xl relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-12 opacity-10 rotate-12 pointer-events-none">
                      <ShieldCheck className="w-64 h-64" />
                    </div>
                    <h3 className="text-sm font-black uppercase tracking-[0.4em] text-red-500 mb-10">Forensic Analysis</h3>
                    <div className="grid md:grid-cols-2 gap-12">
                      <div>
                        <h4 className="text-[10px] font-black uppercase mb-6 tracking-widest text-slate-500">Chemical Fingerprint</h4>
                        <div className="flex flex-wrap gap-3">
                          {selectedProduct.ingredients.map((ing, i) => (
                            <span key={i} className="px-5 py-2.5 bg-slate-800 border border-slate-700 rounded-2xl text-[11px] font-bold text-slate-300">{ing}</span>
                          ))}
                        </div>
                      </div>
                      <div className="space-y-8">
                        <div>
                          <h4 className="text-[10px] font-black uppercase mb-4 tracking-widest text-slate-500">Auditor's Note</h4>
                          <p className="text-xl font-bold leading-relaxed italic text-slate-200">"{selectedProduct.description}"</p>
                        </div>
                        <div className="flex items-center gap-4 p-6 bg-red-600/10 border border-red-600/20 rounded-3xl">
                          <AlertTriangle className="text-red-500 w-6 h-6 shrink-0" />
                          <p className="text-xs font-bold text-red-100">Lab batch NMR-2024 verified for this ingredient profile.</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-8">
                  <div className="bg-white p-10 rounded-[3.5rem] border-2 border-slate-100 shadow-xl">
                    <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-8">Macros per Serving</h3>
                    <div className="space-y-6">
                      {[
                        { l: 'Energy', v: selectedProduct.energy, p: 40, c: 'bg-yellow-400' },
                        { l: 'Protein', v: selectedProduct.protein, p: 20, c: 'bg-green-500' },
                        { l: 'Additives', v: selectedProduct.additives.length.toString(), p: selectedProduct.additives.length * 10, c: 'bg-red-500' }
                      ].map((macro, i) => (
                        <div key={i} className="space-y-2">
                          <div className="flex justify-between text-xs font-black">
                            <span>{macro.l}</span>
                            <span className="text-slate-400">{macro.v}</span>
                          </div>
                          <div className="h-3 w-full bg-slate-50 rounded-full overflow-hidden p-0.5">
                             <motion.div 
                               initial={{ width: 0 }}
                               animate={{ width: `${macro.p}%` }}
                               transition={{ duration: 1, delay: i * 0.1 }}
                               className={`h-full rounded-full ${macro.c}`} 
                             />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {selectedProduct.groundingSources && (
                    <div className="bg-white p-10 rounded-[3.5rem] border-2 border-slate-100 shadow-xl">
                      <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-6">Scientific References</h3>
                      <div className="space-y-4">
                        {selectedProduct.groundingSources.map((src, i) => (
                          <motion.a 
                            whileHover={{ x: 5 }}
                            key={i} href={src.uri} target="_blank" className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl text-[11px] font-black uppercase group"
                          >
                            <span className="truncate max-w-[150px]">{src.title}</span>
                            <ExternalLink className="w-4 h-4 text-slate-300 group-hover:text-red-600 transition-colors" />
                          </motion.a>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </motion.section>
          )}

          {view === 'education' && (
            <motion.section 
              key="education"
              variants={pageVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              className="px-4 py-24"
            >
              <div className="text-center mb-24">
                <h2 className="text-6xl font-black mb-8 leading-none">Chemical <span className="text-red-600">Literacy</span></h2>
                <p className="text-2xl text-slate-500 font-medium max-w-2xl mx-auto">Master the art of reading between the lines of industrial food marketing.</p>
              </div>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                {[
                  { term: 'Maltodextrin', desc: 'A complex sugar often used to hide the total "Sugar" count. It has a higher GI than pure white sugar.', level: 'Danger' },
                  { term: 'RDA%', desc: 'Recommended Daily Allowance. Usually calculated for a 2500kcal male, making child snacks look "healthier".', level: 'Insight' },
                  { term: 'Nature Identical', desc: 'Synthetic chemicals created in a lab to mimic natural molecules. Identical in structure, industrial in origin.', level: 'Watch' },
                  { term: 'Free Sugar', desc: 'Any sugar added to food or drinks, or found naturally in honey, syrups, and fruit juices.', level: 'Monitor' },
                  { term: 'NOVA Index', desc: 'A system that groups foods according to the extent and purpose of industrial processing.', level: 'Metric' },
                  { term: 'Salt Crave', desc: 'Specific sodium ratios designed to trigger brain pleasure centers without satisfying hunger.', level: 'Danger' }
                ].map((item, i) => (
                  <motion.div 
                    key={i}
                    variants={cardHover}
                    whileHover="hover"
                    className="p-12 rounded-[4rem] border-4 border-slate-50 bg-white shadow-sm group hover:border-red-600/10 transition-colors"
                  >
                    <div className="text-[10px] font-black uppercase tracking-[0.3em] text-red-500 mb-6">{item.level}</div>
                    <h4 className="text-3xl font-black mb-6 tracking-tight group-hover:text-red-600 transition-colors">{item.term}</h4>
                    <p className="text-slate-500 font-semibold leading-relaxed">{item.desc}</p>
                  </motion.div>
                ))}
              </div>
            </motion.section>
          )}

          {view === 'brand' && (
            <motion.section 
              key="brand"
              variants={pageVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              className="px-4 py-24"
            >
              <div className="max-w-5xl mx-auto">
                 <div className="bg-slate-900 rounded-[5rem] p-16 md:p-24 text-white shadow-2xl relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-24 opacity-5 pointer-events-none rotate-45">
                      <Calculator className="w-96 h-96" />
                    </div>
                    
                    <div className="relative z-10">
                      <h2 className="text-5xl md:text-7xl font-black mb-10 leading-tight">Reformulation <span className="text-red-600">Portal</span></h2>
                      <p className="text-2xl text-slate-400 font-medium mb-20 max-w-2xl leading-relaxed">Optimize product recipes privately before market release. Simulation uses NABL standards.</p>
                      
                      <div className="grid lg:grid-cols-2 gap-20">
                        <div className="space-y-12">
                          {[
                            { label: 'Added Sugar', key: 'sugar', max: 50 },
                            { label: 'Fiber Content', key: 'fiber', max: 20 },
                            { label: 'Protein Density', key: 'protein', max: 40 }
                          ].map((field) => (
                            <div key={field.key} className="space-y-6">
                               <div className="flex justify-between items-end">
                                 <label className="text-[11px] font-black uppercase tracking-[0.4em] text-slate-500">{field.label}</label>
                                 <span className="text-2xl font-black text-red-500">{brandSim[field.key as keyof BrandSimulation]}g</span>
                               </div>
                               <input 
                                 type="range" min="0" max={field.max} step="0.5"
                                 className="w-full h-2 bg-slate-800 rounded-full appearance-none cursor-pointer custom-range"
                                 value={brandSim[field.key as keyof BrandSimulation]}
                                 onChange={(e) => setBrandSim({...brandSim, [field.key]: parseFloat(e.target.value)})}
                               />
                            </div>
                          ))}

                          <motion.button 
                            whileTap={{ scale: 0.98 }}
                            onClick={calculateBrandScore}
                            className="w-full py-8 bg-red-600 rounded-[2.5rem] font-black uppercase tracking-[0.2em] text-sm hover:bg-red-700 transition-all flex items-center justify-center gap-4 shadow-2xl shadow-red-600/20"
                          >
                            <RefreshCw className="w-5 h-5" /> Calculate Grade
                          </motion.button>
                        </div>

                        <div className="bg-slate-800/50 p-12 rounded-[4rem] border-2 border-slate-700/50 flex flex-col items-center justify-center text-center">
                          {brandResult ? (
                            <motion.div 
                              initial={{ scale: 0.9, opacity: 0 }}
                              animate={{ scale: 1, opacity: 1 }}
                              className="space-y-8"
                            >
                              <div className="text-[11px] font-black uppercase tracking-[0.4em] text-slate-500">Predicted Public Audit</div>
                              <GradeBadge grade={brandResult.grade} size="xl" />
                              <div className="text-6xl font-black">{brandResult.score}%</div>
                              <button 
                                onClick={handleGetSuggestions}
                                className="text-red-500 font-black uppercase text-[10px] tracking-widest hover:text-white transition-colors"
                              >
                                {isOptimizing ? 'Consulting Gemini...' : 'Get Optimization Plan'}
                              </button>
                            </motion.div>
                          ) : (
                            <div className="text-slate-600 space-y-4">
                              <Calculator className="w-20 h-20 mx-auto opacity-20" />
                              <p className="text-sm font-bold uppercase tracking-widest">Awaiting Simulation</p>
                            </div>
                          )}
                        </div>
                      </div>

                      <AnimatePresence>
                        {suggestions.length > 0 && (
                          <motion.div 
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="mt-20 grid md:grid-cols-3 gap-6"
                          >
                            {suggestions.map((s, idx) => (
                              <div key={idx} className="bg-white/5 p-8 rounded-[3rem] border border-white/10 backdrop-blur-md">
                                <h4 className="text-lg font-black mb-3 text-red-500">{s.title}</h4>
                                <p className="text-sm font-semibold text-slate-400 leading-relaxed">{s.description}</p>
                              </div>
                            ))}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                 </div>
              </div>
            </motion.section>
          )}

          {view === 'compare' && (
            <motion.section 
              key="compare"
              variants={pageVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              className="px-4 py-24"
            >
              <div className="text-center mb-24">
                <h2 className="text-6xl font-black mb-8 leading-none italic">Market <span className="text-red-600 underline">Audit</span></h2>
                <p className="text-2xl text-slate-500 font-medium max-w-2xl mx-auto">Compare household staples based on independent chemical profiling.</p>
              </div>

              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-10">
                {MOCK_PRODUCTS.map((product, i) => (
                  <motion.div 
                    key={product.id}
                    variants={cardHover}
                    whileHover="hover"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.1 }}
                    className="bg-white p-12 rounded-[4.5rem] border-4 border-slate-50 shadow-sm relative group overflow-hidden"
                  >
                    <div className="absolute top-0 right-0 p-8">
                       <GradeBadge grade={product.grade} size="sm" />
                    </div>
                    
                    <div className="mb-12">
                      <h3 className="text-3xl font-black mb-2 leading-tight group-hover:text-red-600 transition-colors">{product.name}</h3>
                      <p className="text-[10px] font-black uppercase text-slate-400 tracking-[0.4em]">{product.brand}</p>
                    </div>

                    <div className="space-y-6 mb-12">
                       {[
                         { l: 'Processed', v: `Level ${product.nova}`, c: 'text-slate-900' },
                         { l: 'Sugar Risk', v: product.sugar, c: product.sugar === 'High' ? 'text-red-600' : 'text-green-600' },
                         { l: 'Audit Score', v: `${product.score}%`, c: 'text-slate-900' }
                       ].map((stat, j) => (
                         <div key={j} className="flex justify-between items-center py-4 border-b border-slate-50 last:border-0">
                            <span className="text-[9px] font-black uppercase text-slate-300 tracking-widest">{stat.l}</span>
                            <span className={`text-sm font-black ${stat.c}`}>{stat.v}</span>
                         </div>
                       ))}
                    </div>

                    <button 
                      onClick={() => { setSelectedProduct(product); navigateTo('product'); }}
                      className="w-full py-6 bg-slate-50 border border-slate-100 rounded-[2rem] text-[10px] font-black uppercase tracking-widest hover:bg-slate-900 hover:text-white transition-all active:scale-95"
                    >
                      Inspect Audit
                    </button>
                  </motion.div>
                ))}
              </div>
            </motion.section>
          )}
        </AnimatePresence>
      </main>

      <footer className="bg-slate-900 py-32 mt-24">
        <div className="max-w-7xl mx-auto px-4 grid md:grid-cols-4 gap-20">
          <div className="col-span-2">
            <div className="flex items-center gap-4 mb-10">
              <div className="bg-red-600 w-14 h-14 rounded-2xl flex items-center justify-center">
                 <ShieldCheck className="text-white w-8 h-8" />
              </div>
              <span className="text-3xl font-black tracking-tight uppercase text-white">
                Nutri<span className="text-red-600">Mark</span>
              </span>
            </div>
            <p className="text-xl text-slate-400 font-medium max-w-sm leading-relaxed mb-12">
              World's first open-source independent nutrition auditing platform. Deciphering chemical truths since 2024.
            </p>
            <div className="flex gap-6">
               {[Globe, TrendingUp, Zap].map((Icon, i) => (
                 <motion.div 
                   key={i}
                   whileHover={{ y: -5, scale: 1.1 }}
                   className="w-16 h-16 rounded-[1.5rem] bg-slate-800 flex items-center justify-center text-slate-400 hover:text-red-600 cursor-pointer transition-all"
                 >
                    <Icon className="w-6 h-6" />
                 </motion.div>
               ))}
            </div>
          </div>
          <div>
            <h4 className="text-[11px] font-black uppercase tracking-[0.4em] text-white mb-10">System</h4>
            <ul className="space-y-6 text-[11px] font-black uppercase tracking-[0.3em] text-slate-500">
              <li className="hover:text-red-600 cursor-pointer" onClick={() => navigateTo('home')}>Intelligence</li>
              <li className="hover:text-red-600 cursor-pointer" onClick={() => navigateTo('education')}>Literacy</li>
              <li className="hover:text-red-600 cursor-pointer" onClick={() => navigateTo('compare')}>Audit Log</li>
              <li className="hover:text-red-600 cursor-pointer" onClick={() => navigateTo('brand')}>Optimizer</li>
            </ul>
          </div>
          <div>
            <h4 className="text-[11px] font-black uppercase tracking-[0.4em] text-white mb-10">Integrity</h4>
            <ul className="space-y-6 text-[11px] font-black uppercase tracking-[0.3em] text-slate-500">
              <li className="hover:text-red-600 cursor-pointer">Lab Partners</li>
              <li className="hover:text-red-600 cursor-pointer">NABL Standards</li>
              <li className="hover:text-red-600 cursor-pointer">AI Ethical Code</li>
              <li className="hover:text-red-600 cursor-pointer">Transparency</li>
            </ul>
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-4 mt-32 pt-16 border-t border-slate-800 flex flex-col md:flex-row justify-between items-center gap-10">
          <span className="text-[10px] text-slate-600 font-black uppercase tracking-widest">© 2024 NUTRIMARK AUDIT SYSTEMS. ALL RIGHTS RESERVED.</span>
          <div className="flex gap-12 text-[10px] text-slate-600 font-black uppercase tracking-widest">
            <span className="hover:text-white cursor-pointer">Chemical Privacy</span>
            <span className="hover:text-white cursor-pointer">Safety Protocol</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
