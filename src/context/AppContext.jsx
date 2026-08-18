import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  SEED_CUSTOMERS, SEED_PLANS, SEED_INVOICES, SEED_COMPLAINTS,
  SEED_STAFF, SEED_OLTS, SEED_ONTS, SEED_IP_POOLS, SEED_SETTINGS
} from '../data/seed';

const AppContext = createContext();

const loadFromStorage = (key, fallback) => {
  try {
    const val = localStorage.getItem(key);
    return val ? JSON.parse(val) : fallback;
  } catch { return fallback; }
};

const saveToStorage = (key, val) => {
  try { localStorage.setItem(key, JSON.stringify(val)); } catch {}
};

export function AppProvider({ children }) {
  const [customers, setCustomers] = useState(() => loadFromStorage('elm_customers', SEED_CUSTOMERS));
  const [plans, setPlans] = useState(() => loadFromStorage('elm_plans', SEED_PLANS));
  const [invoices, setInvoices] = useState(() => loadFromStorage('elm_invoices', SEED_INVOICES));
  const [complaints, setComplaints] = useState(() => loadFromStorage('elm_complaints', SEED_COMPLAINTS));
  const [staff, setStaff] = useState(() => loadFromStorage('elm_staff', SEED_STAFF));
  const [olts, setOlts] = useState(() => loadFromStorage('elm_olts', SEED_OLTS));
  const [onts, setOnts] = useState(() => loadFromStorage('elm_onts', SEED_ONTS));
  const [ipPools, setIpPools] = useState(() => loadFromStorage('elm_ippools', SEED_IP_POOLS));
  const [settings, setSettings] = useState(() => loadFromStorage('elm_settings', SEED_SETTINGS));
  const [sidebarOpen, setSidebarOpen] = useState(true);

  useEffect(() => { saveToStorage('elm_customers', customers); }, [customers]);
  useEffect(() => { saveToStorage('elm_plans', plans); }, [plans]);
  useEffect(() => { saveToStorage('elm_invoices', invoices); }, [invoices]);
  useEffect(() => { saveToStorage('elm_complaints', complaints); }, [complaints]);
  useEffect(() => { saveToStorage('elm_staff', staff); }, [staff]);
  useEffect(() => { saveToStorage('elm_olts', olts); }, [olts]);
  useEffect(() => { saveToStorage('elm_onts', onts); }, [onts]);
  useEffect(() => { saveToStorage('elm_ippools', ipPools); }, [ipPools]);
  useEffect(() => { saveToStorage('elm_settings', settings); }, [settings]);

  const genId = (prefix) => `${prefix}${Date.now()}`;

  // Customers
  const addCustomer = (c) => setCustomers(p => [...p, { ...c, id: genId('c') }]);
  const updateCustomer = (id, upd) => setCustomers(p => p.map(c => c.id === id ? { ...c, ...upd } : c));
  const deleteCustomer = (id) => setCustomers(p => p.filter(c => c.id !== id));

  // Plans
  const addPlan = (pl) => setPlans(p => [...p, { ...pl, id: genId('p') }]);
  const updatePlan = (id, upd) => setPlans(p => p.map(pl => pl.id === id ? { ...pl, ...upd } : pl));
  const deletePlan = (id) => setPlans(p => p.filter(pl => pl.id !== id));

  // Invoices
  const addInvoice = (inv) => setInvoices(p => [...p, { ...inv, id: genId('inv') }]);
  const updateInvoice = (id, upd) => setInvoices(p => p.map(inv => inv.id === id ? { ...inv, ...upd } : inv));
  const deleteInvoice = (id) => setInvoices(p => p.filter(inv => inv.id !== id));

  // Complaints
  const addComplaint = (c) => setComplaints(p => [...p, { ...c, id: genId('tkt'), notes: [], createdAt: new Date().toISOString().split('T')[0] }]);
  const updateComplaint = (id, upd) => setComplaints(p => p.map(c => c.id === id ? { ...c, ...upd } : c));
  const addComplaintNote = (id, note) => setComplaints(p => p.map(c => c.id === id ? { ...c, notes: [...(c.notes || []), note] } : c));

  // Staff
  const addStaff = (s) => setStaff(p => [...p, { ...s, id: genId('s') }]);
  const updateStaff = (id, upd) => setStaff(p => p.map(s => s.id === id ? { ...s, ...upd } : s));
  const deleteStaff = (id) => setStaff(p => p.filter(s => s.id !== id));

  // OLTs
  const addOlt = (o) => setOlts(p => [...p, { ...o, id: genId('olt') }]);
  const updateOlt = (id, upd) => setOlts(p => p.map(o => o.id === id ? { ...o, ...upd } : o));
  const deleteOlt = (id) => setOlts(p => p.filter(o => o.id !== id));

  // ONTs
  const addOnt = (o) => setOnts(p => [...p, { ...o, id: genId('ont') }]);
  const updateOnt = (id, upd) => setOnts(p => p.map(o => o.id === id ? { ...o, ...upd } : o));
  const deleteOnt = (id) => setOnts(p => p.filter(o => o.id !== id));

  // IP Pools
  const addIpPool = (ip) => setIpPools(p => [...p, { ...ip, id: genId('ip') }]);
  const updateIpPool = (id, upd) => setIpPools(p => p.map(ip => ip.id === id ? { ...ip, ...upd } : ip));
  const deleteIpPool = (id) => setIpPools(p => p.filter(ip => ip.id !== id));

  // Settings
  const updateSettings = (upd) => setSettings(p => ({ ...p, ...upd }));

  // Export/Import
  const exportData = () => {
    const data = { customers, plans, invoices, complaints, staff, olts, onts, ipPools, settings };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `elm-comms-backup-${new Date().toISOString().split('T')[0]}.json`;
    a.click(); URL.revokeObjectURL(url);
  };

  const importData = (data) => {
    if (data.customers) setCustomers(data.customers);
    if (data.plans) setPlans(data.plans);
    if (data.invoices) setInvoices(data.invoices);
    if (data.complaints) setComplaints(data.complaints);
    if (data.staff) setStaff(data.staff);
    if (data.olts) setOlts(data.olts);
    if (data.onts) setOnts(data.onts);
    if (data.ipPools) setIpPools(data.ipPools);
    if (data.settings) setSettings(data.settings);
  };

  return (
    <AppContext.Provider value={{
      customers, plans, invoices, complaints, staff, olts, onts, ipPools, settings,
      sidebarOpen, setSidebarOpen,
      addCustomer, updateCustomer, deleteCustomer,
      addPlan, updatePlan, deletePlan,
      addInvoice, updateInvoice, deleteInvoice,
      addComplaint, updateComplaint, addComplaintNote,
      addStaff, updateStaff, deleteStaff,
      addOlt, updateOlt, deleteOlt,
      addOnt, updateOnt, deleteOnt,
      addIpPool, updateIpPool, deleteIpPool,
      updateSettings, exportData, importData,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => useContext(AppContext);
