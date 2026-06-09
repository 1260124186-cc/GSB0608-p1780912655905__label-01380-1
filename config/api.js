/**
 * API 配置
 */

const API_CONFIG = {
  USE_REAL_API: false,
  API_KEY: 'YOUR_API_KEY_HERE',
  BASE_URL: 'https://devapi.qweather.com/v7',
  ENDPOINTS: {
    NOW: '/weather/now',
    FORECAST_5D: '/weather/5d'
  },
  REQUEST_TIMEOUT: 10000
};

module.exports = API_CONFIG;
