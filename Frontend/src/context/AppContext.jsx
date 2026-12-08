import { createContext, useContext, useState, useCallback, useEffect } from 'react';

const API_BASE_URL = 'http://localhost:5000/api';

// Mongo ObjectId ids come from the backend; local (in-memory) ids are
// prefixed (e.g. "notif-..."). Used to decide whether to sync with the API.
const isBackendId = (id) => typeof id === 'string' && /^[a-f0-9]{24}$/i.test(id);

// Human-readable name for a populated user reference.
const userDisplayName = (u) =>
  u?.businessName || u?.contactPerson || u?.fullName || 'User';

// Normalise a MongoDB reference to a plain string id.
const refId = (value) => {
  if (value === null || value === undefined) return '';
  if (typeof value === 'object') return String(value._id ?? '');
  return String(value);
};

// Map a persisted offer document to the shape the offer UI consumes.
const mapOffer = (o) => ({
  id: String(o._id),
  cropLotId: refId(o.cropLot),
  fromId: refId(o.from),
  toId: refId(o.to),
  fromRole: o.fromRole,
  toRole: o.toRole,
  fromName: userDisplayName(o.from),
  toName: userDisplayName(o.to),
  crop: o.crop || o.cropLot?.crop || '',
  variety: o.variety || o.cropLot?.variety || '',
  quality: o.quality,
  quantity: o.quantity,
  unit: o.unit,
  pricePerQuintal: o.pricePerQuintal,
  totalValue: o.totalValue,
  deliveryDate: o.deliveryDate,
  deliveryLocation: o.deliveryLocation,
  message: o.message,
  status: o.status,
  date: o.createdAt ? new Date(o.createdAt).toISOString().split('T')[0] : '',
  negotiation: (o.negotiation || []).map((n, i) => ({ id: n._id || `n${i}`, ...n })),
});

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [myCropLots, setMyCropLots] = useState([]);
  const [publishedCropLots, setPublishedCropLots] = useState([]);
  const [offers, setOffers] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [myRequirements, setMyRequirements] = useState([]);
  const [activeRequirements, setActiveRequirements] = useState([]);
  const [costCalculations, setCostCalculations] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [purchases, setPurchases] = useState([]);
  const [toasts, setToasts] = useState([]);

  // ---- Auth Actions ----
  const fetchMe = useCallback(async (token) => {
    try {
      const res = await fetch(`${API_BASE_URL}/auth/me`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await res.json();
      if (data.success) {
        setUser(data.user);
      } else {
        localStorage.removeItem('token');
        setUser(null);
      }
    } catch (err) {
      console.error('Fetch me failed:', err);
      localStorage.removeItem('token');
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      fetchMe(token);
    } else {
      setLoading(false);
    }
  }, [fetchMe]);

  useEffect(() => {
    const onStorage = (event) => {
      if (event.key !== 'token') return;
      const token = localStorage.getItem('token');
      if (token) {
        fetchMe(token);
      } else {
        setUser(null);
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [fetchMe]);

  const login = async (role, credentials) => {
    try {
      const res = await fetch(`${API_BASE_URL}/auth/${role}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          identifier: credentials.identifier ?? credentials.email,
          password: credentials.password,
        })
      });
      const data = await res.json();
      
      if (data.success) {
        localStorage.setItem('token', data.token);
        setUser(data.user);
        return { success: true };
      } else {
        return { success: false, message: data.message };
      }
    } catch (err) {
      return { success: false, message: 'Connection to server failed' };
    }
  };

  const signup = async (role, userData) => {
    try {
      const res = await fetch(`${API_BASE_URL}/auth/${role}/signup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(userData)
      });
      const data = await res.json();
      
      if (data.success) {
        localStorage.setItem('token', data.token);
        setUser(data.user);
        return { success: true };
      } else {
        return { success: false, message: data.message };
      }
    } catch (err) {
      return { success: false, message: 'Connection to server failed' };
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
  };

  const deleteNotification = async (id) => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_BASE_URL}/notifications/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        setNotifications((prev) => prev.filter((n) => n.id !== id));
      }
    } catch (err) {
      console.error('Delete notification failed:', err);
    }
  };

  const analyzeQuality = async (imageFile) => {
    try {
      const token = localStorage.getItem('token');
      const formData = new FormData();
      formData.append('image', imageFile);

      const res = await fetch(`${API_BASE_URL}/ai/analyze-quality`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      });

      const data = await res.json();
      if (data.success) {
        return { success: true, data: data.data };
      } else {
        return { success: false, message: data.message || 'Analysis failed' };
      }
    } catch (err) {
      console.error('AI Analysis Error:', err);
      return { success: false, message: 'Server error during analysis' };
    }
  };

  const fetchQualityHistory = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_BASE_URL}/ai/quality-history`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      return data.success ? data.data : [];
    } catch (err) {
      console.error('Fetch history failed:', err);
      return [];
    }
  };

  // ---- Toast ----
  const showToast = useCallback((message, type = 'success') => {
    const id = `toast-${Date.now()}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3500);
  }, []);

  const dismissToast = (id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // ---- Crop Lots Actions ----
  const fetchMyCropLots = useCallback(async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_BASE_URL}/crop-lots/my-lots`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        setMyCropLots(data.data || []);
      }
      return data;
    } catch (err) {
      console.error('Fetch my crop lots failed:', err);
      return { success: false, message: 'Connection to server failed' };
    }
  }, []);

  const fetchPublishedCropLots = useCallback(async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_BASE_URL}/crop-lots/published`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        setPublishedCropLots(data.data || []);
      }
      return data;
    } catch (err) {
      console.error('Fetch published crop lots failed:', err);
      return { success: false, message: 'Connection to server failed' };
    }
  }, []);

  const createCropLotDraft = async (lotData) => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_BASE_URL}/crop-lots/draft`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(lotData)
      });
      return await res.json();
    } catch (err) {
      return { success: false, message: 'Server connection failed' };
    }
  };

  const updateCropLotDraft = async (id, lotData) => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_BASE_URL}/crop-lots/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(lotData)
      });
      return await res.json();
    } catch (err) {
      return { success: false, message: 'Server connection failed' };
    }
  };

  const uploadCropLotImages = async (id, files) => {
    try {
      const token = localStorage.getItem('token');
      const formData = new FormData();
      files.forEach(file => formData.append('images', file));

      const res = await fetch(`${API_BASE_URL}/crop-lots/${id}/upload`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
        body: formData
      });
      return await res.json();
    } catch (err) {
      return { success: false, message: 'Upload failed' };
    }
  };

  const publishCropLot = async (id) => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_BASE_URL}/crop-lots/${id}/publish`, {
        method: 'PATCH',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        fetchMyCropLots();
      }
      return data;
    } catch (err) {
      return { success: false, message: 'Publishing failed' };
    }
  };

  const fetchCropLotById = async (id) => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_BASE_URL}/crop-lots/${id}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      return await res.json();
    } catch (err) {
      return { success: false, message: 'Fetch failed' };
    }
  };

  const addCropLot = (lot) => {
    const newLot = {
      ...lot,
      id: `lot-${Date.now()}`,
      status: 'Available',
      visualQuality: 'Pending',
      images: [],
    };
    setMyCropLots((prev) => [newLot, ...prev]);
    return newLot;
  };

  const updateCropLot = (id, updates) => {
    setMyCropLots((prev) => prev.map((c) => ((c._id || c.id) === id ? { ...c, ...updates } : c)));
  };

  const deleteCropLot = async (id) => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_BASE_URL}/crop-lots/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        const matches = (c) => (c._id || c.id) !== id;
        setMyCropLots((prev) => prev.filter(matches));
        setPublishedCropLots((prev) => prev.filter(matches));
        showToast('Crop lot deleted successfully', 'success');
      } else {
        showToast(data.message || 'Deletion failed', 'error');
      }
      return data;
    } catch (err) {
      showToast('Deletion failed', 'error');
      return { success: false };
    }
  };

  const markCropSold = async (id) => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_BASE_URL}/crop-lots/${id}/sold`, {
        method: 'PATCH',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        const targetId = refId(id);
        const closed = (c) => (refId(c._id || c.id) === targetId ? { ...c, status: 'closed' } : c);
        setMyCropLots((prev) => prev.map(closed));
        setPublishedCropLots((prev) => prev.filter((c) => refId(c._id || c.id) !== targetId));
        showToast('Crop lot marked as sold', 'success');
      } else {
        showToast(data.message || 'Update failed', 'error');
      }
      return data;
    } catch (err) {
      showToast('Update failed', 'error');
      return { success: false };
    }
  };

  // ---- Offers & Real Transactions ----
  const fetchMyOffers = useCallback(async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_BASE_URL}/offers/my`, {
        headers: { 'Authorization': `Bearer ${token}` },
      });
      const data = await res.json();
      if (!data.success) {
        return { success: false, message: data.message || 'Failed to load offers' };
      }
      const mapped = (data.data || []).map(mapOffer);
      setOffers(mapped);

      // Derive actual authenticated transactions from accepted/completed deals
      const accepted = mapped.filter((o) => o.status === 'Accepted' || o.status === 'Completed');
      const realTx = accepted.map((o) => ({
        id: `AGR${o.id.slice(-5).toUpperCase()}`,
        crop: o.crop,
        quantity: o.quantity,
        unit: o.unit || 'tonnes',
        quality: o.quality || 'Standard',
        farmerName: o.fromRole === 'farmer' ? o.fromName : o.toName,
        buyerName: o.fromRole === 'buyer' ? o.fromName : o.toName,
        pricePerQuintal: o.pricePerQuintal,
        totalValue: o.totalValue || Math.round((Number(o.pricePerQuintal) || 0) * (Number(o.quantity) || 0)),
        deliveryLocation: o.deliveryLocation || 'Mandi Point',
        status: o.status,
        date: o.date || new Date().toISOString().split('T')[0],
        timeline: [
          { step: 'Offer', status: 'completed', timestamp: o.date ? `${o.date} 10:00` : null },
          { step: 'Negotiation', status: 'completed', timestamp: null },
          { step: 'Accepted', status: 'completed', timestamp: null },
          { step: 'Transportation', status: o.status === 'Completed' ? 'completed' : 'pending', timestamp: null },
          { step: 'Delivery', status: o.status === 'Completed' ? 'completed' : 'pending', timestamp: null },
          { step: 'Completed', status: o.status === 'Completed' ? 'completed' : 'pending', timestamp: null },
        ],
      }));
      setTransactions(realTx);

      const realPurchases = accepted.map((o) => ({
        id: `AGR${o.id.slice(-5).toUpperCase()}`,
        crop: o.crop,
        quantity: o.quantity,
        unit: o.unit || 'tonnes',
        quality: o.quality || 'Standard',
        farmerName: o.fromRole === 'farmer' ? o.fromName : o.toName,
        pricePerQuintal: o.pricePerQuintal,
        total: o.totalValue || (o.pricePerQuintal * o.quantity),
        delivery: o.deliveryLocation || 'Mandi Point',
        status: o.status,
        date: o.date || new Date().toISOString().split('T')[0],
      }));
      setPurchases(realPurchases);

      return { success: true, count: data.count ?? 0 };
    } catch (err) {
      console.error('Fetch offers failed:', err);
      return { success: false, message: 'Connection to server failed' };
    }
  }, []);

  const createOffer = async (offer) => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_BASE_URL}/offers`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          cropLotId: offer.cropLotId,
          toId: offer.toId,
          crop: offer.crop,
          variety: offer.variety,
          quantity: offer.quantity,
          unit: offer.unit,
          quality: offer.quality,
          pricePerQuintal: offer.pricePerQuintal,
          deliveryDate: offer.deliveryDate,
          deliveryLocation: offer.deliveryLocation,
          message: offer.message,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success && data.data) {
        const saved = mapOffer(data.data);
        setOffers((prev) => {
          if (prev.some((o) => o.id === saved.id)) return prev;
          return [saved, ...prev];
        });
        return { success: true, data: saved };
      }
      return {
        success: false,
        message: data.message || `Failed to send offer (HTTP ${res.status})`,
      };
    } catch (err) {
      console.error('Create offer failed:', err);
      return { success: false, message: 'Connection to server failed' };
    }
  };

  const updateOfferStatus = async (id, status) => {
    if (!isBackendId(id)) return { success: false, message: 'Offer not found' };

    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_BASE_URL}/offers/${id}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ status }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        return { success: false, message: data.message || 'Failed to update offer' };
      }
      setOffers((prev) => prev.map((o) => (o.id === id ? { ...o, status } : o)));

      // Refresh to keep transaction lists accurately in sync
      fetchMyOffers();
    } catch (err) {
      console.error('Update offer status failed:', err);
      return { success: false, message: 'Connection to server failed' };
    }

    return { success: true };
  };

  const addNegotiationMessage = async (offerId, payload) => {
    if (!isBackendId(offerId)) return { success: false, message: 'Offer not found' };

    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_BASE_URL}/offers/${offerId}/counter`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        return { success: false, message: data.message || 'Failed to send counter offer' };
      }

      setOffers((prev) =>
        prev.map((o) =>
          o.id === offerId
            ? {
                ...o,
                status: data.data?.status || 'Negotiating',
                negotiation: (data.data?.negotiation || []).map((n, i) => ({
                  id: n._id || `n${i}`,
                  ...n,
                })),
              }
            : o
        )
      );
      return { success: true, data: data.data };
    } catch (err) {
      console.error('Counter offer failed:', err);
      return { success: false, message: 'Connection to server failed' };
    }
  };

  // ---- Notifications ----
  const addNotification = (notif) => {
    const newNotif = {
      ...notif,
      id: `notif-${Date.now()}`,
      timestamp: new Date().toLocaleString('en-IN'),
      read: false,
    };
    setNotifications((prev) => [newNotif, ...prev]);

    const currentUserId = user?._id || user?.id;
    if (notif.userId === currentUserId || (!notif.userId && notif.role === user?.role)) {
      showToast(notif.title + ': ' + notif.message, 'info');
    }
  };

  const markNotificationRead = async (id) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));

    if (isBackendId(id)) {
      try {
        const token = localStorage.getItem('token');
        await fetch(`${API_BASE_URL}/notifications/${id}/read`, {
          method: 'PATCH',
          headers: { 'Authorization': `Bearer ${token}` },
        });
      } catch (err) {
        console.error('Mark notification read failed:', err);
      }
    }
  };

  const markAllNotificationsRead = async (role) => {
    setNotifications((prev) =>
      prev.map((n) => (n.role === role ? { ...n, read: true } : n))
    );

    try {
      const token = localStorage.getItem('token');
      await fetch(`${API_BASE_URL}/notifications/read-all`, {
        method: 'PATCH',
        headers: { 'Authorization': `Bearer ${token}` },
      });
    } catch (err) {
      console.error('Mark all notifications read failed:', err);
    }
  };

  const fetchNotifications = useCallback(async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_BASE_URL}/notifications/my`, {
        headers: { 'Authorization': `Bearer ${token}` },
      });
      const data = await res.json();
      if (!data.success) {
        return { success: false, message: data.message || 'Failed to load notifications' };
      }

      const backendNotifs = (data.data || []).map((n) => ({
        id: n._id,
        userId: n.user,
        role: n.role,
        category: n.category,
        type: n.type,
        title: n.title,
        message: n.message,
        icon: n.icon,
        read: n.read,
        offerId: n.offer ? String(n.offer) : '',
        cropLotId: n.cropLot ? String(n.cropLot) : '',
        timestamp: new Date(n.createdAt).toLocaleString('en-IN'),
      }));

      const backendIds = new Set(backendNotifs.map((n) => n.id));

      setNotifications((prev) => {
        const localOnly = prev.filter((n) => !isBackendId(n.id) && !backendIds.has(n.id));
        return [...backendNotifs, ...localOnly];
      });

      return { success: true, unreadCount: data.unreadCount ?? 0 };
    } catch (err) {
      console.error('Fetch notifications failed:', err);
      return { success: false, message: 'Connection to server failed' };
    }
  }, []);

  // ---- Requirements ----
  const fetchMyRequirements = useCallback(async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_BASE_URL}/requirements/my`, {
        headers: { 'Authorization': `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success) {
        setMyRequirements(data.data || []);
      }
      return data;
    } catch (err) {
      return { success: false, message: 'Connection to server failed' };
    }
  }, []);

  const fetchActiveRequirements = useCallback(async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_BASE_URL}/requirements/active`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success) {
        setActiveRequirements(data.data || []);
      }
      return data;
    } catch (err) {
      console.error('Fetch active requirements failed:', err);
      return { success: false, message: 'Connection to server failed' };
    }
  }, []);

  const createRequirement = async (payload) => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_BASE_URL}/requirements`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (data.success && data.data) {
        setMyRequirements((prev) => {
          const id = data.data._id;
          if (prev.some((r) => (r._id || r.id) === id)) return prev;
          return [data.data, ...prev];
        });
      }
      return data;
    } catch (err) {
      return { success: false, message: 'Connection to server failed' };
    }
  };

  const cancelRequirement = async (id) => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_BASE_URL}/requirements/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success) {
        setMyRequirements((prev) =>
          prev.map((r) =>
            (r._id || r.id) === id ? { ...r, status: data.data?.status || 'CANCELLED' } : r
          )
        );
      }
      return data;
    } catch (err) {
      return { success: false, message: 'Connection to server failed' };
    }
  };

  // ---- Cultivation Cost Calculations ----
  const fetchCostCalculations = useCallback(async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_BASE_URL}/cost-calculations`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success) {
        setCostCalculations(data.data || []);
      }
      return data;
    } catch (err) {
      console.error('Fetch cost calculations failed:', err);
      return { success: false, message: 'Connection to server failed' };
    }
  }, []);

  const saveCostCalculation = async (calcData) => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_BASE_URL}/cost-calculations`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(calcData),
      });
      const data = await res.json();
      if (data.success) {
        setCostCalculations((prev) => [data.data, ...prev]);
        showToast('Calculation saved successfully', 'success');
      } else {
        showToast(data.message || 'Failed to save calculation', 'error');
      }
      return data;
    } catch (err) {
      showToast('Connection failed', 'error');
      return { success: false, message: 'Server connection failed' };
    }
  };

  const updateCostCalculation = async (id, calcData) => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_BASE_URL}/cost-calculations/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(calcData),
      });
      const data = await res.json();
      if (data.success) {
        setCostCalculations((prev) => prev.map((c) => (c._id === id ? data.data : c)));
        showToast('Calculation updated', 'success');
      } else {
        showToast(data.message || 'Failed to update calculation', 'error');
      }
      return data;
    } catch (err) {
      showToast('Connection failed', 'error');
      return { success: false, message: 'Server connection failed' };
    }
  };

  const deleteCostCalculation = async (id) => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_BASE_URL}/cost-calculations/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success) {
        setCostCalculations((prev) => prev.filter((c) => c._id !== id));
        showToast('Calculation deleted', 'info');
      } else {
        showToast(data.message || 'Failed to delete calculation', 'error');
      }
      return data;
    } catch (err) {
      showToast('Connection failed', 'error');
      return { success: false, message: 'Server connection failed' };
    }
  };

  useEffect(() => {
    if (!user) {
      setNotifications([]);
      setMyRequirements([]);
      setActiveRequirements([]);
      setMyCropLots([]);
      setPublishedCropLots([]);
      setOffers([]);
      setTransactions([]);
      setPurchases([]);
      setCostCalculations([]);
      return;
    }
    fetchNotifications();
    fetchMyOffers();
    if (user.role === 'buyer') {
      fetchMyRequirements();
      fetchPublishedCropLots();
    } else if (user.role === 'farmer') {
      fetchMyCropLots();
      fetchActiveRequirements();
      fetchCostCalculations();
    }
  }, [
    user,
    fetchNotifications,
    fetchMyOffers,
    fetchMyRequirements,
    fetchActiveRequirements,
    fetchMyCropLots,
    fetchPublishedCropLots,
    fetchCostCalculations,
  ]);

  const cropLots = user?.role === 'buyer' ? publishedCropLots : myCropLots;
  const requirements = user?.role === 'buyer' ? myRequirements : activeRequirements;

  const value = {
    user,
    loading,
    login,
    signup,
    logout,
    cropLots,
    myCropLots,
    publishedCropLots,
    fetchMyCropLots,
    fetchPublishedCropLots,
    createCropLotDraft,
    updateCropLotDraft,
    uploadCropLotImages,
    publishCropLot,
    fetchCropLotById,
    addCropLot,
    updateCropLot,
    deleteCropLot,
    markCropSold,
    offers,
    fetchMyOffers,
    createOffer,
    updateOfferStatus,
    addNegotiationMessage,
    notifications,
    addNotification,
    fetchNotifications,
    markNotificationRead,
    markAllNotificationsRead,
    deleteNotification,
    analyzeQuality,
    fetchQualityHistory,
    requirements,
    myRequirements,
    activeRequirements,
    fetchMyRequirements,
    fetchActiveRequirements,
    createRequirement,
    cancelRequirement,
    costCalculations,
    fetchCostCalculations,
    saveCostCalculation,
    updateCostCalculation,
    deleteCostCalculation,
    transactions,
    purchases,
    toasts,
    showToast,
    dismissToast,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
