// ============================================================
// AGRISETU — Centralized Mock Data
// All mock data for the entire application lives here.
// ============================================================

export const crops = [
  { id: 'crop-1', name: 'Onion', variety: 'Red Nashik', unit: 'quintal' },
  { id: 'crop-2', name: 'Tomato', variety: 'Hybrid F1', unit: 'quintal' },
  { id: 'crop-3', name: 'Potato', variety: 'Chipsona', unit: 'quintal' },
  { id: 'crop-4', name: 'Wheat', variety: 'Lokwan', unit: 'quintal' },
  { id: 'crop-5', name: 'Rice', variety: 'Sona Masuri', unit: 'quintal' },
  { id: 'crop-6', name: 'Soybean', variety: 'JS 335', unit: 'quintal' },
  { id: 'crop-7', name: 'Cotton', variety: 'Bt Shankar', unit: 'quintal' },
  { id: 'crop-8', name: 'Banana', variety: 'Grand Nain', unit: 'quintal' },
  { id: 'crop-9', name: 'Mango', variety: 'Alphonso', unit: 'quintal' },
];

export const locations = [
  { city: 'Pune', district: 'Pune', state: 'Maharashtra' },
  { city: 'Nashik', district: 'Nashik', state: 'Maharashtra' },
  { city: 'Ahmednagar', district: 'Ahmednagar', state: 'Maharashtra' },
  { city: 'Satara', district: 'Satara', state: 'Maharashtra' },
  { city: 'Sangli', district: 'Sangli', state: 'Maharashtra' },
  { city: 'Kolhapur', district: 'Kolhapur', state: 'Maharashtra' },
  { city: 'Solapur', district: 'Solapur', state: 'Maharashtra' },
  { city: 'Nagpur', district: 'Nagpur', state: 'Maharashtra' },
];

export const supportedAiCrops = [
  'Apple', 'Banana', 'Bell Pepper', 'Carrot', 'Cucumber', 'Grape',
  'Guava', 'Jujube', 'Mango', 'Orange', 'Pomegranate', 'Potato',
  'Strawberry', 'Tomato',
];

// ============================================================
// Farmers
// ============================================================
export const mockFarmers = [];

// ============================================================
// Buyers
// ============================================================
export const mockBuyers = [];

// ============================================================
// Crop Lots (farmer's posted crops)
// ============================================================
export const mockCropLots = [];

// ============================================================
// Markets & Prices
// ============================================================
export const mockMarkets = [
  {
    id: 'market-1',
    name: 'Pune Market',
    state: 'Maharashtra',
    district: 'Pune',
    distance: 20,
    transportCost: 1500,
    storageCost: 500,
    otherCosts: 300,
    expectedLosses: 200,
  },
  {
    id: 'market-2',
    name: 'Nashik Market',
    state: 'Maharashtra',
    district: 'Nashik',
    distance: 170,
    transportCost: 8000,
    storageCost: 600,
    otherCosts: 400,
    expectedLosses: 300,
  },
  {
    id: 'market-3',
    name: 'Mumbai Market',
    state: 'Maharashtra',
    district: 'Mumbai',
    distance: 150,
    transportCost: 7000,
    storageCost: 800,
    otherCosts: 500,
    expectedLosses: 400,
  },
  {
    id: 'market-4',
    name: 'Solapur Market',
    state: 'Maharashtra',
    district: 'Solapur',
    distance: 110,
    transportCost: 5000,
    storageCost: 400,
    otherCosts: 250,
    expectedLosses: 150,
  },
  {
    id: 'market-5',
    name: 'Kolhapur Market',
    state: 'Maharashtra',
    district: 'Kolhapur',
    distance: 80,
    transportCost: 3500,
    storageCost: 450,
    otherCosts: 200,
    expectedLosses: 180,
  },
];

export const mockMarketPrices = [
  {
    marketId: 'market-1',
    market: 'Pune',
    crop: 'Onion',
    currentPrice: 2300,
    predictedPrice: 2350,
    demand: 'High',
    distance: '20 km',
    transportCost: 1500,
    storageCost: 500,
    otherCosts: 300,
    expectedLosses: 200,
    expectedRevenue: 230000,
    expectedNetRealization: 227500,
  },
  {
    marketId: 'market-2',
    market: 'Nashik',
    crop: 'Onion',
    currentPrice: 2450,
    predictedPrice: 2480,
    demand: 'Medium',
    distance: '170 km',
    transportCost: 8000,
    storageCost: 600,
    otherCosts: 400,
    expectedLosses: 300,
    expectedRevenue: 245000,
    expectedNetRealization: 235700,
  },
  {
    marketId: 'market-3',
    market: 'Mumbai',
    crop: 'Onion',
    currentPrice: 2500,
    predictedPrice: 2510,
    demand: 'High',
    distance: '150 km',
    transportCost: 7000,
    storageCost: 800,
    otherCosts: 500,
    expectedLosses: 400,
    expectedRevenue: 250000,
    expectedNetRealization: 241300,
  },
  {
    marketId: 'market-4',
    market: 'Solapur',
    crop: 'Onion',
    currentPrice: 2250,
    predictedPrice: 2280,
    demand: 'Low',
    distance: '110 km',
    transportCost: 5000,
    storageCost: 400,
    otherCosts: 250,
    expectedLosses: 150,
    expectedRevenue: 225000,
    expectedNetRealization: 218700,
  },
  {
    marketId: 'market-5',
    market: 'Kolhapur',
    crop: 'Onion',
    currentPrice: 2380,
    predictedPrice: 2400,
    demand: 'Medium',
    distance: '80 km',
    transportCost: 3500,
    storageCost: 450,
    otherCosts: 200,
    expectedLosses: 180,
    expectedRevenue: 238000,
    expectedNetRealization: 233670,
  },
];

// ============================================================
// Historical & Predicted Price Data (for charts)
// ============================================================
export const mockHistoricalPrices = [
  { date: 'Sep 15', price: 2100, predicted: null },
  { date: 'Sep 17', price: 2150, predicted: null },
  { date: 'Sep 19', price: 2200, predicted: null },
  { date: 'Sep 21', price: 2180, predicted: null },
  { date: 'Sep 23', price: 2250, predicted: null },
  { date: 'Sep 25', price: 2280, predicted: null },
  { date: 'Sep 27', price: 2300, predicted: null },
  { date: 'Sep 29', price: 2300, predicted: 2300 },
  { date: 'Oct 01', price: null, predicted: 2350 },
  { date: 'Oct 03', price: null, predicted: 2380 },
  { date: 'Oct 05', price: null, predicted: 2420 },
  { date: 'Oct 07', price: null, predicted: 2450 },
];

export const mockMarketComparison = [
  { market: 'Pune', currentPrice: 2300, predictedPrice: 2350, netRealization: 227500 },
  { market: 'Nashik', currentPrice: 2450, predictedPrice: 2480, netRealization: 235700 },
  { market: 'Mumbai', currentPrice: 2500, predictedPrice: 2510, netRealization: 241300 },
  { market: 'Solapur', currentPrice: 2250, predictedPrice: 2280, netRealization: 218700 },
  { market: 'Kolhapur', currentPrice: 2380, predictedPrice: 2400, netRealization: 233670 },
];

// ============================================================
// Demand Data
// ============================================================
export const mockDemandData = [
  { date: 'Sep 20', demand: 55, buyers: 12 },
  { date: 'Sep 22', demand: 62, buyers: 14 },
  { date: 'Sep 24', demand: 58, buyers: 13 },
  { date: 'Sep 26', demand: 68, buyers: 16 },
  { date: 'Sep 28', demand: 72, buyers: 18 },
  { date: 'Sep 29', demand: 72, buyers: 18 },
];

export const mockDemandSummary = {
  activeBuyers: 18,
  activeDemandTonnes: 72,
  avgTargetPrice: 2400,
  demandLevel: 'HIGH',
  trend: 'Increasing',
};

// ============================================================
// Buyer Requirements
// ============================================================
export const mockBuyerRequirements = [
  {
    id: 'req-1',
    buyerId: 'buyer-1',
    buyerName: 'ABC Foods Pvt Ltd',
    crop: 'Onion',
    variety: 'Red Nashik',
    quantity: 8,
    unit: 'tonnes',
    quality: 'Grade A',
    targetPrice: 2400,
    location: 'Pune',
    state: 'Maharashtra',
    requiredBy: '2 days',
    additionalRequirements: 'Uniform bulb size, no sprouting',
    status: 'Active',
    postedDate: '2025-09-28',
  },
  {
    id: 'req-2',
    buyerId: 'buyer-2',
    buyerName: 'FreshMart Retail',
    crop: 'Tomato',
    variety: 'Hybrid F1',
    quantity: 5,
    unit: 'tonnes',
    quality: 'Grade A',
    targetPrice: 2100,
    location: 'Nashik',
    state: 'Maharashtra',
    requiredBy: '3 days',
    additionalRequirements: 'Firm, red, uniform ripeness',
    status: 'Active',
    postedDate: '2025-09-27',
  },
  {
    id: 'req-3',
    buyerId: 'buyer-3',
    buyerName: 'Global Exports Co.',
    crop: 'Mango',
    variety: 'Alphonso',
    quantity: 12,
    unit: 'tonnes',
    quality: 'Grade A',
    targetPrice: 5500,
    location: 'Mumbai',
    state: 'Maharashtra',
    requiredBy: '5 days',
    additionalRequirements: 'Export quality, no blemishes, ripeness 70-80%',
    status: 'Active',
    postedDate: '2025-09-26',
  },
  {
    id: 'req-4',
    buyerId: 'buyer-4',
    buyerName: 'Shri Krishna Wholesalers',
    crop: 'Potato',
    variety: 'Chipsona',
    quantity: 20,
    unit: 'tonnes',
    quality: 'Grade B',
    targetPrice: 1500,
    location: 'Kolhapur',
    state: 'Maharashtra',
    requiredBy: '7 days',
    additionalRequirements: 'Low sugar content for chips processing',
    status: 'Active',
    postedDate: '2025-09-25',
  },
  {
    id: 'req-5',
    buyerId: 'buyer-1',
    buyerName: 'ABC Foods Pvt Ltd',
    crop: 'Soybean',
    variety: 'JS 335',
    quantity: 10,
    unit: 'tonnes',
    quality: 'Grade A',
    targetPrice: 4300,
    location: 'Pune',
    state: 'Maharashtra',
    requiredBy: '5 days',
    additionalRequirements: 'Moisture below 12%',
    status: 'Active',
    postedDate: '2025-09-28',
  },
];

// ============================================================
// Offers (two-way: farmer→buyer and buyer→farmer)
// ============================================================
export const mockOffers = [
  {
    id: 'offer-1',
    direction: 'received',
    fromName: 'ABC Foods Pvt Ltd',
    fromId: 'buyer-1',
    fromRole: 'buyer',
    toName: 'Rajesh Patil',
    toId: 'farmer-1',
    toRole: 'farmer',
    crop: 'Onion',
    quantity: 5,
    unit: 'tonnes',
    quality: 'Grade A',
    pricePerQuintal: 2400,
    totalValue: 120000,
    deliveryDate: '2025-10-01',
    deliveryLocation: 'Pune',
    message: 'We need 5 tonnes of Grade-A Onion. Can deliver pickup at farm.',
    status: 'Pending',
    date: '2025-09-28',
    negotiation: [
      { id: 'n1', role: 'buyer', author: 'ABC Foods', message: 'I can offer ₹2,400/q for 8 tonnes.', price: 2400, quantity: 8, timestamp: '2025-09-28 10:30' },
    ],
  },
  {
    id: 'offer-2',
    direction: 'sent',
    fromName: 'Rajesh Patil',
    fromId: 'farmer-1',
    fromRole: 'farmer',
    toName: 'FreshMart Retail',
    toId: 'buyer-2',
    toRole: 'buyer',
    crop: 'Tomato',
    quantity: 4,
    unit: 'tonnes',
    quality: 'Grade A',
    pricePerQuintal: 2050,
    totalValue: 82000,
    deliveryDate: '2025-10-02',
    deliveryLocation: 'Satara',
    message: '4 tonnes of Grade-A Tomato available. Price slightly above your target.',
    status: 'Negotiating',
    date: '2025-09-27',
    negotiation: [
      { id: 'n1', role: 'farmer', author: 'Rajesh Patil', message: 'I can provide 4 tonnes at ₹2,050/q.', price: 2050, quantity: 4, timestamp: '2025-09-27 14:00' },
      { id: 'n2', role: 'buyer', author: 'FreshMart', message: 'Can you do ₹2,000/q?', price: 2000, quantity: 4, timestamp: '2025-09-27 15:30' },
      { id: 'n3', role: 'farmer', author: 'Rajesh Patil', message: '₹2,025/q is my best price.', price: 2025, quantity: 4, timestamp: '2025-09-27 16:00' },
    ],
  },
  {
    id: 'offer-3',
    direction: 'received',
    fromName: 'Shri Krishna Wholesalers',
    fromId: 'buyer-4',
    fromRole: 'buyer',
    toName: 'Rajesh Patil',
    toId: 'farmer-1',
    toRole: 'farmer',
    crop: 'Onion',
    quantity: 10,
    unit: 'tonnes',
    quality: 'Grade A',
    pricePerQuintal: 2350,
    totalValue: 235000,
    deliveryDate: '2025-10-03',
    deliveryLocation: 'Kolhapur',
    message: 'Interested in your full 10-tonne lot. Pickup from Pune.',
    status: 'Pending',
    date: '2025-09-29',
    negotiation: [
      { id: 'n1', role: 'buyer', author: 'Shri Krishna', message: 'We can offer ₹2,350/q for 10 tonnes, pickup from Pune.', price: 2350, quantity: 10, timestamp: '2025-09-29 09:00' },
    ],
  },
  {
    id: 'offer-4',
    direction: 'sent',
    fromName: 'Rajesh Patil',
    fromId: 'farmer-1',
    fromRole: 'farmer',
    toName: 'ABC Foods Pvt Ltd',
    toId: 'buyer-1',
    toRole: 'buyer',
    crop: 'Onion',
    quantity: 8,
    unit: 'tonnes',
    quality: 'Grade A',
    pricePerQuintal: 2425,
    totalValue: 194000,
    deliveryDate: '2025-10-01',
    deliveryLocation: 'Pune',
    message: 'Counter offer: 8 tonnes at ₹2,425/q.',
    status: 'Accepted',
    date: '2025-09-26',
    negotiation: [
      { id: 'n1', role: 'buyer', author: 'ABC Foods', message: 'I can offer ₹2,400/q for 8 tonnes.', price: 2400, quantity: 8, timestamp: '2025-09-26 11:00' },
      { id: 'n2', role: 'farmer', author: 'Rajesh Patil', message: 'I can provide 8 tonnes at ₹2,450/q.', price: 2450, quantity: 8, timestamp: '2025-09-26 12:00' },
      { id: 'n3', role: 'buyer', author: 'ABC Foods', message: '₹2,425/q?', price: 2425, quantity: 8, timestamp: '2025-09-26 13:00' },
      { id: 'n4', role: 'farmer', author: 'Rajesh Patil', message: 'Accepted.', price: 2425, quantity: 8, timestamp: '2025-09-26 13:30' },
    ],
  },
  {
    id: 'offer-5',
    direction: 'received',
    fromName: 'Global Exports Co.',
    fromId: 'buyer-3',
    fromRole: 'buyer',
    toName: 'Rajesh Patil',
    toId: 'farmer-1',
    toRole: 'farmer',
    crop: 'Mango',
    quantity: 6,
    unit: 'tonnes',
    quality: 'Grade A',
    pricePerQuintal: 5200,
    totalValue: 312000,
    deliveryDate: '2025-10-05',
    deliveryLocation: 'Mumbai',
    message: 'Need export-quality Alphonso. Can pick up from your location.',
    status: 'Rejected',
    date: '2025-09-24',
    negotiation: [
      { id: 'n1', role: 'buyer', author: 'Global Exports', message: '₹5,200/q for 6 tonnes.', price: 5200, quantity: 6, timestamp: '2025-09-24 10:00' },
      { id: 'n2', role: 'farmer', author: 'Rajesh Patil', message: 'Sorry, no Mango crop available currently.', price: 0, quantity: 0, timestamp: '2025-09-24 11:00' },
    ],
  },
];

// ============================================================
// Notifications
// ============================================================
export const mockNotifications = [
  {
    id: 'notif-1',
    role: 'farmer',
    category: 'Offers',
    type: 'NEW BUYER OFFER',
    title: 'New Buyer Offer',
    message: 'ABC Foods wants to buy 5 tonnes of Onion at ₹2,400/q.',
    timestamp: '2025-09-29 08:30',
    read: false,
    icon: 'offer',
  },
  {
    id: 'notif-2',
    role: 'farmer',
    category: 'Buyer Requirements',
    type: 'NEW BUYER REQUIREMENT',
    title: 'New Buyer Requirement',
    message: 'A buyer near Pune is looking for 10 tonnes of Grade-A Tomato.',
    timestamp: '2025-09-29 07:15',
    read: false,
    icon: 'requirement',
  },
  {
    id: 'notif-3',
    role: 'farmer',
    category: 'Market',
    type: 'MARKET UPDATE',
    title: 'Market Update',
    message: 'Onion price in Pune increased today.',
    timestamp: '2025-09-29 06:00',
    read: true,
    icon: 'market',
  },
  {
    id: 'notif-4',
    role: 'farmer',
    category: 'AI Insights',
    type: 'AI INSIGHT',
    title: 'AI Insight',
    message: 'A nearby market currently shows higher expected net realization within your selling window.',
    timestamp: '2025-09-28 18:00',
    read: false,
    icon: 'ai',
  },
  {
    id: 'notif-5',
    role: 'farmer',
    category: 'Transactions',
    type: 'OFFER ACCEPTED',
    title: 'Offer Accepted',
    message: 'Your offer has been accepted by ABC Foods.',
    timestamp: '2025-09-26 13:30',
    read: true,
    icon: 'check',
  },
  {
    id: 'notif-6',
    role: 'buyer',
    category: 'Crops',
    type: 'NEW CROP AVAILABLE',
    title: 'New Crop Available',
    message: '8 tonnes of Grade-A Onion are available near Pune.',
    timestamp: '2025-09-29 08:00',
    read: false,
    icon: 'crop',
  },
  {
    id: 'notif-7',
    role: 'buyer',
    category: 'Offers',
    type: 'FARMER OFFER',
    title: 'Farmer Offer',
    message: 'Farmer Rajesh Patil offered 6 tonnes of Grade-A Onion at ₹2,450/q.',
    timestamp: '2025-09-28 16:00',
    read: false,
    icon: 'offer',
  },
  {
    id: 'notif-8',
    role: 'buyer',
    category: 'Transactions',
    type: 'OFFER ACCEPTED',
    title: 'Offer Accepted',
    message: 'Your offer for 8 tonnes of Onion was accepted.',
    timestamp: '2025-09-26 13:30',
    read: true,
    icon: 'check',
  },
  {
    id: 'notif-9',
    role: 'buyer',
    category: 'Requirements',
    type: 'REQUIREMENT MATCHED',
    title: 'Requirement Matched',
    message: 'Your Tomato requirement has been matched with 3 available crop lots.',
    timestamp: '2025-09-28 12:00',
    read: false,
    icon: 'requirement',
  },
];

// ============================================================
// Transactions
// ============================================================
export const mockTransactions = [
  {
    id: 'AGR10231',
    crop: 'Onion',
    quantity: 8,
    unit: 'tonnes',
    quality: 'Grade A',
    farmerName: 'Rajesh Patil',
    buyerName: 'ABC Foods Pvt Ltd',
    pricePerQuintal: 2425,
    totalValue: 194000,
    deliveryLocation: 'Pune',
    status: 'Transportation',
    date: '2025-09-26',
    timeline: [
      { step: 'Offer', status: 'completed', timestamp: '2025-09-26 11:00' },
      { step: 'Negotiation', status: 'completed', timestamp: '2025-09-26 13:00' },
      { step: 'Accepted', status: 'completed', timestamp: '2025-09-26 13:30' },
      { step: 'Transportation', status: 'current', timestamp: '2025-09-29 08:00' },
      { step: 'Delivery', status: 'pending', timestamp: null },
      { step: 'Completed', status: 'pending', timestamp: null },
    ],
  },
  {
    id: 'AGR10225',
    crop: 'Wheat',
    quantity: 20,
    unit: 'tonnes',
    quality: 'Grade A',
    farmerName: 'Rajesh Patil',
    buyerName: 'Shri Krishna Wholesalers',
    pricePerQuintal: 2550,
    totalValue: 510000,
    deliveryLocation: 'Kolhapur',
    status: 'Completed',
    date: '2025-09-20',
    timeline: [
      { step: 'Offer', status: 'completed', timestamp: '2025-09-15 10:00' },
      { step: 'Negotiation', status: 'completed', timestamp: '2025-09-16 14:00' },
      { step: 'Accepted', status: 'completed', timestamp: '2025-09-17 09:00' },
      { step: 'Transportation', status: 'completed', timestamp: '2025-09-18 08:00' },
      { step: 'Delivery', status: 'completed', timestamp: '2025-09-19 14:00' },
      { step: 'Completed', status: 'completed', timestamp: '2025-09-20 10:00' },
    ],
  },
  {
    id: 'AGR10240',
    crop: 'Tomato',
    quantity: 4,
    unit: 'tonnes',
    quality: 'Grade A',
    farmerName: 'Rajesh Patil',
    buyerName: 'FreshMart Retail',
    pricePerQuintal: 2025,
    totalValue: 81000,
    deliveryLocation: 'Satara',
    status: 'Accepted',
    date: '2025-09-27',
    timeline: [
      { step: 'Offer', status: 'completed', timestamp: '2025-09-27 14:00' },
      { step: 'Negotiation', status: 'completed', timestamp: '2025-09-27 16:00' },
      { step: 'Accepted', status: 'current', timestamp: '2025-09-28 10:00' },
      { step: 'Transportation', status: 'pending', timestamp: null },
      { step: 'Delivery', status: 'pending', timestamp: null },
      { step: 'Completed', status: 'pending', timestamp: null },
    ],
  },
];

// ============================================================
// AI Results (mock crop quality analysis)
// ============================================================
export const mockAiResults = [
  {
    id: 'ai-1',
    crop: 'Tomato',
    condition: 'Healthy',
    confidence: 96.8,
    status: 'Accepted',
    timestamp: '2025-09-28 14:00',
    imageUrl: null,
  notes: 'No visible signs of rot, discoloration, or pest damage detected.',
  },
  {
    id: 'ai-2',
    crop: 'Onion',
    condition: 'Healthy',
    confidence: 94.2,
    status: 'Accepted',
    timestamp: '2025-09-27 11:00',
    imageUrl: null,
    notes: 'Bulbs appear firm and uniform in color.',
  },
  {
    id: 'ai-3',
    crop: 'Potato',
    condition: 'Minor Defects',
    confidence: 82.5,
    status: 'Review Recommended',
    timestamp: '2025-09-26 09:00',
    imageUrl: null,
    notes: 'Some visible surface blemishes detected. Recommend manual inspection.',
  },
];

// ============================================================
// AI Selling Intelligence — Best Available Options
// ============================================================
export const mockSellingOptions = [
  {
    id: 'opt-1',
    market: 'Pune Market',
    buyer: 'ABC Foods Pvt Ltd',
    type: 'buyer',
    expectedPrice: 2400,
    expectedRevenue: 240000,
    transport: 1500,
    storage: 0,
    otherCosts: 300,
    expectedNetRealization: 238200,
    sellingTime: 'Available Now',
    demand: 'High',
    distance: '20 km',
    label: 'Available Now',
  },
  {
    id: 'opt-2',
    market: 'Mumbai Market',
    buyer: null,
    type: 'market',
    expectedPrice: 2500,
    expectedRevenue: 250000,
    transport: 7000,
    storage: 800,
    otherCosts: 500,
    expectedNetRealization: 241700,
    sellingTime: 'Within Your Selling Window',
    demand: 'High',
    distance: '150 km',
    label: 'Within Your Selling Window',
  },
  {
    id: 'opt-3',
    market: 'Nashik Market',
    buyer: 'FreshMart Retail',
    type: 'buyer',
    expectedPrice: 2480,
    expectedRevenue: 248000,
    transport: 8000,
    storage: 600,
    otherCosts: 400,
    expectedNetRealization: 239000,
    sellingTime: 'Within Your Selling Window',
    demand: 'Medium',
    distance: '170 km',
    label: 'Within Your Selling Window',
  },
  {
    id: 'opt-4',
    market: 'Kolhapur Market',
    buyer: 'Shri Krishna Wholesalers',
    type: 'buyer',
    expectedPrice: 2380,
    expectedRevenue: 238000,
    transport: 3500,
    storage: 450,
    otherCosts: 200,
    expectedNetRealization: 233850,
    sellingTime: 'Available Now',
    demand: 'Medium',
    distance: '80 km',
    label: 'Nearby',
  },
  {
    id: 'opt-5',
    market: 'Solapur Market',
    buyer: null,
    type: 'market',
    expectedPrice: 2280,
    expectedRevenue: 228000,
    transport: 5000,
    storage: 400,
    otherCosts: 250,
    expectedNetRealization: 222350,
    sellingTime: 'Requires Storage',
    demand: 'Low',
    distance: '110 km',
    label: 'Requires Storage',
  },
];

// ============================================================
// Recent Buyer Activity (for farmer dashboard)
// ============================================================
export const mockBuyerActivity = [
  { id: 'act-1', buyer: 'ABC Foods', crop: 'Onion', quantity: '8 tonnes', quality: 'Grade A', location: 'Pune', timestamp: '2 hours ago' },
  { id: 'act-2', buyer: 'FreshMart Retail', crop: 'Tomato', quantity: '5 tonnes', quality: 'Grade A', location: 'Nashik', timestamp: '5 hours ago' },
  { id: 'act-3', buyer: 'Global Exports Co.', crop: 'Mango', quantity: '12 tonnes', quality: 'Grade A', location: 'Mumbai', timestamp: '1 day ago' },
  { id: 'act-4', buyer: 'Shri Krishna Wholesalers', crop: 'Potato', quantity: '20 tonnes', quality: 'Grade B', location: 'Kolhapur', timestamp: '1 day ago' },
];

// ============================================================
// Buyer Purchases
// ============================================================
export const mockPurchases = [
  {
    id: 'AGR10231',
    crop: 'Onion',
    quantity: 8,
    unit: 'tonnes',
    quality: 'Grade A',
    farmerName: 'Rajesh Patil',
    pricePerQuintal: 2425,
    total: 194000,
    delivery: 'Pune',
    status: 'In Transit',
    date: '2025-09-26',
  },
  {
    id: 'AGR10225',
    crop: 'Wheat',
    quantity: 20,
    unit: 'tonnes',
    quality: 'Grade A',
    farmerName: 'Rajesh Patil',
    pricePerQuintal: 2550,
    total: 510000,
    delivery: 'Kolhapur',
    status: 'Delivered',
    date: '2025-09-20',
  },
  {
    id: 'AGR10240',
    crop: 'Tomato',
    quantity: 4,
    unit: 'tonnes',
    quality: 'Grade A',
    farmerName: 'Rajesh Patil',
    pricePerQuintal: 2025,
    total: 81000,
    delivery: 'Satara',
    status: 'Accepted',
    date: '2025-09-27',
  },
];

// ============================================================
// AI Placeholder Functions (mock responses)
// ============================================================

// Model 1: Crop Quality Classification
export function mockCropQualityAnalysis(imageData) {
  return {
    crop: 'Tomato',
    condition: 'Healthy',
    confidence: 96.8,
    status: 'Accepted',
    notes: 'No visible signs of rot, discoloration, or pest damage detected.',
    timestamp: new Date().toLocaleString('en-IN'),
    disclaimer: 'Visual classification only. Does not detect pesticide residue, internal defects, moisture, chemical contamination, or nutritional content.',
  };
}

// Model 2: Market Price Prediction
export function mockPricePrediction(crop, market) {
  return {
    todayPrice: 2300,
    predictedPrice: 2350,
    change: 2.17,
    horizon: '7 days',
    confidence: 'Medium',
    disclaimer: 'DEMO / MOCK prediction. Not a real ML model output.',
  };
}

// Model 3: Buyer Demand Prediction
export function mockDemandPrediction(crop) {
  return {
    activeBuyers: 18,
    activeDemandTonnes: 72,
    avgTargetPrice: 2400,
    demandLevel: 'HIGH',
    trend: 'Increasing',
    disclaimer: 'Active buyer demand observed on AgriSetu. Not total market demand.',
  };
}

// Model 4: Buyer Suitability / Matching
export function mockBuyerMatching(buyerId, cropLotId) {
  return {
    suitabilityScore: 94,
    factors: {
      cropMatch: true,
      quantityMatch: true,
      qualityMatch: true,
      locationProximity: true,
      priceAlignment: true,
    },
    disclaimer: 'MOCK suitability score. Will be computed by Model 4 when connected.',
  };
}
