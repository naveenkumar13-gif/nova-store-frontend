import axios from 'axios';

/**
 * Curated location dataset for India (all 28 States + 8 Union Territories with major cities)
 * and supported international countries, plus optional India Post PIN lookup.
 */
const INDIA_LOCATIONS = {
  'Andhra Pradesh': ['Visakhapatnam', 'Vijayawada', 'Guntur', 'Tirupati', 'Kakinada', 'Nellore', 'Rajahmundry'],
  'Arunachal Pradesh': ['Itanagar', 'Naharlagun', 'Pasighat', 'Tawang'],
  'Assam': ['Guwahati', 'Silchar', 'Dibrugarh', 'Jorhat', 'Tezpur', 'Nagaon'],
  'Bihar': ['Patna', 'Gaya', 'Bhagalpur', 'Muzaffarpur', 'Darbhanga', 'Purnia'],
  'Chhattisgarh': ['Raipur', 'Bhilai', 'Bilaspur', 'Korba', 'Durg'],
  'Goa': ['Panaji', 'Margao', 'Vasco da Gama', 'Mapusa', 'Ponda'],
  'Gujarat': ['Ahmedabad', 'Surat', 'Vadodara', 'Rajkot', 'Bhavnagar', 'Jamnagar', 'Gandhinagar'],
  'Haryana': ['Gurugram', 'Faridabad', 'Panipat', 'Ambala', 'Karnal', 'Hisar', 'Rohtak'],
  'Himachal Pradesh': ['Shimla', 'Dharamshala', 'Mandi', 'Solan', 'Kullu', 'Manali'],
  'Jharkhand': ['Ranchi', 'Jamshedpur', 'Dhanbad', 'Bokaro', 'Hazaribagh'],
  'Karnataka': ['Bengaluru', 'Mysuru', 'Mangaluru', 'Hubballi', 'Belagavi', 'Kalaburagi', 'Udupi', 'Shivamogga'],
  'Kerala': ['Kochi', 'Thiruvananthapuram', 'Kozhikode', 'Thrissur', 'Kollam', 'Kannur', 'Alappuzha'],
  'Madhya Pradesh': ['Indore', 'Bhopal', 'Jabalpur', 'Gwalior', 'Ujjain', 'Sagar'],
  'Maharashtra': ['Mumbai', 'Pune', 'Nagpur', 'Nashik', 'Thane', 'Aurangabad', 'Solapur', 'Kolhapur'],
  'Manipur': ['Imphal', 'Thoubal', 'Bishnupur'],
  'Meghalaya': ['Shillong', 'Tura', 'Jowai'],
  'Mizoram': ['Aizawl', 'Lunglei', 'Champhai'],
  'Nagaland': ['Kohima', 'Dimapur', 'Mokokchung'],
  'Odisha': ['Bhubaneswar', 'Cuttack', 'Rourkela', 'Puri', 'Sambalpur', 'Berhampur'],
  'Punjab': ['Ludhiana', 'Amritsar', 'Jalandhar', 'Patiala', 'Bathinda', 'Mohali', 'Chandigarh'],
  'Rajasthan': ['Jaipur', 'Jodhpur', 'Udaipur', 'Kota', 'Ajmer', 'Bikaner', 'Alwar'],
  'Sikkim': ['Gangtok', 'Namchi', 'Gyalshing'],
  'Tamil Nadu': ['Chennai', 'Coimbatore', 'Madurai', 'Tiruchirappalli', 'Salem', 'Tirunelveli', 'Vellore', 'Erode'],
  'Telangana': ['Hyderabad', 'Warangal', 'Nizamabad', 'Karimnagar', 'Khammam'],
  'Tripura': ['Agartala', 'Udaipur', 'Dharmanagar'],
  'Uttar Pradesh': ['Lucknow', 'Noida', 'Ghaziabad', 'Kanpur', 'Varanasi', 'Agra', 'Prayagraj', 'Meerut'],
  'Uttarakhand': ['Dehradun', 'Haridwar', 'Roorkee', 'Haldwani', 'Nainital', 'Rishikesh'],
  'West Bengal': ['Kolkata', 'Howrah', 'Siliguri', 'Durgapur', 'Asansol', 'Darjeeling'],
  'Andaman and Nicobar Islands': ['Port Blair'],
  'Chandigarh': ['Chandigarh'],
  'Dadra and Nagar Haveli and Daman and Diu': ['Daman', 'Diu', 'Silvassa'],
  'Delhi': ['New Delhi', 'North Delhi', 'South Delhi', 'East Delhi', 'West Delhi', 'Dwarka'],
  'Jammu and Kashmir': ['Srinagar', 'Jammu', 'Anantnag', 'Baramulla'],
  'Ladakh': ['Leh', 'Kargil'],
  'Lakshadweep': ['Kavaratti'],
  'Puducherry': ['Puducherry', 'Karaikal', 'Mahe', 'Yanam'],
};

const INTERNATIONAL_LOCATIONS = {
  US: {
    California: ['San Francisco', 'Los Angeles', 'San Diego', 'San Jose'],
    'New York': ['New York City', 'Buffalo', 'Rochester', 'Albany'],
    Texas: ['Austin', 'Dallas', 'Houston', 'San Antonio'],
    Washington: ['Seattle', 'Bellevue', 'Tacoma', 'Spokane'],
    Florida: ['Miami', 'Orlando', 'Tampa', 'Jacksonville'],
  },
  GB: {
    England: ['London', 'Manchester', 'Birmingham', 'Bristol', 'Leeds'],
    Scotland: ['Edinburgh', 'Glasgow', 'Aberdeen'],
    Wales: ['Cardiff', 'Swansea', 'Newport'],
    'Northern Ireland': ['Belfast', 'Derry'],
  },
  CA: {
    Ontario: ['Toronto', 'Ottawa', 'Mississauga', 'Waterloo'],
    'British Columbia': ['Vancouver', 'Victoria', 'Burnaby'],
    Quebec: ['Montreal', 'Quebec City', 'Laval'],
    Alberta: ['Calgary', 'Edmonton'],
  },
  AU: {
    'New South Wales': ['Sydney', 'Newcastle', 'Wollongong'],
    Victoria: ['Melbourne', 'Geelong', 'Ballarat'],
    Queensland: ['Brisbane', 'Gold Coast', 'Sunshine Coast'],
    'Western Australia': ['Perth', 'Fremantle'],
  },
};

function getLocationMapForCountry(countryCode) {
  if (countryCode === 'IN') {
    return INDIA_LOCATIONS;
  }
  return INTERNATIONAL_LOCATIONS[countryCode] || {};
}

export function getStatesForCountry(countryCode) {
  const map = getLocationMapForCountry(countryCode);
  return Object.keys(map).sort((a, b) => a.localeCompare(b));
}

export function getCitiesForState(countryCode, stateName) {
  if (!stateName) return [];
  const map = getLocationMapForCountry(countryCode);
  const exact = map[stateName];
  if (Array.isArray(exact)) {
    return [...exact].sort((a, b) => a.localeCompare(b));
  }
  const matchedKey = Object.keys(map).find(
    (k) => k.toLowerCase() === stateName.trim().toLowerCase()
  );
  return matchedKey ? [...map[matchedKey]].sort((a, b) => a.localeCompare(b)) : [];
}

/**
 * Optional India Post PIN code lookup (returns { state, city } or null on unavailable/invalid).
 */
export async function lookupIndianPinCode(pinCode, { signal } = {}) {
  if (!/^\d{6}$/.test(pinCode)) {
    return null;
  }

  try {
    const response = await axios.get(`https://api.postalpincode.in/pincode/${pinCode}`, {
      timeout: 5000,
      signal,
    });
    const entry = Array.isArray(response.data) ? response.data[0] : null;
    const postOffice =
      entry?.Status === 'Success' && Array.isArray(entry.PostOffice) ? entry.PostOffice[0] : null;

    if (!postOffice) {
      return { found: false };
    }

    const rawState = postOffice.State?.trim() || '';
    const rawCity = postOffice.District?.trim() || postOffice.Block?.trim() || '';

    // Normalize state name to match INDIA_LOCATIONS key when possible
    const matchedState =
      Object.keys(INDIA_LOCATIONS).find(
        (s) => s.toLowerCase() === rawState.toLowerCase()
      ) || rawState;

    return {
      found: Boolean(matchedState || rawCity),
      state: matchedState,
      city: rawCity,
    };
  } catch (err) {
    if (axios.isCancel(err) || err?.name === 'CanceledError' || err?.code === 'ERR_CANCELED') {
      throw err;
    }
    return { found: false, error: 'PIN lookup unavailable' };
  }
}
