import { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { inventoryApi } from '../services/apiService';
import { useToast } from './ToastContext';
import { useAuth } from './AuthContext';

const InventoryContext = createContext();
export const useInventory = () => useContext(InventoryContext);

export const InventoryProvider = ({ children }) => {
  const { user } = useAuth();
  const { addToast } = useToast();
  
  // Data States
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [warehouses, setWarehouses] = useState([]);
  const [locations, setLocations] = useState([]);
  
  const [receipts, setReceipts] = useState([]);
  const [deliveries, setDeliveries] = useState([]);
  const [transfers, setTransfers] = useState([]);
  const [adjustments, setAdjustments] = useState([]);
  const [moveHistory, setMoveHistory] = useState([]);
  
  const [loading, setLoading] = useState(true);

  // Fetch all data on mount if user is logged in
  useEffect(() => {
    if (!user) return;
    
    setLoading(true);
    Promise.all([
      inventoryApi.getProducts().then(setProducts).catch(console.error),
      inventoryApi.getCategories().then(setCategories).catch(console.error),
      inventoryApi.getWarehouses().then(setWarehouses).catch(console.error),
      inventoryApi.getLocations().then(setLocations).catch(console.error),
      inventoryApi.getReceipts().then(setReceipts).catch(console.error),
      inventoryApi.getDeliveries().then(setDeliveries).catch(console.error),
      inventoryApi.getTransfers().then(setTransfers).catch(console.error),
      inventoryApi.getAdjustments().then(setAdjustments).catch(console.error),
      inventoryApi.getMoveHistory().then(setMoveHistory).catch(console.error),
    ]).finally(() => setLoading(false));
  }, [user]);

  // Derived state for products (client-side calculation for UI needs)
  const productsWithStock = useMemo(() => {
    return products.map(p => {
      const stockStatus = p.onHand <= 0 ? 'out-of-stock' : (p.onHand <= p.reorderPoint ? 'low-stock' : 'in-stock');
      return { ...p, totalStock: p.onHand, stockStatus };
    });
  }, [products]);

  const stockAlerts = useMemo(() => {
    return productsWithStock.filter(p => p.stockStatus !== 'in-stock');
  }, [productsWithStock]);

  // Refresh lists after operations
  const refreshProductsList = useCallback(() => {
    inventoryApi.getProducts().then(setProducts).catch(console.error);
    inventoryApi.getMoveHistory().then(setMoveHistory).catch(console.error);
  }, []);

  // --- Products ---
  const addProduct = async (productData) => {
    try {
      const created = await inventoryApi.createProduct(productData);
      setProducts(prev => [...prev, created]);
      return created.id;
    } catch (err) {
      addToast(err.message, 'error');
      throw err;
    }
  };

  const updateProduct = async (data) => {
    try {
      const updated = await inventoryApi.updateProduct(data.id, data);
      setProducts(prev => prev.map(p => p.id === updated.id ? updated : p));
    } catch (err) {
      addToast(err.message, 'error');
      throw err;
    }
  };

  const deleteProduct = async (id) => {
    try {
      await inventoryApi.deleteProduct(id);
      setProducts(prev => prev.filter(p => p.id !== id));
    } catch (err) {
      addToast(err.message, 'error');
      throw err;
    }
  };

  // --- Transactions / Operations ---

  // Receipts
  const addReceipt = async (data) => {
    try {
      const res = await inventoryApi.createReceipt(data);
      setReceipts(prev => [...prev, res]);
      return res.id;
    } catch (err) {
      addToast(err.message, 'error');
      throw err;
    }
  };
  const updateReceipt = async (data) => {
    const res = await inventoryApi.updateReceipt(data.id, data);
    setReceipts(prev => prev.map(r => r.id === res.id ? res : r));
  };
  const validateReceipt = async (id) => {
    const res = await inventoryApi.validateReceipt(id);
    setReceipts(prev => prev.map(r => r.id === id ? res : r));
    if (res.status === 'Done') refreshProductsList();
  };
  const cancelReceipt = async (id) => {
    const res = await inventoryApi.cancelReceipt(id);
    setReceipts(prev => prev.map(r => r.id === id ? res : r));
  };

  // Deliveries
  const addDelivery = async (data) => {
    try {
      const res = await inventoryApi.createDelivery(data);
      setDeliveries(prev => [...prev, res]);
      return res.id;
    } catch (err) {
      addToast(err.message, 'error');
      throw err;
    }
  };
  const updateDelivery = async (data) => {
    const res = await inventoryApi.updateDelivery(data.id, data);
    setDeliveries(prev => prev.map(d => d.id === res.id ? res : d));
  };
  const validateDelivery = async (id) => {
    try {
      const res = await inventoryApi.validateDelivery(id);
      setDeliveries(prev => prev.map(d => d.id === id ? res : d));
      if (res.status === 'Done') refreshProductsList();
    } catch (err) {
      addToast(err.message, 'error');
      throw err;
    }
  };
  const cancelDelivery = async (id) => {
    const res = await inventoryApi.cancelDelivery(id);
    setDeliveries(prev => prev.map(d => d.id === id ? res : d));
  };

  // Transfers
  const addTransfer = async (data) => {
    try {
      const res = await inventoryApi.createTransfer(data);
      setTransfers(prev => [...prev, res]);
      return res.id;
    } catch (err) {
      addToast(err.message, 'error');
      throw err;
    }
  };
  const validateTransfer = async (id) => {
    const res = await inventoryApi.validateTransfer(id);
    setTransfers(prev => prev.map(t => t.id === id ? res : t));
    if (res.status === 'Done') refreshProductsList();
  };
  const cancelTransfer = async (id) => {
    const res = await inventoryApi.cancelTransfer(id);
    setTransfers(prev => prev.map(t => t.id === id ? res : t));
  };

  // Adjustments
  const addAdjustment = async (data) => {
    try {
      const res = await inventoryApi.createAdjustment(data);
      setAdjustments(prev => [...prev, res]);
      refreshProductsList();
      return res.id;
    } catch (err) {
      addToast(err.message, 'error');
      throw err;
    }
  };

  // --- Categories ---
  const addCategory = async (data) => {
    try {
      const res = await inventoryApi.createCategory(data);
      setCategories(prev => [...prev, res]);
      return res.id;
    } catch (err) {
      addToast(err.message, 'error');
      throw err;
    }
  };

  // --- Settings ---
  
  // Warehouses
  const addWarehouse = async (data) => {
    const res = await inventoryApi.createWarehouse(data);
    setWarehouses(prev => [...prev, res]);
    return res.id;
  };
  const updateWarehouse = async (data) => {
    const res = await inventoryApi.updateWarehouse(data.id, data);
    setWarehouses(prev => prev.map(w => w.id === res.id ? res : w));
  };
  const deleteWarehouse = async (id) => {
    await inventoryApi.deleteWarehouse(id);
    setWarehouses(prev => prev.filter(w => w.id !== id));
  };

  // Locations
  const addLocation = async (data) => {
    const res = await inventoryApi.createLocation(data.warehouseId, data);
    setLocations(prev => [...prev, res]);
    return res.id;
  };
  const updateLocation = async (data) => {
    const res = await inventoryApi.updateLocation(data.id, data);
    setLocations(prev => prev.map(l => l.id === res.id ? res : l));
  };
  const deleteLocation = async (id) => {
    await inventoryApi.deleteLocation(id);
    setLocations(prev => prev.filter(l => l.id !== id));
  };

  const value = {
    loading,
    products, productsWithStock, stockAlerts, categories, warehouses, locations,
    receipts, deliveries, transfers, adjustments, moveHistory,
    addProduct, updateProduct, deleteProduct,
    addReceipt, updateReceipt, validateReceipt, cancelReceipt,
    addDelivery, updateDelivery, validateDelivery, cancelDelivery,
    addTransfer, validateTransfer, cancelTransfer,
    addAdjustment,
    addCategory,
    addWarehouse, updateWarehouse, deleteWarehouse,
    addLocation, updateLocation, deleteLocation,
  };

  return <InventoryContext.Provider value={value}>{children}</InventoryContext.Provider>;
};
