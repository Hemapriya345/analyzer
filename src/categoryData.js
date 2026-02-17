// Background category brand datasets for expense tracking
// This data can be used for automatic expense categorization from SMS, analytics, AI mentor suggestions, etc.

export const CATEGORY_BRANDS = {
  food: [
    'Zomato',
    'Swiggy',
    'Dominos',
    'Pizza Hut',
    'KFC',
    "McDonald's",
    'Subway',
    'Burger King',
    'A2B',
    'Saravana Bhavan',
    'EatSure',
    'Faasos',
    'Behrouz Biryani',
    'Oven Story',
    'FreshMenu',
    'Dunzo Daily',
    'Zepto Cafe',
    'Starbucks',
    'Cafe Coffee Day',
    'Barbeque Nation'
  ],
  transport: [
    'Uber',
    'Ola',
    'Rapido',
    'RedBus',
    'AbhiBus',
    'IRCTC',
    'MakeMyTrip Cabs',
    'BlaBlaCar',
    'Metro Smart Card',
    'Yulu Bikes',
    'Bounce',
    'Vogo',
    'DriveU',
    'QuickRide',
    'Zoomcar',
    'Savaari',
    'Goibibo Cabs',
    'City Bus Pass',
    'Tummoc',
    'Namma Yatri'
  ],
  shopping: [
    'Amazon',
    'Flipkart',
    'Myntra',
    'Ajio',
    'Meesho',
    'Snapdeal',
    'Tata Cliq',
    'Reliance Digital',
    'Croma',
    'Nykaa',
    'FirstCry',
    'Pepperfry',
    'Urban Ladder',
    'Lenskart',
    'Decathlon',
    'JioMart',
    'BigBasket',
    'DMart Ready',
    'Shopsy',
    'ShopClues'
  ],
  medicine: [
    'PharmEasy',
    'Tata 1mg',
    'NetMeds',
    'Apollo Pharmacy',
    'Practo',
    'MedPlus',
    'Wellness Forever',
    'HealthKart',
    'DocsApp',
    'MFine',
    'CareOnGo',
    'Religare Health',
    'Max Pharmacy',
    'Fortis Pharmacy',
    'AyushCare',
    'Medlife',
    'Zeno Health',
    'Sastasundar',
    'Pharmacy2Home',
    'Myra Medicines'
  ],
  entertainment: [
    'Netflix',
    'Amazon Prime',
    'Hotstar',
    'Spotify',
    'YouTube Premium',
    'Gaana',
    'JioSaavn',
    'BookMyShow',
    'PVR Cinemas',
    'INOX',
    'SonyLIV',
    'ZEE5',
    'Hungama',
    'MX Player',
    'Pocket FM',
    'Audible',
    'PlayStation Store',
    'Steam',
    'Epic Games',
    'Google Play Movies'
  ],
  academics: [
    'Coursera',
    'Udemy',
    'Unacademy',
    "Byju's",
    'Vedantu',
    'PhysicsWallah',
    'Skillshare',
    'NPTEL',
    'Scaler',
    'GeeksforGeeks',
    'Simplilearn',
    'UpGrad',
    'Great Learning',
    'WhiteHat Jr',
    'Toppr',
    'Testbook',
    'Gradeup',
    'Khan Academy',
    'Brilliant',
    'Internshala Trainings'
  ],
  gifts: [
    'Archies',
    'Ferns N Petals',
    'IGP',
    'FlowerAura',
    'Winni',
    'Giftcart',
    'Amazon Gifts',
    'Flipkart Gifts',
    'Printo',
    'VistaPrint',
    'Canvera',
    'Zoomin',
    'Photojaanic',
    'OyeHappy',
    'Giva',
    'CaratLane',
    'Bluestone',
    'Titan Gifts',
    'Hamleys',
    'The Souled Store'
  ]
};

// Function to get brands for a category
export function getBrandsForCategory(categoryId) {
  return CATEGORY_BRANDS[categoryId] || [];
}

// Function to get all categories with brands
export function getAllCategoryBrands() {
  return CATEGORY_BRANDS;
}

// Function to find category by brand name
export function findCategoryByBrand(brandName) {
  const searchName = brandName.toLowerCase();
  for (const [categoryId, brands] of Object.entries(CATEGORY_BRANDS)) {
    if (brands.some(brand => brand.toLowerCase().includes(searchName))) {
      return categoryId;
    }
  }
  return null;
}

export default CATEGORY_BRANDS;
