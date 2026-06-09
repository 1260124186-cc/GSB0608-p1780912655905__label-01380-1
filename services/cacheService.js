/**
 * 缓存服务
 * 集中天气数据 / 选中城市的缓存读写、过期校验、城市匹配等逻辑，
 * 避免页面与 app.js 直接操作 wx.Storage。
 */

const { CACHE_TTL } = require('../config/apiConfig.js');
const { DEFAULT_CITY, hasCity } = require('../config/cityConfig.js');

// Storage Key 统一管理
const STORAGE_KEYS = {
  weatherData: 'weatherData',
  weatherCacheTime: 'weatherCacheTime',
  selectedCity: 'selectedCity',
  cachedCity: 'cachedCity'
};

// 安全读取 storage
function safeGet(key) {
  try {
    return wx.getStorageSync(key);
  } catch (e) {
    return '';
  }
}

// 安全写入 storage
function safeSet(key, value) {
  try {
    wx.setStorageSync(key, value);
  } catch (e) {
    // ignore
  }
}

// 安全移除 storage
function safeRemove(key) {
  try {
    wx.removeStorageSync(key);
  } catch (e) {
    // ignore
  }
}

// 判断缓存时间是否有效（未过期）
function isCacheValid(cacheTime) {
  if (!cacheTime) return false;
  return Date.now() - cacheTime < CACHE_TTL;
}

// 读取选中城市（带白名单校验，无效则返回默认城市）
function getSelectedCity() {
  const city = safeGet(STORAGE_KEYS.selectedCity);
  return city && hasCity(city) ? city : DEFAULT_CITY;
}

// 保存选中城市
function setSelectedCity(city) {
  if (!city) return;
  safeSet(STORAGE_KEYS.selectedCity, city);
}

// 保存天气数据缓存（同时记录缓存城市与缓存时间）
function setWeatherCache(city, weatherData) {
  safeSet(STORAGE_KEYS.weatherData, weatherData);
  safeSet(STORAGE_KEYS.weatherCacheTime, Date.now());
  safeSet(STORAGE_KEYS.cachedCity, city);
}

// 读取缓存的原始信息
function getRawCache() {
  return {
    data: safeGet(STORAGE_KEYS.weatherData),
    time: safeGet(STORAGE_KEYS.weatherCacheTime),
    city: safeGet(STORAGE_KEYS.cachedCity)
  };
}

// 读取与给定城市匹配且未过期的天气缓存；不匹配或过期返回 null
function getValidWeatherCache(city) {
  const { data, time, city: cachedCity } = getRawCache();
  if (!data || !time) return null;
  if (!isCacheValid(time)) return null;
  if (city && cachedCity && cachedCity !== city) return null;
  return {
    data,
    time,
    city: cachedCity || city
  };
}

// 是否存在天气缓存（不要求未过期，仅判断 about 页展示）
function hasWeatherCache() {
  const { data, time } = getRawCache();
  return !!(data && time);
}

// 读取缓存信息（用于 about 页面展示）
function getCacheInfo() {
  const { data, time, city } = getRawCache();
  if (!data || !time) {
    return { hasCache: false, cacheTime: 0, cacheCity: '' };
  }
  return {
    hasCache: true,
    cacheTime: time,
    cacheCity: city || getSelectedCity()
  };
}

// 清除天气缓存
function clearWeatherCache() {
  safeRemove(STORAGE_KEYS.weatherData);
  safeRemove(STORAGE_KEYS.weatherCacheTime);
  safeRemove(STORAGE_KEYS.cachedCity);
}

// 清除全部相关缓存（含选中城市）
function clearAll() {
  clearWeatherCache();
  safeRemove(STORAGE_KEYS.selectedCity);
}

module.exports = {
  STORAGE_KEYS,
  isCacheValid,
  getSelectedCity,
  setSelectedCity,
  setWeatherCache,
  getValidWeatherCache,
  hasWeatherCache,
  getCacheInfo,
  clearWeatherCache,
  clearAll
};
