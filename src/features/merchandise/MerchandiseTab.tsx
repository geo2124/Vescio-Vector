import React from 'react';
import { db } from '../../firebase';
import { updateDoc, doc } from 'firebase/firestore';
import { Edit2, Plus, Trash2, Tag, Search, Filter, ShoppingBag, Package, TrendingUp, DollarSign, Archive, Download, ExternalLink, FileText, Box, Truck, ClipboardList, LayoutGrid, Table, AlertCircle, AlertTriangle, Zap, Settings2, PlusCircle } from 'lucide-react';

export const MerchandiseTab = (props: any) => {
  const {
    activeTab,
    features,
    isDarkMode,
    merchandise,
    merchOrders,
    userData,
    setMerchTab,
    merchTab,
    merchSupplierFilter,
    setMerchSupplierFilter,
    suppliers,
    merchStockFilter,
    setMerchStockFilter,
    setCatalogViewMode,
    catalogViewMode,
    hasPermission,
    setEditingItem,
    setMerchSupplierId,
    setMerchItems,
    setShowAddMerch,
    setOrderJerseyNumber,
    setOrderPlayerId,
    setOrderPlayerSearch,
    setShowAddOrder,
    setShowAddPurchase,
    setSupplierItems,
    setShowAddSupplier,
    getEffectiveCost,
    deleteDocHandler,
    setPurchaseMerchId,
    setPurchaseSupplierId,
    setPurchaseItems,
    allMerchandise,
    merchOrderSearch,
    setMerchOrderSearch,
    merchOrderStatusFilter,
    setMerchOrderStatusFilter,
    merchOrderDeliveryFilter,
    setMerchOrderDeliveryFilter,
    merchOrderDateStart,
    setMerchOrderDateStart,
    merchOrderDateEnd,
    setMerchOrderDateEnd,
    filteredMerchOrders,
    allPlayers,
    branches,
    setPrefilledInvoice,
    setFinanceTab,
    setActiveTab,
    handleEditOrder,
    merchPurchases,
    setPurchaseAmountPaid,
  } = props;
  return (
    <>
                {activeTab === 'merchandise' && (
            features.merchandise ? (
              <div className="space-y-6">
              {/* Dashboard Header */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-2 animate-in fade-in slide-in-from-top-4 duration-500">
                <div className={`p-6 rounded-[2rem] border transition-all ${isDarkMode ? 'bg-[#111114] border-zinc-800' : 'bg-white border-zinc-100 shadow-sm'}`}>
                  <p className="text-[10px] font-black uppercase tracking-widest text-zinc-400 mb-2 leading-none">Catalog Items</p>
                  <div className="flex items-end gap-2">
                    <p className="text-3xl font-black dark:text-zinc-100">{merchandise.length}</p>
                    <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-tighter mb-1.5">Products</span>
                  </div>
                </div>
                <div className={`p-6 rounded-[2rem] border transition-all ${isDarkMode ? 'bg-[#111114] border-zinc-800' : 'bg-white border-zinc-100 shadow-sm'}`}>
                  <p className="text-[10px] font-black uppercase tracking-widest text-zinc-400 mb-2 leading-none">Pending Orders</p>
                  <div className="flex items-end gap-2">
                    <p className="text-3xl font-black text-orange-500">{merchOrders.filter(o => o.status === 'pending').length}</p>
                    <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-tighter mb-1.5">Items</span>
                  </div>
                </div>
                <div className={`p-6 rounded-[2rem] border transition-all ${isDarkMode ? 'bg-[#111114] border-zinc-800' : 'bg-white border-zinc-100 shadow-sm'}`}>
                  <p className="text-[10px] font-black uppercase tracking-widest text-zinc-400 mb-2 leading-none">Total Value</p>
                  <div className="flex items-end gap-2">
                    <p className="text-3xl font-black text-emerald-500">
                      {userData?.currency || '$'} {merchandise.reduce((acc, item) => {
                        const totalQty = item.inventory ? (Object.values(item.inventory).reduce((a: number, c: any) => a + (Object.values(c).reduce((a2: number, q: any) => a2 + Number(q), 0) as number), 0) as number) : 0;
                        return acc + (totalQty * item.price);
                      }, 0).toLocaleString()}
                    </p>
                  </div>
                </div>
                <div className={`p-6 rounded-[2rem] border transition-all ${isDarkMode ? 'bg-[#111114] border-zinc-800' : 'bg-white border-zinc-100 shadow-sm'}`}>
                  <p className="text-[10px] font-black uppercase tracking-widest text-zinc-400 mb-2 leading-none">Low Stock</p>
                  <div className="flex items-end gap-2">
                    <p className="text-3xl font-black text-red-500">
                      {merchandise.filter(item => {
                        const totalQty = item.inventory ? (Object.values(item.inventory).reduce((a: number, c: any) => a + (Object.values(c).reduce((a2: number, q: any) => a2 + Number(q), 0) as number), 0) as number) : 0;
                        return totalQty < 5;
                      }).length}
                    </p>
                    <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-tighter mb-1.5">Alerts</span>
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-4 mb-8">
                {/* Row 1: Tab Navigation */}
                <div className={`p-1 flex rounded-xl border ${isDarkMode ? 'bg-zinc-800/50 border-zinc-700 text-white' : 'bg-zinc-50 border-zinc-200 shadow-sm'}`}>
                  {[
                    { id: 'inventory', label: 'Inventory', icon: Box },
                    { id: 'suppliers', label: 'Supplier', icon: Truck },
                    { id: 'catalog', label: 'Catalog', icon: ShoppingBag },
                    { id: 'purchases', label: 'Purchase', icon: TrendingUp },
                    { id: 'orders', label: 'Player Order', icon: ClipboardList }
                  ].map(tab => (
                    <button
                      key={tab.id}
                      onClick={() => setMerchTab(tab.id as any)}
                      className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-black uppercase tracking-widest transition-all ${
                        merchTab === tab.id 
                          ? (isDarkMode ? 'bg-zinc-800 text-white shadow-lg' : 'bg-white text-zinc-900 shadow-sm')
                          : 'text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300'
                      }`}
                    >
                      <tab.icon size={14} />
                      <span className="hidden sm:inline">{tab.label}</span>
                    </button>
                  ))}
                </div>

                {/* Actions Row */}
                <div className="flex flex-col md:flex-row items-center justify-between gap-3">
                  {/* Left: Filters */}
                  <div className="flex items-center gap-2 w-full md:w-auto">
                    {merchTab === 'catalog' && (
                      <select 
                        value={merchSupplierFilter}
                        onChange={(e) => setMerchSupplierFilter(e.target.value)}
                        className={`h-10 px-3 rounded-xl text-xs font-bold uppercase tracking-tight border outline-none min-w-[140px] ${
                          isDarkMode ? 'bg-zinc-800/50 border-zinc-700 text-white' : 'bg-white border-zinc-200 shadow-sm'
                        }`}
                      >
                        <option value="all">Supplier: All</option>
                        {suppliers.map(s => <option key={s.id} value={s.id}>Supplier: {s.firstName}</option>)}
                      </select>
                    )}
                    {merchTab === 'inventory' && (
                      <select 
                        value={merchStockFilter}
                        onChange={(e) => setMerchStockFilter(e.target.value)}
                        className={`h-10 px-3 rounded-xl text-xs font-bold uppercase tracking-tight border outline-none min-w-[140px] ${
                          isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-white border-zinc-200'
                        }`}
                      >
                        <option value="all">Stock: All</option>
                        <option value="ok">Stock: Healthy</option>
                        <option value="low">Stock: Low</option>
                        <option value="out">Stock: Out</option>
                      </select>
                    )}
                  </div>
                  
                  {/* Right: Actions */}
                  <div className="flex items-center gap-2">
                    {merchTab === 'catalog' && (
                      <div className={`p-1 flex rounded-xl border mr-2 ${isDarkMode ? 'bg-zinc-800/50 border-zinc-700 text-white' : 'bg-zinc-50 border-zinc-200 shadow-sm'}`}>
                        <button 
                          onClick={() => setCatalogViewMode('grid')}
                          className={`p-1.5 rounded-lg transition-all ${catalogViewMode === 'grid' ? (isDarkMode ? 'bg-zinc-800 text-white shadow-lg' : 'bg-white text-zinc-900 shadow-sm') : 'text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300'}`}
                          title="Grid View"
                        >
                          <LayoutGrid size={16} />
                        </button>
                        <button 
                          onClick={() => setCatalogViewMode('table')}
                          className={`p-1.5 rounded-lg transition-all ${catalogViewMode === 'table' ? (isDarkMode ? 'bg-zinc-800 text-white shadow-lg' : 'bg-white text-zinc-900 shadow-sm') : 'text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300'}`}
                          title="Data Table View"
                        >
                          <Table size={16} />
                        </button>
                      </div>
                    )}
                    {merchTab === 'catalog' && hasPermission(activeTab, 'create') && (
                      <button onClick={() => { 
                        setEditingItem(null); 
                        setMerchSupplierId('');
                        setMerchItems([{name: '', type: 'kit', wholesalePrice: 0, price: 0}]);
                        setShowAddMerch(true); 
                      }} className="h-10 bg-orange-500 hover:bg-orange-600 active:scale-95 text-white px-5 rounded-xl flex items-center gap-2 font-black uppercase tracking-widest text-[11px] transition-all shadow-lg shadow-orange-500/20">
                        <Plus size={16} strokeWidth={3} /> Add Product
                      </button>
                    )}
                    {merchTab === 'orders' && hasPermission(activeTab, 'create') && (
                      <button onClick={() => { setEditingItem(null); setOrderJerseyNumber(''); setOrderPlayerId(''); setOrderPlayerSearch(''); setShowAddOrder(true); }} className="h-10 bg-orange-500 hover:bg-orange-600 active:scale-95 text-white px-5 rounded-xl flex items-center gap-2 font-black uppercase tracking-widest text-[11px] transition-all shadow-lg shadow-orange-500/20">
                        <Plus size={16} strokeWidth={3} /> New Player Order
                      </button>
                    )}
                    {merchTab === 'purchases' && hasPermission(activeTab, 'create') && (
                      <button onClick={() => { setEditingItem(null); setShowAddPurchase(true); }} className="h-10 bg-orange-500 hover:bg-orange-600 active:scale-95 text-white px-5 rounded-xl flex items-center gap-2 font-black uppercase tracking-widest text-[11px] transition-all shadow-lg shadow-orange-500/20">
                        <Plus size={16} strokeWidth={3} /> Log Purchase
                      </button>
                    )}
                    {merchTab === 'suppliers' && hasPermission(activeTab, 'create') && (
                      <button onClick={() => { setEditingItem(null); setSupplierItems([]); setShowAddSupplier(true); }} className="h-10 bg-orange-500 hover:bg-orange-600 active:scale-95 text-white px-5 rounded-xl flex items-center gap-2 font-black uppercase tracking-widest text-[11px] transition-all shadow-lg shadow-orange-500/20">
                        <Plus size={16} strokeWidth={3} /> Add Supplier
                      </button>
                    )}
                  </div>
                </div>

                {/* Grid Row */}
                {merchTab === 'catalog' && catalogViewMode === 'grid' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 animate-in fade-in slide-in-from-bottom-2">
                    {merchandise.map(item => {
                      const totalQty = item.inventory ? (Object.values(item.inventory).reduce((acc: number, colors: any) => acc + (Object.values(colors).reduce((acc2: number, qty: any) => acc2 + Number(qty), 0) as number), 0) as number) : 0;
                      const supplier = suppliers.find(s => s.id === item.supplierId);

                      return (
                        <div key={item.id} className={`group p-4 rounded-xl border transition-all hover:shadow-lg ${isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-white border-zinc-200'} flex flex-col h-full`}>
                          <div className="flex justify-between items-start mb-3">
                            <div className="flex-1 min-w-0 pr-2">
                              <h3 className="font-black text-xs uppercase tracking-widest truncate">{item.name}</h3>
                              <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-tight truncate leading-none mt-1">
                                {item.type} • {supplier?.firstName || 'Private Brand'}
                              </p>
                            </div>
                            {hasPermission(activeTab, 'edit') && (
                              <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                                <button onClick={() => { setEditingItem(item); setMerchSupplierId(item.supplierId || ''); setMerchItems([{name: item.name, type: item.type, wholesalePrice: getEffectiveCost(item), price: item.price}]); setShowAddMerch(true); }} className="p-1 hover:bg-zinc-500/10 rounded text-zinc-400 hover:text-blue-500 transition-all font-bold" title="Edit Catalog Item"><Edit2 size={12} /></button>
                                <button onClick={() => deleteDocHandler('academyMerchandise', item.id)} className="p-1 hover:bg-zinc-500/10 rounded text-zinc-400 hover:text-red-500 transition-all" title="Delete Catalog Item"><Trash2 size={12} /></button>
                              </div>
                            )}
                          </div>

                          <div className="grid grid-cols-2 gap-2 mb-3 mt-auto">
                            <div className={`p-2 rounded-lg ${isDarkMode ? 'bg-zinc-950/50' : 'bg-zinc-50'}`}>
                              <p className="text-[8px] font-black text-zinc-400 uppercase tracking-widest leading-none mb-1">Retail</p>
                              <p className="text-sm font-black text-emerald-500 leading-none">{item.price} {userData?.currency || 'USD'}</p>
                            </div>
                            <div className={`p-2 rounded-lg ${isDarkMode ? 'bg-zinc-950/50' : 'bg-zinc-50'}`}>
                              <p className="text-[8px] font-black text-zinc-400 uppercase tracking-widest leading-none mb-1">Cost</p>
                              <p className="text-sm font-black text-zinc-400 leading-none">{getEffectiveCost(item) || '0'} {userData?.currency || 'USD'}</p>
                            </div>
                          </div>
                          
                          <div className="flex items-center justify-between pt-3 border-t border-zinc-500/20">
                            <div className="flex items-center gap-1.5">
                              <div className={`w-1.5 h-1.5 rounded-full ${totalQty === 0 ? 'bg-red-500' : totalQty < 10 ? 'bg-orange-500' : 'bg-emerald-500'}`} />
                              <span className={`text-[10px] font-black uppercase tracking-widest ${totalQty === 0 ? 'text-red-500' : totalQty < 10 ? 'text-orange-500' : 'text-zinc-500'}`}>{totalQty} Units</span>
                            </div>
                            <button onClick={() => { setEditingItem(null); setPurchaseMerchId(item.id); setPurchaseSupplierId(item.supplierId || ''); setPurchaseItems([{ size: '', color: '', quantity: 1, cost: getEffectiveCost(item) || 0 }]); setShowAddPurchase(true); }} className="text-[9px] font-black uppercase tracking-widest text-zinc-400 hover:text-orange-500 flex items-center gap-1 transition-colors"><Plus size={10} strokeWidth={3} /> Stock</button>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )}

              </div>

              {merchTab === 'inventory' && (
                <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2">
                  {/* Critical Stock Banner */}
                  {(() => {
                    const lowStockItems: any[] = [];
                    allMerchandise.forEach(item => {
                      if (item.inventory) {
                        Object.entries(item.inventory).forEach(([size, colors]: [string, any]) => {
                          Object.entries(colors).forEach(([color, qty]: [string, any]) => {
                            if (qty === 0) lowStockItems.push({ name: item.name, size, color, status: 'OUT' });
                            else if (qty < 5) lowStockItems.push({ name: item.name, size, color, status: 'LOW' });
                          });
                        });
                      }
                    });
                    
                    if (lowStockItems.length === 0) return null;
                    
                    return (
                      <div className={`p-4 rounded-[2rem] border-2 bg-gradient-to-r from-red-500/5 to-orange-500/5 ${isDarkMode ? 'border-red-500/20' : 'border-red-100 shadow-sm'} flex flex-col md:flex-row items-center justify-between gap-6`}>
                        <div className="flex items-center gap-4">
                          <div className="w-14 h-14 rounded-3xl bg-red-500 flex items-center justify-center text-white shadow-xl shadow-red-500/30">
                            <AlertCircle size={28} />
                          </div>
                          <div>
                            <h3 className="text-xl font-black tracking-tight leading-none">Restock Required</h3>
                            <p className="text-xs font-bold text-red-500/70 uppercase tracking-widest mt-1">Found {lowStockItems.length} items below critical threshold</p>
                          </div>
                        </div>
                        <div className="flex flex-wrap gap-2 justify-center md:justify-end">
                           {lowStockItems.slice(0, 3).map((item, idx) => (
                             <div key={idx} className={`px-3 py-2 rounded-xl border text-[10px] font-black uppercase tracking-widest flex items-center gap-2 ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`}>
                               <span className={item.status === 'OUT' ? 'text-red-500' : 'text-orange-500'}>{item.status}</span>
                               <span className="text-zinc-500 truncate max-w-[100px]">{item.name}</span>
                               <span className="text-zinc-400">({item.size})</span>
                             </div>
                           ))}
                           {lowStockItems.length > 3 && (
                             <div className={`px-3 py-2 rounded-xl border text-[10px] font-black uppercase tracking-widest ${isDarkMode ? 'bg-zinc-800/50 border-zinc-700 text-white' : 'bg-white border-zinc-200 text-zinc-400'}`}>
                               +{lowStockItems.length - 3} More
                             </div>
                           )}
                        </div>
                      </div>
                    );
                  })()}

                  {/* Summary Dashboard - Compact */}
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                    {(() => {
                      let totalStock = 0;
                      let lowStockCount = 0;
                      let outOfStockCount = 0;
                      const lowStockItems: any[] = [];
                      
                      allMerchandise.forEach(item => {
                        if (item.inventory) {
                          Object.entries(item.inventory).forEach(([size, colors]: [string, any]) => {
                            Object.entries(colors).forEach(([color, qty]: [string, any]) => {
                              totalStock += qty;
                              if (qty === 0) {
                                outOfStockCount++;
                                lowStockItems.push({ item: item.name, size, color, qty, status: 'Out of Stock' });
                              } else if (qty < 5) {
                                lowStockCount++;
                                lowStockItems.push({ item: item.name, size, color, qty, status: 'Low Stock' });
                              }
                            });
                          });
                        }
                      });

                      return (
                        <>
                          <div className={`p-3 rounded-xl border flex items-center gap-3 ${isDarkMode ? 'bg-zinc-900/50 border-zinc-800' : 'bg-white border-zinc-200'}`}>
                            <div className="w-8 h-8 rounded-lg bg-blue-500/10 flex items-center justify-center text-blue-500">
                              <Box size={18} />
                            </div>
                            <div>
                              <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest leading-none mb-1">Stock</p>
                              <p className="text-lg font-black leading-none">{totalStock}</p>
                            </div>
                          </div>
                          <div className={`p-3 rounded-xl border flex items-center gap-3 ${isDarkMode ? 'bg-zinc-900/50 border-zinc-800' : 'bg-white border-zinc-200'}`}>
                            <div className="w-8 h-8 rounded-lg bg-orange-500/10 flex items-center justify-center text-orange-500">
                              <AlertTriangle size={18} />
                            </div>
                            <div>
                              <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest leading-none mb-1">Low</p>
                              <p className="text-lg font-black leading-none">{lowStockCount}</p>
                            </div>
                          </div>
                          <div className={`p-3 rounded-xl border flex items-center gap-3 ${isDarkMode ? 'bg-zinc-900/50 border-zinc-800' : 'bg-white border-zinc-200'}`}>
                            <div className="w-8 h-8 rounded-lg bg-red-500/10 flex items-center justify-center text-red-500">
                              <Zap size={18} />
                            </div>
                            <div>
                              <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest leading-none mb-1">Out</p>
                              <p className="text-lg font-black leading-none">{outOfStockCount}</p>
                            </div>
                          </div>
                          <div className={`p-3 rounded-xl border flex items-center gap-3 ${isDarkMode ? 'bg-zinc-900/50 border-zinc-800' : 'bg-white border-zinc-200'}`}>
                            <div className="w-8 h-8 rounded-lg bg-green-500/10 flex items-center justify-center text-green-500">
                              <TrendingUp size={18} />
                            </div>
                            <div>
                              <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest leading-none mb-1">Healthy</p>
                              <p className="text-lg font-black leading-none">{totalStock > 0 ? 'Optimal' : '--'}</p>
                            </div>
                          </div>

                          {lowStockItems.length > 0 && (
                            <div className="col-span-full">
                              <div className={`p-1.5 rounded-xl border flex items-center gap-2 overflow-hidden ${isDarkMode ? 'bg-red-500/5 border-red-500/20' : 'bg-red-50 border-red-200'}`}>
                                <div className="px-3 py-1 bg-red-500 text-white rounded-lg flex items-center gap-2 text-[10px] font-black uppercase tracking-widest shrink-0">
                                  <AlertCircle size={14} /> Alerts
                                </div>
                                <div className="flex gap-2 p-1 overflow-x-auto no-scrollbar">
                                  {lowStockItems.slice(0, 10).map((alert, idx) => (
                                    <div key={idx} className={`px-3 py-1.5 rounded-lg border text-[10px] flex gap-3 items-center whitespace-nowrap ${isDarkMode ? 'bg-zinc-800/50 border-zinc-700 text-white' : 'bg-white border-zinc-100 shadow-sm'}`}>
                                      <span className="font-black text-zinc-400">{alert.item}</span>
                                      <span className="text-zinc-500 font-bold">{alert.size}/{alert.color}</span>
                                      <span className={`font-black ${alert.qty === 0 ? 'text-red-500' : 'text-orange-500'}`}>
                                        {alert.qty} left
                                      </span>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            </div>
                          )}
                        </>
                      );
                    })()}
                  </div>

                  {/* Detailed Stock Table */}
                  <div className={`rounded-xl border overflow-hidden ${isDarkMode ? 'border-zinc-800 bg-zinc-900/30' : 'border-zinc-200 bg-white shadow-sm'}`}>
                    <table className="w-full text-sm text-left border-collapse whitespace-nowrap">
                      <thead>
                        <tr className={`text-[10px] font-black uppercase tracking-widest border-b ${isDarkMode ? 'bg-zinc-900/50 border-zinc-800 text-zinc-500' : 'bg-zinc-50/50 border-zinc-200 text-zinc-400'}`}>
                          <th className="p-3 pl-5">Product Details</th>
                          <th className="p-3 font-semibold text-zinc-500 uppercase text-xs tracking-wider bg-inherit">Variation</th>
                          <th className="p-3 font-semibold text-zinc-500 uppercase text-xs tracking-wider bg-inherit">Supplier</th>
                          <th className="p-3 text-center">Status</th>
                          <th className="p-3 text-right">Qty</th>
                          <th className="p-3 text-right pr-5">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-zinc-500/10">
                        {(() => {
                          const tableData = merchandise.flatMap(item => {
                            const variations: any[] = [];
                            if (item.inventory) {
                              Object.entries(item.inventory).forEach(([size, colors]: [string, any]) => {
                                Object.entries(colors).forEach(([color, qty]: [string, any]) => {
                                  variations.push({ 
                                    id: item.id,
                                    item: item, 
                                    name: item.name,
                                    size, 
                                    color, 
                                    qty,
                                    supplier: suppliers.find(s => s.id === item.supplierId)
                                  });
                                });
                              });
                            }
                            return variations;
                          });

                          if (tableData.length === 0) {
                            return (
                              <tr>
                                <td colSpan={6} className="p-12 text-center">
                                  <div className="flex flex-col items-center gap-2 opacity-30">
                                    <Box size={40} />
                                    <p className="text-xs font-bold uppercase tracking-widest">No inventory records found</p>
                                  </div>
                                </td>
                              </tr>
                            );
                          }

                          return tableData.map((v, idx, arr) => (
                            <tr key={`${idx}-${v.size}-${v.color}`} className={`group text-xs transition-colors ${isDarkMode ? 'hover:bg-zinc-500/5' : 'hover:bg-zinc-50'}`}>
                              <td className="p-3 pl-5 font-black uppercase tracking-tight">
                                {(idx === 0 || v.name !== arr[idx-1].name) ? v.name : <span className="opacity-0">"</span>}
                              </td>
                              <td className="p-3">
                                <span className="px-2 py-1 bg-zinc-500/10 rounded font-bold text-zinc-500 uppercase tracking-tighter">
                                  {v.size} / {v.color}
                                </span>
                              </td>
                              <td className="p-3 text-zinc-400 font-bold uppercase text-[10px]">
                                {v.supplier?.firstName || '—'}
                              </td>
                              <td className="p-3 text-center">
                                <div className="flex items-center justify-center gap-1.5">
                                  <div className={`w-1.5 h-1.5 rounded-full ${
                                    v.qty === 0 ? 'bg-red-500' :
                                    v.qty < 5 ? 'bg-orange-500' :
                                    'bg-emerald-500'
                                  }`} />
                                  <span className={`font-black uppercase tracking-widest text-[9px] ${
                                    v.qty === 0 ? 'text-red-500' :
                                    v.qty < 5 ? 'text-orange-500' :
                                    'text-emerald-500'
                                  }`}>
                                    {v.qty === 0 ? 'Out' : v.qty < 5 ? 'Low' : 'Health'}
                                  </span>
                                </div>
                              </td>
                              <td className={`p-3 text-right font-mono font-black ${v.qty === 0 ? 'text-red-500' : v.qty < 5 ? 'text-orange-500' : 'text-zinc-600 dark:text-zinc-300'}`}>
                                {v.qty}
                              </td>
                              <td className="p-3 text-right pr-5">
                                <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                  <button 
                                    onClick={() => { 
                                      setEditingItem(v.item); 
                                      setShowAddMerch(true); 
                                    }}
                                    className="p-1.5 hover:bg-zinc-500/10 rounded-lg text-zinc-400 hover:text-blue-500 transition-all"
                                    title="Edit Product"
                                  >
                                    <Settings2 size={14} />
                                  </button>
                                  <button 
                                    onClick={() => {
                                      setEditingItem(null);
                                      setPurchaseMerchId(v.id);
                                      setPurchaseSupplierId(v.item.supplierId || '');
                                      setPurchaseItems([{ size: v.size, color: v.color, quantity: 1, cost: getEffectiveCost(v.item) || 0 }]);
                                      setShowAddPurchase(true);
                                    }}
                                    className="p-1.5 hover:bg-zinc-500/10 rounded-lg text-zinc-400 hover:text-green-500 transition-all"
                                    title="Add Stock"
                                  >
                                    <PlusCircle size={14} />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ));
                        })()}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {merchTab === 'catalog' && catalogViewMode === 'list' && (
                <div className="space-y-2 animate-in fade-in slide-in-from-bottom-2">
                  {merchandise.map(item => {
                    const totalQty = item.inventory ? (Object.values(item.inventory).reduce((acc: number, colors: any) => acc + (Object.values(colors).reduce((acc2: number, qty: any) => acc2 + Number(qty), 0) as number), 0) as number) : 0;
                    const supplier = suppliers.find(s => s.id === item.supplierId);

                    return (
                      <div key={item.id} className={`group p-3 rounded-xl border flex items-center gap-4 transition-all hover:shadow-sm ${isDarkMode ? 'bg-zinc-900 border-zinc-800 hover:bg-zinc-500/5' : 'bg-white border-zinc-200 hover:bg-zinc-50'}`}>
                        <div className="flex-1 min-w-0 pr-4">
                          <h3 className="font-black text-xs uppercase tracking-widest truncate">{item.name}</h3>
                          <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-tight truncate leading-none mt-1">
                            {item.type} • {supplier?.firstName || 'Private Brand'}
                          </p>
                        </div>
                        <div className="hidden sm:flex items-center gap-4 px-4 border-x border-zinc-500/20">
                          <div className="text-right">
                            <p className="text-[8px] font-black text-zinc-400 uppercase tracking-widest leading-none mb-1">Retail</p>
                            <p className="text-xs font-black text-emerald-500 leading-none">{item.price} {userData?.currency || 'USD'}</p>
                          </div>
                          <div className="text-right">
                            <p className="text-[8px] font-black text-zinc-400 uppercase tracking-widest leading-none mb-1">Cost</p>
                            <p className="text-xs font-black text-zinc-400 leading-none">{getEffectiveCost(item) || '0'} {userData?.currency || 'USD'}</p>
                          </div>
                        </div>
                        <div className="w-20 sm:w-24 shrink-0 flex items-center justify-end sm:justify-start gap-1.5">
                          <div className={`w-1.5 h-1.5 rounded-full ${totalQty === 0 ? 'bg-red-500' : totalQty < 10 ? 'bg-orange-500' : 'bg-emerald-500'}`} />
                          <span className={`text-[10px] font-black uppercase tracking-widest ${totalQty === 0 ? 'text-red-500' : totalQty < 10 ? 'text-orange-500' : 'text-zinc-500'}`}>{totalQty} <span className="hidden sm:inline">Units</span></span>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <button onClick={() => { setEditingItem(null); setPurchaseMerchId(item.id); setPurchaseSupplierId(item.supplierId || ''); setPurchaseItems([{ size: '', color: '', quantity: 1, cost: getEffectiveCost(item) || 0 }]); setShowAddPurchase(true); }} className="p-1.5 bg-orange-500/10 hover:bg-orange-500/20 rounded-lg text-orange-500 transition-all font-bold" title="Add Stock"><Plus size={14} /></button>
                          {hasPermission(activeTab, 'edit') && (
                            <>
                              <button onClick={() => { setEditingItem(item); setMerchSupplierId(item.supplierId || ''); setMerchItems([{name: item.name, type: item.type, wholesalePrice: getEffectiveCost(item), price: item.price}]); setShowAddMerch(true); }} className="p-1.5 hover:bg-zinc-500/10 rounded-lg text-zinc-400 hover:text-blue-500 transition-all font-bold opacity-0 group-hover:opacity-100" title="Edit Item"><Edit2 size={14} /></button>
                              <button onClick={() => deleteDocHandler('academyMerchandise', item.id)} className="p-1.5 hover:bg-zinc-500/10 rounded-lg text-zinc-400 hover:text-red-500 transition-all opacity-0 group-hover:opacity-100" title="Delete Item"><Trash2 size={14} /></button>
                            </>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {merchTab === 'catalog' && catalogViewMode === 'table' && (
                <div className={`rounded-xl border overflow-hidden animate-in fade-in slide-in-from-bottom-2 ${isDarkMode ? 'border-zinc-800 bg-zinc-900/30' : 'border-zinc-200 bg-white shadow-sm'}`}>
                  <table className="w-full text-sm text-left border-collapse whitespace-nowrap">
                    <thead>
                      <tr className={`text-[10px] font-black uppercase tracking-widest border-b ${isDarkMode ? 'bg-zinc-900/50 border-zinc-800 text-zinc-500' : 'bg-zinc-50/50 border-zinc-200 text-zinc-400'}`}>
                        <th className="p-3 pl-5">Item Name</th>
                        <th className="p-3 font-semibold text-zinc-500 uppercase text-xs tracking-wider bg-inherit">Supplier</th>
                        <th className="p-3 text-right">Retail</th>
                        <th className="p-3 text-right">Cost</th>
                        <th className="p-3 text-center">Stock</th>
                        <th className="p-3 text-center">Status</th>
                        <th className="p-3 text-right pr-5">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-500/10">
                      {merchandise.map(item => {
                        const totalQty = item.inventory ? (Object.values(item.inventory).reduce((acc: number, colors: any) => acc + (Object.values(colors).reduce((acc2: number, qty: any) => acc2 + Number(qty), 0) as number), 0) as number) : 0;
                        const supplier = suppliers.find(s => s.id === item.supplierId);

                        return (
                          <tr key={item.id} className={`group text-xs transition-colors ${isDarkMode ? 'hover:bg-zinc-500/5' : 'hover:bg-zinc-50'}`}>
                            <td className="p-3 pl-5">
                              <div className="flex flex-col gap-0.5">
                                <span className="font-black uppercase tracking-tight text-sm">{item.name}</span>
                                <span className="text-[9px] text-zinc-500 font-bold uppercase tracking-widest">{item.type}</span>
                              </div>
                            </td>
                            <td className="p-3">
                              <span className="text-zinc-500 font-medium">{supplier?.firstName || 'Private Brand'}</span>
                            </td>
                            <td className="p-3 text-right">
                              <span className="font-black text-emerald-500">{item.price} {userData?.currency || 'USD'}</span>
                            </td>
                            <td className="p-3 text-right">
                              <span className="font-bold text-zinc-400">{getEffectiveCost(item) || '0'} {userData?.currency || 'USD'}</span>
                            </td>
                            <td className="p-3 text-center">
                              <span className={`font-mono font-black ${totalQty === 0 ? 'text-red-500' : totalQty < 10 ? 'text-orange-500' : isDarkMode ? 'text-zinc-300' : 'text-zinc-600'}`}>
                                {totalQty}
                              </span>
                            </td>
                            <td className="p-3 text-center">
                              <div className="flex items-center justify-center gap-1.5">
                                <div className={`w-1.5 h-1.5 rounded-full ${totalQty === 0 ? 'bg-red-500' : totalQty < 10 ? 'bg-orange-500' : 'bg-emerald-500'}`} />
                                <span className={`font-black uppercase tracking-widest text-[9px] ${totalQty === 0 ? 'text-red-500' : totalQty < 10 ? 'text-orange-500' : 'text-zinc-500'}`}>
                                  {totalQty === 0 ? 'Out' : totalQty < 10 ? 'Low' : 'OK'}
                                </span>
                              </div>
                            </td>
                            <td className="p-3 text-right pr-5">
                              <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                <button onClick={() => { setEditingItem(null); setPurchaseMerchId(item.id); setPurchaseSupplierId(item.supplierId || ''); setPurchaseItems([{ size: '', color: '', quantity: 1, cost: getEffectiveCost(item) || 0 }]); setShowAddPurchase(true); }} className="p-1.5 bg-orange-500/10 hover:bg-orange-500/20 rounded-lg text-orange-500 transition-all font-bold mr-1" title="Add Stock"><Plus size={14} /></button>
                                {hasPermission(activeTab, 'edit') && (
                                  <>
                                    <button onClick={() => { setEditingItem(item); setMerchSupplierId(item.supplierId || ''); setMerchItems([{name: item.name, type: item.type, wholesalePrice: getEffectiveCost(item), price: item.price}]); setShowAddMerch(true); }} className="p-1.5 hover:bg-zinc-500/10 rounded-lg text-zinc-400 hover:text-blue-500 transition-all" title="Edit Catalog Item"><Edit2 size={14} /></button>
                                    <button onClick={() => deleteDocHandler('academyMerchandise', item.id)} className="p-1.5 hover:bg-zinc-500/10 rounded-lg text-zinc-400 hover:text-red-500 transition-all" title="Delete Catalog Item"><Trash2 size={14} /></button>
                                  </>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}

              {merchTab === 'suppliers' && (
                <div className={`rounded-xl border overflow-hidden ${isDarkMode ? 'border-zinc-800 bg-zinc-900/30' : 'border-zinc-200 bg-white shadow-sm'} animate-in fade-in slide-in-from-bottom-2`}>
                  <table className="w-full text-sm text-left border-collapse whitespace-nowrap">
                    <thead>
                      <tr className={`text-[10px] font-black uppercase tracking-widest border-b ${isDarkMode ? 'bg-zinc-900/50 border-zinc-800 text-zinc-500' : 'bg-zinc-50/50 border-zinc-200 text-zinc-400'}`}>
                        <th className="p-3 pl-5">Supplier Name</th>
                        <th className="p-3 font-semibold text-zinc-500 uppercase text-xs tracking-wider bg-inherit">Location & Contact</th>
                        <th className="p-3 text-center">Active Products</th>
                        <th className="p-3 text-right pr-5">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-500/10">
                      {suppliers.map(supplier => (
                        <tr key={supplier.id} className={`group text-xs transition-colors ${isDarkMode ? 'hover:bg-zinc-500/5' : 'hover:bg-zinc-50'}`}>
                          <td className="p-3 pl-5 font-black uppercase tracking-tight text-sm">
                            {supplier.firstName} {supplier.lastName}
                          </td>
                          <td className="p-3">
                            <div className="flex flex-col gap-0.5">
                              <span className="font-bold text-zinc-500 uppercase text-[10px]">{supplier.address || 'No Address'}</span>
                              <span className="text-zinc-400 italic font-medium">{supplier.phone}</span>
                            </div>
                          </td>
                          <td className="p-3 text-center">
                            <span className="px-2 py-1 bg-zinc-500/10 rounded font-black text-[10px] uppercase tracking-widest">
                              {merchandise.filter(m => m.supplierId === supplier.id).length} Items
                            </span>
                          </td>
                          <td className="p-3 text-right pr-5">
                            <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                              <button onClick={() => { setEditingItem(supplier); setSupplierItems(supplier.itemTypes || []); setShowAddSupplier(true); }} className="p-1.5 hover:bg-blue-500/10 rounded-lg text-zinc-400 hover:text-blue-500 transition-all font-bold"><Edit2 size={12} /></button>
                              <button onClick={() => deleteDocHandler('academySuppliers', supplier.id)} className="p-1.5 hover:bg-red-500/10 rounded-lg text-zinc-400 hover:text-red-500 transition-all"><Trash2 size={12} /></button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {merchTab === 'orders' && (
                <div className="space-y-4">
                  <div className={`p-4 rounded-xl border flex flex-wrap items-center gap-4 ${isDarkMode ? 'bg-zinc-900/50 border-zinc-800' : 'bg-zinc-50 border-zinc-200'}`}>
                    <div className="relative flex-1 min-w-[200px]">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" size={16} />
                      <input 
                        value={merchOrderSearch}
                        onChange={e => setMerchOrderSearch(e.target.value)}
                        placeholder="Search player, item, size..." 
                        className={`w-full pl-10 pr-4 py-2 text-sm rounded-lg border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`}
                      />
                    </div>
                    <select 
                      value={merchOrderStatusFilter}
                      onChange={e => setMerchOrderStatusFilter(e.target.value)}
                      className={`p-2 text-sm rounded-lg border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`}
                    >
                      <option value="all">Status: All</option>
                      <option value="pending">Unpaid</option>
                      <option value="paid">Paid</option>
                      <option value="partially paid">Partially Paid</option>
                    </select>
                    <select 
                      value={merchOrderDeliveryFilter}
                      onChange={e => setMerchOrderDeliveryFilter(e.target.value)}
                      className={`p-2 text-sm rounded-lg border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`}
                    >
                      <option value="all">Delivery: All</option>
                      <option value="delivered">Delivered</option>
                      <option value="not_delivered">Not Delivered</option>
                    </select>
                    <div className="flex items-center gap-2">
                       <span className="text-xs font-bold text-zinc-500 uppercase">From</span>
                       <input type="date" value={merchOrderDateStart} onChange={e => setMerchOrderDateStart(e.target.value)} className={`p-2 text-sm rounded-lg border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} />
                       <span className="text-xs font-bold text-zinc-500 uppercase">To</span>
                       <input type="date" value={merchOrderDateEnd} onChange={e => setMerchOrderDateEnd(e.target.value)} className={`p-2 text-sm rounded-lg border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} />
                    </div>
                  </div>

                  <div className={`rounded-xl border overflow-hidden ${isDarkMode ? 'border-zinc-800 bg-zinc-900/30' : 'border-zinc-200 bg-white shadow-sm'} animate-in fade-in slide-in-from-bottom-2`}>
                    <table className="w-full text-sm text-left border-collapse whitespace-nowrap">
                      <thead>
                        <tr className={`text-[10px] font-black uppercase tracking-widest border-b ${isDarkMode ? 'bg-zinc-900/50 border-zinc-800 text-zinc-500' : 'bg-zinc-50/50 border-zinc-200 text-zinc-400'}`}>
                          <th className="p-3 pl-5">Player</th>
                          <th className="p-3 font-semibold text-zinc-500 uppercase text-xs tracking-wider bg-inherit">Order Details</th>
                          <th className="p-3 font-semibold text-zinc-500 uppercase text-xs tracking-wider bg-inherit">Total Amount</th>
                          <th className="p-3 text-center">Status</th>
                          <th className="p-3 text-center">Delivery</th>
                          <th className="p-3 text-right pr-5">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-zinc-500/10">
                        {filteredMerchOrders.map(order => {
                          const player = allPlayers.find(p => p.id === order.playerId);
                          const orderItemsList = (order.items && Array.isArray(order.items)) ? order.items : [{
                            merchandiseId: order.merchandiseId,
                            size: order.size,
                            color: order.color,
                            quantity: order.quantity,
                            cost: order.price,
                            isPrinting: order.printing,
                            printingCost: order.printingFees,
                            printingDetails: order.printingDetails,
                            jerseyNumber: order.jerseyNumber
                          }];
                          return (
                            <tr key={order.id} className={`group text-xs transition-colors ${isDarkMode ? 'hover:bg-zinc-500/5' : 'hover:bg-zinc-50'}`}>
                              <td className="p-3 pl-5">
                                <div className="flex flex-col gap-0.5">
                                  <span className="font-black uppercase tracking-tight text-sm">{player ? `${player.firstName} ${player.lastName}` : 'Unknown Player'}</span>
                                  <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest leading-none">{player?.branchId && branches.find((b:any) => b.id === player.branchId)?.name || 'General'}</span>
                                </div>
                              </td>
                              <td className="p-3">
                                <div className="flex flex-col gap-1.5">
                                  {orderItemsList.map((item, idx: number) => {
                                    const merchItem = merchandise.find(m => m.id === item.merchandiseId);
                                    return (
                                      <div key={idx} className="flex flex-col gap-0.5 border-l-2 border-zinc-200 dark:border-zinc-800 pl-2">
                                        <span className="font-bold text-zinc-400 uppercase text-[9px] tracking-widest">{merchItem?.name || 'Deleted Item'}</span>
                                        <span className="text-zinc-500 font-medium italic">Size: {item.size} • Color: {item.color} • Qty: {item.quantity}</span>
                                        {(item.isPrinting || item.printing) && <span className="text-[9px] text-orange-500 font-bold uppercase tracking-widest leading-none">Print: {item.printingDetails} {item.jerseyNumber ? `(#${item.jerseyNumber})` : ''}</span>}
                                      </div>
                                    );
                                  })}
                                </div>
                              </td>
                              <td className="p-3">
                                <div className="flex flex-col gap-0.5">
                                  <span className="font-black font-mono text-emerald-500">{order.totalAmount || 0} {userData?.currency || 'USD'}</span>
                                  <span className="text-[9px] text-zinc-500 font-bold uppercase tracking-widest">Paid: ${order.amountPaid || 0}</span>
                                </div>
                              </td>
                              <td className="p-3 text-center">
                                <div className="flex flex-col gap-1.5 items-center">
                                  <button 
                                    onClick={() => {
                                      const newStatus = order.status === 'paid' ? 'pending' : 'paid';
                                      const newAmountPaid = newStatus === 'paid' ? (order.totalAmount || 0) : 0;
                                      updateDoc(doc(db, 'academyMerchandiseOrders', order.id), { 
                                        status: newStatus,
                                        amountPaid: newAmountPaid
                                      });
                                    }}
                                    className={`w-28 px-2 py-1 rounded font-black text-[9px] uppercase tracking-widest transition-colors ${
                                      order.status === 'paid' ? 'bg-emerald-500/10 text-emerald-500' :
                                      order.status === 'partially paid' ? 'bg-orange-500/10 text-orange-500' :
                                      'bg-red-500/10 text-red-500 hover:bg-red-500/20'
                                    }`}
                                  >
                                    {order.status === 'pending' ? 'UNPAID' : order.status}
                                  </button>
                                </div>
                              </td>
                              <td className="p-3 text-center">
                                <button 
                                  onClick={() => updateDoc(doc(db, 'academyMerchandiseOrders', order.id), { delivered: !order.delivered })}
                                  className={`px-2 py-1 rounded font-black text-[9px] uppercase tracking-widest transition-colors ${
                                    order.delivered ? 'bg-blue-500/10 text-blue-500' : 'bg-zinc-500/10 text-zinc-500 hover:bg-zinc-500/20'
                                  }`}
                                >
                                  {order.delivered ? 'Delivered' : 'Pending'}
                                </button>
                              </td>
                              <td className="p-3 text-right pr-5">
                                <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                  {features['invoices'] && (
                                    <button 
                                      onClick={() => {
                                        setPrefilledInvoice({
                                          type: 'merchandise',
                                          recipientName: player ? `${player.firstName} ${player.lastName}` : '',
                                          amount: order.totalAmount || 0,
                                          date: order.date || new Date().toISOString().split('T')[0],
                                          notes: `Merchandise Order`,
                                          status: order.status === 'paid' ? 'paid' : 'draft',
                                          documentType: 'receipt',
                                          relatedDoc: { id: order.id, collection: 'academyMerchandiseOrders' }
                                        });
                                        setFinanceTab('invoices');
                                        setActiveTab('accounting');
                                      }}
                                      title="Generate Invoice/Receipt"
                                      className="p-1.5 hover:bg-emerald-500/10 rounded-lg text-emerald-500 transition-all font-bold"
                                    >
                                      <FileText size={12} />
                                    </button>
                                  )}
                                  <button onClick={() => handleEditOrder(order)} className="p-1.5 hover:bg-blue-500/10 rounded-lg text-zinc-400 hover:text-blue-500 transition-all font-bold">
                                    <Edit2 size={12} />
                                  </button>
                                  <button onClick={() => deleteDocHandler('academyMerchandiseOrders', order.id)} className="p-1.5 hover:bg-red-500/10 rounded-lg text-zinc-400 hover:text-red-500 transition-all">
                                    <Trash2 size={12} />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                  </table>
                </div>
              </div>
            )}

            {merchTab === 'purchases' && (
                <div>
                  <div className="space-y-4">
                    {merchPurchases.map(purchase => {
                      const supplier = suppliers.find(s => s.id === purchase.supplierId);
                      const item = merchandise.find(m => m.id === purchase.merchandiseId);
                      return (
                        <div key={purchase.id} className={`p-4 rounded-xl border transition-all ${isDarkMode ? 'bg-zinc-900 border-zinc-800 hover:bg-zinc-500/5' : 'bg-white border-zinc-200 hover:bg-zinc-50'}`}>
                          <div className="flex justify-between items-start mb-2">
                            <div>
                              <h3 className="font-bold">{item ? item.name : 'Unknown Item'}</h3>
                              <p className="text-sm text-zinc-500">Supplier: {supplier ? `${supplier.firstName} ${supplier.lastName}` : 'Unknown'}</p>
                            </div>
                            <div className="flex flex-col items-end gap-2 text-right">
                              <p className="font-bold text-green-500">{purchase.totalCost?.toFixed(2) || 0} {userData?.currency || 'USD'}</p>
                              <p className="text-xs text-zinc-500">{new Date(purchase.date).toLocaleDateString()}</p>
                              {hasPermission(activeTab, 'edit') && (
                                <div className="flex gap-1 mt-2">
                                  <button onClick={() => {
                                    setEditingItem(purchase);
                                    setPurchaseSupplierId(purchase.supplierId || '');
                                    setPurchaseMerchId(purchase.merchandiseId || '');
                                    setPurchaseItems(purchase.items || [{ size: '', color: '', quantity: 1, cost: 0 }]);
                                    setShowAddPurchase(true);
                                    setPurchaseAmountPaid(purchase.amountPaid || 0);
                                  }} className="p-1 text-blue-500 hover:bg-blue-500/10 rounded transition-colors"><Edit2 size={14} /></button>
                                  <button onClick={() => deleteDocHandler('academyMerchandisePurchases', purchase.id)} className="p-1 text-red-500 hover:bg-red-500/10 rounded transition-colors"><Trash2 size={14} /></button>
                                </div>
                              )}
                            </div>
                          </div>
                          <div className="mt-4 pt-4 border-t border-zinc-500/20">
                            <h4 className="text-sm font-bold mb-2">Items Delivered</h4>
                            <div className="space-y-2">
                              {purchase.items?.map((pi, idx: number) => (
                                <div key={idx} className="flex justify-between text-sm">
                                  <span>{pi.size} - {pi.color}</span>
                                  <span className="font-medium">Qty: {pi.quantity} (@ ${pi.cost}/ea)</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-[60vh] text-center">
              <div className={`p-6 rounded-3xl border ${isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-white border-zinc-200'}`}>
                <ShoppingBag size={48} className="mx-auto mb-4 text-zinc-400" />
                <h3 className="text-xl font-bold mb-2">Feature not included in your plan</h3>
                <p className="text-zinc-500 max-w-xs mx-auto">Please contact your system administrator to enable the Merchandise module.</p>
              </div>
            </div>
          )
        )}
    </>
  );
};
