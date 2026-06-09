/**
 * API 配置
 * 和风天气 API Key、API 域名、是否启用真实 API、缓存时长等
 */

// 是否启用真实 API（false 时使用 mock 数据）
const USE_REAL_API = false;

// 和风天气 API Key（启用真实 API 时需配置）
const API_KEY = 'YOUR_API_KEY_HERE';

// 和风天气 API 域名
const QWEATHER_HOST = 'https://devapi.qweather.com';

// 接口路径
const QWEATHER_ENDPOINTS = {
  now: '/v7/weather/now',
  forecast5d: '/v7/weather/5d'
};

// 天气缓存有效期（毫秒）—— 30 分钟
const CACHE_TTL = 30 * 60 * 1000;

// Mock 数据请求模拟延迟（毫秒）
const MOCK_DELAY = 800;

// 判断 API Key 是否已正确配置
function isApiKeyConfigured() {
  return !!API_KEY && API_KEY !== 'YOUR_API_KEY_HERE';
}

// 是否启用真实 API（综合开关与 Key 配置）
function shouldUseRealApi() {
  return USE_REAL_API && isApiKeyConfigured();
}

module.exports = {
  USE_REAL_API,
  API_KEY,
  QWEATHER_HOST,
  QWEATHER_ENDPOINTS,
  CACHE_TTL,
  MOCK_DELAY,
  isApiKeyConfigured,
  shouldUseRealApi
};
