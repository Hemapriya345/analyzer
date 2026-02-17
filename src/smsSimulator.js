// SMS Simulator for automatic expense detection
// Simulates parsing SMS-like messages and stores expenses in AsyncStorage

import AsyncStorage from '@react-native-async-storage/async-storage';
import { CATEGORY_BRANDS } from './categoryData';

const STORAGE_KEY = 'expo_expenses';

// Sample SMS templates with different categories
const SMS_TEMPLATES = [
  { brand: 'Zomato', category: 'food', template: 'Rs {amount} debited from a/c XXXXX8027on {date} by Zomato with XXXX8027(UPI Ref No {ref})' },
  { brand: 'Swiggy', category: 'food', template: 'Rs {amount} debited from a/c XXXXX8027on {date} by Swiggy with XXXX8027(UPI Ref No {ref})' },
  { brand: 'Dominos', category: 'food', template: 'Rs {amount} paid to Dominos on {date} via UPI Ref {ref}' },
  { brand: 'Uber', category: 'transport', template: 'Rs {amount} debited for Uber ride on {date} Ref {ref}' },
  { brand: 'Ola', category: 'transport', template: 'Rs {amount} paid to Ola on {date} Ref {ref}' },
  { brand: 'Amazon', category: 'shopping', template: 'Rs {amount} debited from a/c XXXXX8027on {date} by Amazon with XXXX8027(UPI Ref No {ref})' },
  { brand: 'Flipkart', category: 'shopping', template: 'Rs {amount} paid to Flipkart on {date} Ref {ref}' },
  { brand: 'Myntra', category: 'shopping', template: 'Rs {amount} debited for Myntra purchase on {date} Ref {ref}' },
  { brand: 'PharmEasy', category: 'medicine', template: 'Rs {amount} paid to PharmEasy on {date} Ref {ref}' },
  { brand: 'Tata 1mg', category: 'medicine', template: 'Rs {amount} debited for Tata 1mg on {date} Ref {ref}' },
  { brand: 'Netflix', category: 'entertainment', template: 'Rs {amount} paid to Netflix on {date} Ref {ref}' },
  { brand: 'Spotify', category: 'entertainment', template: 'Rs {amount} debited for Spotify on {date} Ref {ref}' },
  { brand: 'Coursera', category: 'academics', template: 'Rs {amount} paid to Coursera on {date} Ref {ref}' },
  { brand: 'Udemy', category: 'academics', template: 'Rs {amount} debited for Udemy on {date} Ref {ref}' },
  { brand: 'Ferns N Petals', category: 'gifts', template: 'Rs {amount} paid to Ferns N Petals on {date} Ref {ref}' },
  { brand: 'Archies', category: 'gifts', template: 'Rs {amount} debited for Archies on {date} Ref {ref}' },
  { brand: 'Rapido', category: 'transport', template: 'Rs {amount} paid to Rapido on {date} Ref {ref}' },
  { brand: 'KFC', category: 'food', template: 'Rs {amount} debited for KFC on {date} Ref {ref}' },
  { brand: 'Pizza Hut', category: 'food', template: 'Rs {amount} paid to Pizza Hut on {date} Ref {ref}' },
  { brand: 'Starbucks', category: 'food', template: 'Rs {amount} debited at Starbucks on {date} Ref {ref}' },
  { brand: 'IRCTC', category: 'transport', template: 'Rs {amount} paid to IRCTC on {date} Ref {ref}' },
  { brand: 'RedBus', category: 'transport', template: 'Rs {amount} debited for RedBus on {date} Ref {ref}' },
  { brand: 'Nykaa', category: 'shopping', template: 'Rs {amount} paid to Nykaa on {date} Ref {ref}' },
  { brand: 'FirstCry', category: 'shopping', template: 'Rs {amount} debited for FirstCry on {date} Ref {ref}' },
  { brand: 'Apollo Pharmacy', category: 'medicine', template: 'Rs {amount} paid to Apollo Pharmacy on {date} Ref {ref}' },
  { brand: 'Practo', category: 'medicine', template: 'Rs {amount} debited for Practo on {date} Ref {ref}' },
  { brand: 'Hotstar', category: 'entertainment', template: 'Rs {amount} paid to Hotstar on {date} Ref {ref}' },
  { brand: 'Amazon Prime', category: 'entertainment', template: 'Rs {amount} debited for Amazon Prime on {date} Ref {ref}' },
  { brand: 'Byju\'s', category: 'academics', template: 'Rs {amount} paid to Byju\'s on {date} Ref {ref}' },
  { brand: 'Vedantu', category: 'academics', template: 'Rs {amount} debited for Vedantu on {date} Ref {ref}' },
  { brand: 'IGP', category: 'gifts', template: 'Rs {amount} paid to IGP on {date} Ref {ref}' },
  { brand: 'FlowerAura', category: 'gifts', template: 'Rs {amount} debited for FlowerAura on {date} Ref {ref}' },
  { brand: 'McDonald\'s', category: 'food', template: 'Rs {amount} paid to McDonald\'s on {date} Ref {ref}' },
  { brand: 'Subway', category: 'food', template: 'Rs {amount} debited at Subway on {date} Ref {ref}' },
  { brand: 'Burger King', category: 'food', template: 'Rs {amount} paid to Burger King on {date} Ref {ref}' },
  { brand: 'Yulu Bikes', category: 'transport', template: 'Rs {amount} debited for Yulu on {date} Ref {ref}' },
  { brand: 'Zoomcar', category: 'transport', template: 'Rs {amount} paid to Zoomcar on {date} Ref {ref}' },
  { brand: 'Meesho', category: 'shopping', template: 'Rs {amount} debited for Meesho on {date} Ref {ref}' },
  { brand: 'Ajio', category: 'shopping', template: 'Rs {amount} paid to Ajio on {date} Ref {ref}' },
  { brand: 'NetMeds', category: 'medicine', template: 'Rs {amount} debited for NetMeds on {date} Ref {ref}' },
  { brand: 'MedPlus', category: 'medicine', template: 'Rs {amount} paid to MedPlus on {date} Ref {ref}' },
  { brand: 'BookMyShow', category: 'entertainment', template: 'Rs {amount} debited for BookMyShow on {date} Ref {ref}' },
  { brand: 'PVR Cinemas', category: 'entertainment', template: 'Rs {amount} paid to PVR Cinemas on {date} Ref {ref}' },
  { brand: 'Unacademy', category: 'academics', template: 'Rs {amount} debited for Unacademy on {date} Ref {ref}' },
  { brand: 'Skillshare', category: 'academics', template: 'Rs {amount} paid to Skillshare on {date} Ref {ref}' },
  { brand: 'Giva', category: 'gifts', template: 'Rs {amount} debited for Giva on {date} Ref {ref}' },
  { brand: 'CaratLane', category: 'gifts', template: 'Rs {amount} paid to CaratLane on {date} Ref {ref}' },
];

// Generate random amount between min and max
function randomAmount(min = 50, max = 5000) {
  return (Math.random() * (max - min) + min).toFixed(2);
}

// Generate random date within last 30 days
function randomDate() {
  const today = new Date();
  const daysAgo = Math.floor(Math.random() * 30);
  const date = new Date(today);
  date.setDate(date.getDate() - daysAgo);
  return date;
}

// Format date as DD-MM-YY
function formatDate(date) {
  const d = String(date.getDate()).padStart(2, '0');
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const y = String(date.getFullYear()).slice(-2);
  return `${d}-${m}-${y}`;
}

// Generate random reference number
function randomRef() {
  return Math.floor(Math.random() * 9000000000 + 1000000000).toString();
}

// Parse SMS to extract amount, date, and brand
export function parseSMS(smsText) {
  // Extract amount - looks for patterns like "Rs 10,000.00" or "Rs 1000"
  const amountMatch = smsText.match(/Rs\s*([\d,]+\.?\d*)/i);
  const amount = amountMatch ? parseFloat(amountMatch[1].replace(/,/g, '')) : 0;

  // Extract date - looks for patterns like "DD-MM-YY" or "DD/MM/YY"
  const dateMatch = smsText.match(/(\d{1,2})[-/](\d{1,2})[-/](\d{2,4})/);
  let date;
  if (dateMatch) {
    const day = parseInt(dateMatch[1]);
    const month = parseInt(dateMatch[2]) - 1;
    let year = parseInt(dateMatch[3]);
    if (year < 100) year += 2000;
    date = new Date(year, month, day);
  } else {
    date = new Date();
  }

  // Extract brand by checking against known brands
  let detectedBrand = null;
  let detectedCategory = 'other';

  // First check for exact brand matches in the SMS
  for (const [category, brands] of Object.entries(CATEGORY_BRANDS)) {
    for (const brand of brands) {
      if (smsText.toLowerCase().includes(brand.toLowerCase())) {
        detectedBrand = brand;
        detectedCategory = category;
        break;
      }
    }
    if (detectedBrand) break;
  }

  // If no brand found, try to detect from SMS_TEMPLATES
  if (!detectedBrand) {
    for (const template of SMS_TEMPLATES) {
      if (smsText.toLowerCase().includes(template.brand.toLowerCase())) {
        detectedBrand = template.brand;
        detectedCategory = template.category;
        break;
      }
    }
  }

  return {
    amount: -Math.abs(amount), // Negative for expenses
    date: date.toISOString(),
    brand: detectedBrand,
    category: detectedCategory,
    raw: smsText
  };
}

// Generate a random SMS
function generateRandomSMS() {
  const template = SMS_TEMPLATES[Math.floor(Math.random() * SMS_TEMPLATES.length)];
  const amount = randomAmount();
  const date = randomDate();
  const formattedDate = formatDate(date);
  const ref = randomRef();

  const smsText = template.template
    .replace('{amount}', amount)
    .replace('{date}', formattedDate)
    .replace('{ref}', ref);

  return smsText;
}

// Store expense in AsyncStorage
async function storeExpense(expense) {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    const arr = raw ? JSON.parse(raw) : [];
    
    const newExpense = {
      id: Date.now().toString(),
      amount: expense.amount,
      category: expense.category,
      date: expense.date,
      brand: expense.brand,
      source: 'sms'
    };
    
    const next = [newExpense, ...arr];
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    
    console.log('SMS Expense stored:', newExpense);
    return newExpense;
  } catch (e) {
    console.warn('Error storing SMS expense:', e);
    return null;
  }
}

// Main function to simulate SMS and store expense
export async function simulateSMS() {
  const smsText = generateRandomSMS();
  console.log('Generated SMS:', smsText);
  
  const parsed = parseSMS(smsText);
  console.log('Parsed SMS:', parsed);
  
  if (parsed.amount !== 0 && parsed.category !== 'other') {
    const stored = await storeExpense(parsed);
    return stored;
  }
  
  return null;
}

// Start automatic SMS simulation
let simulationInterval = null;

export function startSMSSimulation(callback, intervalMs = 120000) { // 2 minutes default
  if (simulationInterval) {
    clearInterval(simulationInterval);
  }
  
  // Run immediately once
  simulateSMS().then(expense => {
    if (expense && callback) {
      callback(expense);
    }
  });
  
  // Then run at intervals
  simulationInterval = setInterval(async () => {
    const expense = await simulateSMS();
    if (expense && callback) {
      callback(expense);
    }
  }, intervalMs);
  
  console.log('SMS Simulation started, running every', intervalMs / 1000, 'seconds');
  return simulationInterval;
}

export function stopSMSSimulation() {
  if (simulationInterval) {
    clearInterval(simulationInterval);
    simulationInterval = null;
    console.log('SMS Simulation stopped');
  }
}

export default {
  simulateSMS,
  parseSMS,
  startSMSSimulation,
  stopSMSSimulation
};
