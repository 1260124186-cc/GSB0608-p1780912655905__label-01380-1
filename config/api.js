const USE_REAL_API = false;

const API_KEY = 'YOUR_API_KEY_HERE';

const API_BASE_URL = 'https://devapi.qweather.com/v7';

const WEATHER_NOW_PATH = '/weather/now';
const WEATHER_5D_PATH = '/weather/5d';

const CACHE_TTL = 30 * 60 * 1000;

const MOCK_DELAY = 800;

module.exports = {
  USE_REAL_API,
  API_KEY,
  API_BASE_URL,
  WEATHER_NOW_PATH,
  WEATHER_5D_PATH,
  CACHE_TTL,
  MOCK_DELAY
};
