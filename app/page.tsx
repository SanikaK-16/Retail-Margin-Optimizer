'use client'
import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { getOptimizationAdvice } from '@/lib/optimizer';
import {
  TrendingUp, ShoppingBag, Target, AlertCircle,
  CheckCircle2, Edit3, Save, X, RefreshCcw, Info, Plus,
  MoreVertical, Trash2
} from 'lucide-react';

export default function Dashboard() {
  // --- STATE MANAGEMENT ---
  const [products, setProducts] = useState<any[]>([]);
  const [simulations, setSimulations] = useState<{ [key: string]: number }>({});
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<any>(null);
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null);

  // New Product Modal State
  const [isAdding, setIsAdding] = useState(false);
  const [newProduct, setNewProduct] = useState({
    name: '',
    sku: '', 
    category: 'General',
    cost_price: '',
    selling_price: '',
    market_price: '',
    monthly_volume: '100'
  });

  // --- DATA ACTIONS ---
  async function fetchData() {
    const { data } = await supabase.from('products').select('*').order('created_at', { ascending: false });
    if (data) {
      setProducts(data);
      const initialSims = {};
      data.forEach(p => initialSims[p.id] = p.discount_percent || 0);
      setSimulations(initialSims);
    }
  }

  useEffect(() => { fetchData(); }, []);

  const handleUpdate = async () => {
    const { error } = await supabase
      .from('products')
      .update({
        name: editForm.name,
        sku: editForm.sku,
        cost_price: parseFloat(editForm.cost_price),
        selling_price: parseFloat(editForm.selling_price),
        market_price: parseFloat(editForm.market_price),
        monthly_volume: parseInt(editForm.monthly_volume)
      })
      .eq('id', editingId);

    if (!error) {
      setEditingId(null);
      fetchData();
    } else {
      alert("Error updating: " + error.message);
    }
  };

  const handleAddProduct = async () => {
    // Generate SKU if user left it blank to prevent DB errors
    const finalSku = newProduct.sku || "SKU-" + Math.random().toString(36).substring(2, 8).toUpperCase();

    const { error } = await supabase.from('products').insert([{
      name: newProduct.name,
      sku: finalSku,
      category: newProduct.category,
      cost_price: parseFloat(newProduct.cost_price),
      selling_price: parseFloat(newProduct.selling_price),
      market_price: parseFloat(newProduct.market_price),
      monthly_volume: parseInt(newProduct.monthly_volume)
    }]);

    if (!error) {
      setIsAdding(false);
      fetchData();
      setNewProduct({ name: '', sku: '', category: 'General', cost_price: '', selling_price: '', market_price: '', monthly_volume: '100' });
    } else {
      alert("Error adding product: " + error.message);
    }
  };

  const handleDeleteProduct = async (id: string) => {
    const confirmDelete = window.confirm("Are you sure you want to permanently delete this product from your inventory?");
    if (!confirmDelete) return;

    const { error } = await supabase
      .from('products')
      .delete()
      .eq('id', id);

    if (!error) {
      fetchData();
    } else {
      alert("Error deleting product: " + error.message);
    }
  };

  // --- CALCULATIONS ---
  const totalPortfolioProfit = products.reduce((acc, product) => {
    const discount = simulations[product.id] || 0;
    const advice = getOptimizationAdvice(product, discount);
    const profitValue = parseInt(advice.totalProfit.replace(/,/g, '')) || 0;
    return acc + profitValue;
  }, 0);

  return (
    <main className="min-h-screen bg-[#FDFCFB] p-4 md:p-10 font-sans text-slate-900 pb-20">
      <div className="max-w-4xl mx-auto">

        {/* 1. HEADER SECTION */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-black text-[#b34700] mb-2 tracking-tight flex items-center gap-2">
              <TrendingUp size={36} /> Margin Optimizer
            </h1>
            <p className="text-slate-500 font-medium tracking-tight">Interactive Price Simulator & Profit Insight Tool</p>
          </div>
          <button onClick={fetchData} className="p-4 bg-white border rounded-full hover:bg-slate-50 shadow-sm transition-all active:scale-90">
            <RefreshCcw size={20} className="text-[#b34700]" />
          </button>
        </div>

        {/* 2. GLOBAL STATS CARD */}
        <div className="bg-slate-900 rounded-[40px] p-8 mb-10 text-white flex flex-col md:flex-row justify-between items-center shadow-2xl border-b-8 border-[#b34700]">
          <div>
            <p className="text-slate-400 text-[10px] font-black uppercase tracking-[0.2em] mb-2">Total Estimated Portfolio Profit</p>
            <h2 className="text-5xl font-black text-white tracking-tighter">
              ₹{totalPortfolioProfit.toLocaleString('en-IN')}
              <span className="text-xl text-green-400 ml-2">/mo</span>
            </h2>
          </div>
          <div className="mt-4 md:mt-0 text-center md:text-right">
            <div className="inline-flex items-center gap-2 bg-white/10 px-4 py-2 rounded-full border border-white/10">
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
              <span className="text-xs font-bold text-slate-300">Live Simulation Active</span>
            </div>
          </div>
        </div>

        {/* 3. ADD PRODUCT ACTION */}
        <button
          onClick={() => setIsAdding(true)}
          className="w-full mb-12 py-6 border-4 border-dashed border-slate-200 rounded-[40px] text-slate-400 font-black uppercase tracking-widest hover:border-[#b34700] hover:text-[#b34700] hover:bg-orange-50/50 transition-all flex items-center justify-center gap-3 group"
        >
          <div className="bg-slate-100 group-hover:bg-[#b34700] group-hover:text-white p-2 rounded-full transition-colors">
            <Plus size={24} />
          </div>
          Add New Product to Catalog
        </button>

        {/* 4. PRODUCT LIST */}
        <div className="space-y-12">
          {products.map((product) => {
            const isEditing = editingId === product.id;
            const currentDiscount = simulations[product.id] || 0;
            const advice = getOptimizationAdvice(product, currentDiscount);
            const index = parseInt(advice.priceIndex);
            const breakEvenDiscount = (1 - (parseFloat(product.cost_price) / parseFloat(product.selling_price))) * 100;

            return (
              <div key={product.id} className="bg-white rounded-[40px] shadow-2xl shadow-slate-200/50 border border-slate-100 overflow-hidden transition-all duration-500 animate-in fade-in duration-300">

                {/* PRODUCT HEADER */}
                <div className="bg-[#b34700] p-6 text-white flex justify-between items-center shadow-lg">
                  {isEditing ? (
                    <div className="flex gap-4 w-1/2">
                      <input
                        className="bg-white/20 border border-white/30 rounded px-3 py-1 text-xl font-bold outline-none flex-1"
                        value={editForm.name}
                        onChange={e => setEditForm({ ...editForm, name: e.target.value })}
                        placeholder="Name"
                      />
                      <input
                        className="bg-white/20 border border-white/30 rounded px-3 py-1 text-sm font-bold outline-none w-24"
                        value={editForm.sku}
                        onChange={e => setEditForm({ ...editForm, sku: e.target.value })}
                        placeholder="SKU"
                      />
                    </div>
                  ) : (
                    <div>
                      <div className="flex gap-2 items-center">
                        <span className="text-[10px] font-black uppercase opacity-70 tracking-widest bg-black/10 px-2 py-0.5 rounded">{product.category}</span>
                        <span className="text-[10px] font-bold opacity-50 uppercase tracking-widest">SKU: {product.sku}</span>
                      </div>
                      <h2 className="text-2xl font-extrabold tracking-tight mt-1">{product.name}</h2>
                    </div>
                  )}

                  <div className="flex items-center gap-3">
                    {isEditing ? (
                      <div className="flex gap-2">
                        <button onClick={handleUpdate} className="bg-white text-[#b34700] p-2.5 rounded-full hover:bg-green-50 shadow-lg"><Save size={20} /></button>
                        <button onClick={() => setEditingId(null)} className="bg-white/10 p-2.5 rounded-full hover:bg-red-500 border border-white/20"><X size={20} /></button>
                      </div>
                    ) : (
                      <>
                        <button onClick={() => { setEditingId(product.id); setEditForm({ ...product }); }} className="bg-white/20 p-2.5 rounded-full hover:bg-white/30 border border-white/20 transition-all">
                          <Edit3 size={20} />
                        </button>
                        
                        {/* 3 Dots Actions Dropdown */}
                        <div className="relative">
                          <button 
                            onClick={() => setActiveMenuId(activeMenuId === product.id ? null : product.id)}
                            className="bg-white/20 p-2.5 rounded-full hover:bg-white/30 border border-white/20 transition-all"
                          >
                            <MoreVertical size={20} />
                          </button>

                          {activeMenuId === product.id && (
                            <div className="absolute right-0 mt-2 w-36 bg-white rounded-2xl shadow-xl border border-slate-100 z-10 py-1.5 text-slate-800 animate-in fade-in slide-in-from-top-1 duration-150">
                              <button
                                onClick={() => {
                                  handleDeleteProduct(product.id);
                                  setActiveMenuId(null);
                                }}
                                className="w-full text-left px-4 py-2.5 text-xs text-red-600 hover:bg-red-50 flex items-center gap-2 font-black uppercase tracking-wider transition-all"
                              >
                                <Trash2 size={14} /> Delete Card
                              </button>
                            </div>
                          )}
                        </div>
                      </>
                    )}
                  </div>
                </div>

                <div className="p-8 space-y-10">
                  {/* EDIT MODE FIELDS */}
                  {isEditing && (
                    <div className="bg-orange-50 p-8 rounded-[32px] border border-orange-200 grid grid-cols-1 md:grid-cols-2 gap-6 shadow-inner animate-in zoom-in duration-300">
                      <div className="space-y-1">
                        <label className="text-[10px] font-black text-orange-500 uppercase">Cost Price (₹)</label>
                        <input type="number" className="w-full bg-white border-2 border-orange-100 p-3 rounded-2xl font-bold focus:border-orange-400 outline-none" value={editForm.cost_price} onChange={e => setEditForm({ ...editForm, cost_price: e.target.value })} />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-black text-orange-500 uppercase">Selling Price (₹)</label>
                        <input type="number" className="w-full bg-white border-2 border-orange-100 p-3 rounded-2xl font-bold focus:border-orange-400 outline-none" value={editForm.selling_price} onChange={e => setEditForm({ ...editForm, selling_price: e.target.value })} />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-black text-orange-500 uppercase">Market Avg (₹)</label>
                        <input type="number" className="w-full bg-white border-2 border-orange-100 p-3 rounded-2xl font-bold focus:border-orange-400 outline-none" value={editForm.market_price} onChange={e => setEditForm({ ...editForm, market_price: e.target.value })} />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-black text-orange-500 uppercase">Monthly Volume</label>
                        <input type="number" className="w-full bg-white border-2 border-orange-100 p-3 rounded-2xl font-bold focus:border-orange-400 outline-none" value={editForm.monthly_volume} onChange={e => setEditForm({ ...editForm, monthly_volume: e.target.value })} />
                      </div>
                    </div>
                  )}

                  {/* 1. SLIDER */}
                  <div className={`space-y-4 ${isEditing ? 'opacity-20' : ''}`}>
                    <div className="flex justify-between items-center">
                      <h3 className="font-bold text-slate-800 uppercase text-xs tracking-widest">1. Price Simulation Slider</h3>
                      <div className="text-right">
                        <span className="bg-[#ffe0cc] text-[#b34700] px-4 py-1 rounded-full font-black text-lg">{currentDiscount}% OFF</span>
                        {currentDiscount > breakEvenDiscount && (
                          <p className="text-[10px] font-black text-red-600 mt-1 flex items-center gap-1 justify-end animate-pulse">
                            <AlertCircle size={12} /> BELOW COST PRICE
                          </p>
                        )}
                      </div>
                    </div>
                    <input type="range" min="0" max="50" step="1"
                      className="w-full h-4 bg-slate-100 rounded-full appearance-none cursor-pointer accent-[#b34700]"
                      value={currentDiscount}
                      onChange={(e) => setSimulations({ ...simulations, [product.id]: parseInt(e.target.value) })}
                    />
                  </div>

                  {/* 2. MARKET FIT ANALYSIS WITH UPDATED LABELS */}
                  <div className={`space-y-4 bg-slate-50 p-6 rounded-[32px] ${isEditing ? 'opacity-20' : ''}`}>
                    <div className="flex justify-between items-center">
                      <h3 className="font-bold text-slate-800 text-xs uppercase tracking-widest flex items-center gap-2">
                        <Target size={16} className="text-blue-500"/> 2. Market Fit Analysis
                      </h3>
                      <span className="text-[10px] font-black bg-white px-2 py-1 rounded-lg border border-slate-200 text-slate-500">
                        INDEX: {index}
                      </span>
                    </div>

                    <div className="relative h-10 pt-4">
                      <div className="h-2.5 w-full bg-slate-200 rounded-full flex overflow-hidden">
                        <div className="w-1/3 bg-blue-300"></div>
                        <div className="w-1/3 bg-green-400"></div>
                        <div className="w-1/3 bg-orange-400"></div>
                      </div>
                      <div className="absolute top-2 transition-all duration-700" style={{ left: `${Math.min(Math.max(index - 50, 0), 95)}%` }}>
                        <div className="w-5 h-5 bg-slate-900 border-2 border-white rounded-full shadow-xl"></div>
                      </div>
                    </div>

                    <div className="flex justify-between text-[9px] font-black text-slate-400 uppercase tracking-widest px-1">
                      <div className="text-left">
                          <p>Underpriced</p>
                          <p className="text-blue-400 leading-none">Budget Zone</p>
                      </div>
                      <div className="text-center">
                          <p className="text-green-600">Competitive</p>
                          <p className="leading-none">Optimal Fit</p>
                      </div>
                      <div className="text-right">
                          <p>Overpriced</p>
                          <p className="text-orange-400 leading-none">Premium Zone</p>
                      </div>
                    </div>
                  </div>

                  {/* 4. STRATEGIC VERDICT SECTION */}
                  {!isEditing && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 animate-in slide-in-from-bottom-2 duration-500">
                      
                      {/* Financial Summary */}
                      <div className="border-2 border-slate-100 p-6 rounded-[32px] bg-white flex flex-col justify-center gap-4">
                        <div className="flex justify-between items-center border-b pb-3 border-slate-50">
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Effective Price</p>
                            <p className="text-2xl font-black text-slate-800 tracking-tighter">₹{advice.effectivePrice}</p>
                        </div>
                        <div className="flex justify-between items-center">
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Est. Monthly Volume</p>
                            <p className="text-2xl font-black text-slate-800 tracking-tighter">{advice.simulatedVolume} Units</p>
                        </div>
                      </div>

                      {/* AI Recommendation Card */}
                      <div className={`p-8 rounded-[32px] border-2 shadow-sm transition-all duration-500 flex flex-col justify-between ${advice.color}`}>
                        <div>
                            <div className="flex items-center gap-2 mb-2">
                              <Info size={16} />
                              <p className="font-black text-lg tracking-tight uppercase">{advice.message}</p>
                            </div>
                            <p className="text-sm font-medium leading-relaxed opacity-80 mb-6">
                              {advice.description}
                            </p>
                        </div>
                        
                        <div className="bg-white/60 backdrop-blur-sm px-6 py-4 rounded-2xl border border-white/50 shadow-inner">
                            <p className="text-[10px] font-black uppercase opacity-60 tracking-widest mb-1 text-center">Projected Monthly Profit</p>
                            <p className="text-3xl font-black tracking-tighter text-center">₹{advice.totalProfit}</p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* MODAL */}
      {isAdding && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-[40px] p-10 max-w-lg w-full shadow-2xl border border-white/20 animate-in zoom-in duration-200">
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-3xl font-black tracking-tighter text-slate-800">New Product</h2>
              <button onClick={() => setIsAdding(false)} className="p-2 hover:bg-slate-100 rounded-full transition-colors"><X /></button>
            </div>

            <div className="space-y-5">
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase ml-2">Product Name</label>
                <input placeholder="Ex: Premium Coffee Beans" className="w-full p-4 bg-slate-50 border-2 border-slate-100 rounded-2xl font-bold outline-none focus:border-[#b34700]" onChange={e => setNewProduct({ ...newProduct, name: e.target.value })} />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase ml-2">SKU Identifier</label>
                <input placeholder="Ex: COF-001" className="w-full p-4 bg-slate-50 border-2 border-slate-100 rounded-2xl font-bold outline-none focus:border-[#b34700]" onChange={e => setNewProduct({ ...newProduct, sku: e.target.value })} />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase ml-2">Cost (₹)</label>
                  <input type="number" placeholder="0.00" className="w-full p-4 bg-slate-50 border-2 border-slate-100 rounded-2xl font-bold outline-none focus:border-[#b34700]" onChange={e => setNewProduct({ ...newProduct, cost_price: e.target.value })} />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase ml-2">Retail (₹)</label>
                  <input type="number" placeholder="0.00" className="w-full p-4 bg-slate-50 border-2 border-slate-100 rounded-2xl font-bold outline-none focus:border-[#b34700]" onChange={e => setNewProduct({ ...newProduct, selling_price: e.target.value })} />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase ml-2">Market Avg (₹)</label>
                  <input type="number" placeholder="0.00" className="w-full p-4 bg-slate-50 border-2 border-slate-100 rounded-2xl font-bold outline-none focus:border-[#b34700]" onChange={e => setNewProduct({ ...newProduct, market_price: e.target.value })} />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase ml-2">Base Vol/mo</label>
                  <input type="number" placeholder="100" className="w-full p-4 bg-slate-50 border-2 border-slate-100 rounded-2xl font-bold outline-none focus:border-[#b34700]" onChange={e => setNewProduct({ ...newProduct, monthly_volume: e.target.value })} />
                </div>
              </div>
            </div>

            <button
              onClick={handleAddProduct}
              className="w-full mt-10 bg-[#b34700] text-white py-5 rounded-[24px] font-black uppercase tracking-widest shadow-xl shadow-orange-200 hover:scale-[1.02] active:scale-95 transition-all"
            >
              Add to Catalog
            </button>
          </div>
        </div>
      )}
    </main>
  );
}