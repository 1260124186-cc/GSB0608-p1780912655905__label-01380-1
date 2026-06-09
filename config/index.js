/**
 * 配置入口
 */

const API_CONFIG = require('./api');
const CITY_CONFIG = require('./cities');

const CACHE_CONFIG = {
  WEATHER_EXPIRE_TIME: 30 * 60 * 1000,
  KEYS: {
    WEATHER_DATA: 'weatherData',
    WEATHER_CACHE_TIME: 'weatherCacheTime',
    SELECTED_CITY: 'selectedCity'
  }
};

const THEME_CONFIG = {
  themeColor: '#4A90D9'
};

module.exports = {
  ...API_CONFIG,
  ...CITY_CONFIG,
  CACHE_CONFIG,
  THEME_CONFIG
};
