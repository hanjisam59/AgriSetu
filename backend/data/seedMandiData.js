'use strict';

const fs = require('fs');
const path = require('path');

const csvPath = path.join(__dirname, 'maharashtra_mandi_prices.csv');

// Commodity definitions with their realistic price baselines and typical markets in Maharashtra
const COMMODITY_CONFIGS = [
  {
    name: 'Onion',
    code: '23',
    variety: 'Red',
    basePrice: 2400,
    volatility: 0.12,
    markets: [
      { name: 'Lasalgaon', district: 'Nashik', premium: 100 },
      { name: 'Pimpalgaon', district: 'Nashik', premium: 80 },
      { name: 'Nashik', district: 'Nashik', premium: 50 },
      { name: 'Pune', district: 'Pune', premium: -30 },
      { name: 'Solapur', district: 'Solapur', premium: -80 },
      { name: 'Ahmednagar', district: 'Ahmednagar', premium: -40 },
      { name: 'Yeola', district: 'Nashik', premium: 30 },
      { name: 'Khed', district: 'Pune', premium: -50 }
    ]
  },
  {
    name: 'Tomato',
    code: '24',
    variety: 'Hybrid',
    basePrice: 1950,
    volatility: 0.18,
    markets: [
      { name: 'Narayangaon', district: 'Pune', premium: 120 },
      { name: 'Pune', district: 'Pune', premium: 60 },
      { name: 'Nashik', district: 'Nashik', premium: 20 },
      { name: 'Sangamner', district: 'Ahmednagar', premium: -30 },
      { name: 'Kolhapur', district: 'Kolhapur', premium: 40 },
      { name: 'Satara', district: 'Satara', premium: -40 },
      { name: 'Nagpur', district: 'Nagpur', premium: 80 }
    ]
  },
  {
    name: 'Potato',
    code: '25',
    variety: 'Jyoti',
    basePrice: 1850,
    volatility: 0.08,
    markets: [
      { name: 'Manchar', district: 'Pune', premium: 80 },
      { name: 'Pune', district: 'Pune', premium: 40 },
      { name: 'Khed', district: 'Pune', premium: 30 },
      { name: 'Kolhapur', district: 'Kolhapur', premium: -20 },
      { name: 'Vashi (Mumbai)', district: 'Mumbai', premium: 150 },
      { name: 'Solapur', district: 'Solapur', premium: -60 },
      { name: 'Nagpur', district: 'Nagpur', premium: 10 }
    ]
  },
  {
    name: 'Wheat',
    code: '1',
    variety: 'Lokwan',
    basePrice: 2650,
    volatility: 0.05,
    markets: [
      { name: 'Pune', district: 'Pune', premium: 50 },
      { name: 'Solapur', district: 'Solapur', premium: -30 },
      { name: 'Nagpur', district: 'Nagpur', premium: 40 },
      { name: 'Akola', district: 'Akola', premium: -40 },
      { name: 'Amravati', district: 'Amravati', premium: -50 },
      { name: 'Ahmednagar', district: 'Ahmednagar', premium: 0 },
      { name: 'Jalgaon', district: 'Jalgaon', premium: -20 }
    ]
  },
  {
    name: 'Soybean',
    code: '13',
    variety: 'Yellow',
    basePrice: 4750,
    volatility: 0.07,
    markets: [
      { name: 'Latur', district: 'Latur', premium: 120 },
      { name: 'Akola', district: 'Akola', premium: 50 },
      { name: 'Amravati', district: 'Amravati', premium: 30 },
      { name: 'Nanded', district: 'Nanded', premium: 40 },
      { name: 'Washim', district: 'Washim', premium: -30 },
      { name: 'Nagpur', district: 'Nagpur', premium: 60 },
      { name: 'Jalna', district: 'Jalna', premium: 10 }
    ]
  },
  {
    name: 'Cotton',
    code: '14',
    variety: 'Medium Staple',
    basePrice: 7200,
    volatility: 0.06,
    markets: [
      { name: 'Nagpur', district: 'Nagpur', premium: 100 },
      { name: 'Yavatmal', district: 'Yavatmal', premium: 70 },
      { name: 'Wardha', district: 'Wardha', premium: 50 },
      { name: 'Amravati', district: 'Amravati', premium: 20 },
      { name: 'Jalgaon', district: 'Jalgaon', premium: 40 },
      { name: 'Aurangabad', district: 'Chhatrapati Sambhajinagar', premium: -30 }
    ]
  },
  {
    name: 'Gram',
    code: '6',
    variety: 'Chana',
    basePrice: 5850,
    volatility: 0.06,
    markets: [
      { name: 'Latur', district: 'Latur', premium: 90 },
      { name: 'Akola', district: 'Akola', premium: 60 },
      { name: 'Solapur', district: 'Solapur', premium: 10 },
      { name: 'Ahmednagar', district: 'Ahmednagar', premium: -20 },
      { name: 'Amravati', district: 'Amravati', premium: 20 },
      { name: 'Nagpur', district: 'Nagpur', premium: 40 }
    ]
  },
  {
    name: 'Maize',
    code: '4',
    variety: 'Yellow',
    basePrice: 2200,
    volatility: 0.05,
    markets: [
      { name: 'Nashik', district: 'Nashik', premium: 50 },
      { name: 'Malegaon', district: 'Nashik', premium: 30 },
      { name: 'Jalna', district: 'Jalna', premium: -20 },
      { name: 'Aurangabad', district: 'Chhatrapati Sambhajinagar', premium: 20 },
      { name: 'Kolhapur', district: 'Kolhapur', premium: 60 },
      { name: 'Sangli', district: 'Sangli', premium: 10 }
    ]
  },
  {
    name: 'Pomegranate',
    code: '78',
    variety: 'Bhagwa',
    basePrice: 8500,
    volatility: 0.15,
    markets: [
      { name: 'Solapur', district: 'Solapur', premium: 300 },
      { name: 'Sangola', district: 'Solapur', premium: 450 },
      { name: 'Pandharpur', district: 'Solapur', premium: 250 },
      { name: 'Nashik', district: 'Nashik', premium: 100 },
      { name: 'Pune', district: 'Pune', premium: -150 },
      { name: 'Ahmednagar', district: 'Ahmednagar', premium: 50 }
    ]
  },
  {
    name: 'Banana',
    code: '61',
    variety: 'Grand Nain',
    basePrice: 1650,
    volatility: 0.09,
    markets: [
      { name: 'Jalgaon', district: 'Jalgaon', premium: 120 },
      { name: 'Raver', district: 'Jalgaon', premium: 150 },
      { name: 'Chopda', district: 'Jalgaon', premium: 80 },
      { name: 'Pune', district: 'Pune', premium: -50 },
      { name: 'Solapur', district: 'Solapur', premium: -90 },
      { name: 'Nanded', district: 'Nanded', premium: 20 }
    ]
  },
  {
    name: 'Grapes',
    code: '72',
    variety: 'Thomson Seedless',
    basePrice: 6200,
    volatility: 0.16,
    markets: [
      { name: 'Nashik', district: 'Nashik', premium: 250 },
      { name: 'Pimpalgaon', district: 'Nashik', premium: 300 },
      { name: 'Sangli', district: 'Sangli', premium: 200 },
      { name: 'Tasgaon', district: 'Sangli', premium: 280 },
      { name: 'Pune', district: 'Pune', premium: -100 },
      { name: 'Solapur', district: 'Solapur', premium: -50 }
    ]
  },
  {
    name: 'Rice',
    code: '2',
    variety: 'Common',
    basePrice: 3100,
    volatility: 0.04,
    markets: [
      { name: 'Nagpur', district: 'Nagpur', premium: 60 },
      { name: 'Gondia', district: 'Gondia', premium: -40 },
      { name: 'Bhandara', district: 'Bhandara', premium: -30 },
      { name: 'Kolhapur', district: 'Kolhapur', premium: 80 },
      { name: 'Pune', district: 'Pune', premium: 120 }
    ]
  },
  {
    name: 'Mango',
    code: '75',
    variety: 'Alphonso',
    basePrice: 7500,
    volatility: 0.22,
    markets: [
      { name: 'Ratnagiri', district: 'Ratnagiri', premium: 500 },
      { name: 'Pune', district: 'Pune', premium: 200 },
      { name: 'Vashi (Mumbai)', district: 'Mumbai', premium: 800 },
      { name: 'Kolhapur', district: 'Kolhapur', premium: -100 },
      { name: 'Solapur', district: 'Solapur', premium: -300 }
    ]
  },
  {
    name: 'Green Chilli',
    code: '33',
    variety: 'G-4',
    basePrice: 4200,
    volatility: 0.14,
    markets: [
      { name: 'Pune', district: 'Pune', premium: 150 },
      { name: 'Nashik', district: 'Nashik', premium: 50 },
      { name: 'Nagpur', district: 'Nagpur', premium: 80 },
      { name: 'Kolhapur', district: 'Kolhapur', premium: -40 },
      { name: 'Solapur', district: 'Solapur', premium: -80 }
    ]
  },
  {
    name: 'Ginger',
    code: '41',
    variety: 'Fresh',
    basePrice: 6800,
    volatility: 0.12,
    markets: [
      { name: 'Satara', district: 'Satara', premium: 250 },
      { name: 'Kolhapur', district: 'Kolhapur', premium: 150 },
      { name: 'Pune', district: 'Pune', premium: 80 },
      { name: 'Vashi (Mumbai)', district: 'Mumbai', premium: 400 },
      { name: 'Nagpur', district: 'Nagpur', premium: -100 }
    ]
  },
  {
    name: 'Garlic',
    code: '42',
    variety: 'Desi',
    basePrice: 9400,
    volatility: 0.15,
    markets: [
      { name: 'Pune', district: 'Pune', premium: 200 },
      { name: 'Nashik', district: 'Nashik', premium: 100 },
      { name: 'Solapur', district: 'Solapur', premium: -150 },
      { name: 'Nagpur', district: 'Nagpur', premium: 50 },
      { name: 'Ahmednagar', district: 'Ahmednagar', premium: -80 }
    ]
  }
];

// Helper: pseudo-random number generator with deterministic seed
function createRng(seed) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return function() {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function formatDateDMY(d) {
  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const year = d.getFullYear();
  return `${day}-${month}-${year}`;
}

function generateDataset() {
  const stream = fs.createWriteStream(csvPath, { encoding: 'utf8' });
  stream.write('Arrival_Date,Commodity,Commodity_Code,District,Grade,Market,Max_Price,Min_Price,Modal_Price,State,Variety\n');

  // Generate historical timeline: covering past 18 months through Oct 29, 2026
  // (about 540 days), sampled every 2-3 days per market
  const endDate = new Date(2026, 9, 29); // 29 Oct 2026
  const startDate = new Date(2025, 4, 1); // 1 May 2025 (approx 550 days)

  let rowCount = 0;
  const rng = createRng(42);

  COMMODITY_CONFIGS.forEach((config, cIdx) => {
    config.markets.forEach((market, mIdx) => {
      let currentPrice = config.basePrice + market.premium;
      let curr = new Date(startDate.getTime());

      while (curr <= endDate) {
        // Step forward 2 or 3 days
        const stepDays = Math.floor(rng() * 2) + 2;
        curr.setDate(curr.getDate() + stepDays);
        if (curr > endDate) break;

        // Skip Sunday mandis mostly
        if (curr.getDay() === 0 && rng() > 0.25) continue;

        // Seasonal wave + random drift
        const dayOfYear = Math.floor((curr - new Date(curr.getFullYear(), 0, 0)) / (1000 * 60 * 60 * 24));
        const seasonal = Math.sin((dayOfYear / 365) * 2 * Math.PI) * (config.basePrice * config.volatility * 0.5);
        const noise = (rng() - 0.49) * (config.basePrice * config.volatility * 0.35);

        // Mean-reversion
        const target = config.basePrice + market.premium + seasonal;
        currentPrice += (target - currentPrice) * 0.12 + noise;
        if (currentPrice < config.basePrice * 0.4) currentPrice = config.basePrice * 0.4;

        const modal = Math.round(currentPrice);
        const spread = Math.round(modal * (0.05 + rng() * 0.08));
        const min = Math.max(100, modal - spread);
        const max = modal + spread;

        const dateStr = formatDateDMY(curr);
        const line = `${dateStr},${config.name},${config.code},${market.district},FAQ,${market.name},${max},${min},${modal},Maharashtra,${config.variety}\n`;
        stream.write(line);
        rowCount++;
      }
    });
  });

  stream.end(() => {
    console.log(`[seedMandiData] Generated ${rowCount} records at ${csvPath}`);
  });
}

generateDataset();
