/**
 * 缓存服务
 * 集中管理缓存读写、过期校验、城市匹配等逻辑
 */

const config = require('../config/index');

function getWeatherCache() {
  const cachedWeather = wx.getStorageSync(config.CACHE_CONFIG.KEYS.WEATHER_DATA);
  const cachedTime = wx.getStorageSync(config.CACHE_CONFIG.KEYS.WEATHER_CACHE_TIME);

  if (!cachedWeather || !cachedTime) {
    return null;
  }

  if (isCacheExpired(cachedTime)) {
    clearWeatherCache();
    return null;
  }

  return {
    data: cachedWeather,
    cacheTime: cachedTime,
    isExpired: false
  };
}

function saveWeatherCache(data) {
  wx.setStorageSync(config.CACHE_CONFIG.KEYS.WEATHER_DATA, data);
  wx.setStorageSync(config.CACHE_CONFIG.KEYS.WEATHER_CACHE_TIME, Date.now());
}

function clearWeatherCache() {
  wx.removeStorageSync(config.CACHE_CONFIG.KEYS.WEATHER_DATA);
  wx.removeStorageSync(config.CACHE_CONFIG.KEYS.WEATHER_CACHE_TIME);
}

function isCacheExpired(cacheTime) {
  const now = Date.now();
  return now - cacheTime >= config.CACHE_CONFIG.WEATHER_EXPIRE_TIME;
}

function getSelectedCity() {
  const savedCity = wx.getStorageSync(config.CACHE_CONFIG.KEYS.SELECTED_CITY);
  if (savedCity && isValidCity(savedCity)) {
    return savedCity;
  }
  return config.DEFAULT_CITY;
}

function saveSelectedCity(city) {
  if (isValidCity(city)) {
    wx.setStorageSync(config.CACHE_CONFIG.KEYS.SELECTED_CITY, city);
    return true;
  }
  return false;
}

function clearSelectedCity() {
  wx.removeStorageSync(config.CACHE_CONFIG.KEYS.SELECTED_CITY);
}

function isValidCity(city) {
  return config.CITY_LIST.indexOf(city) !== -1;
}

function getCityIndex(city) {
  const index = config.CITY_LIST.indexOf(city);
  return index >= 0 ? index : 0;
}

function clearAllCache() {
  clearWeatherCache();
  clearSelectedCity();
}

module.exports = {
  getWeatherCache,
  saveWeatherCache,
  clearWeatherCache,
  isCacheExpired,
  getSelectedCity,
  saveSelectedCity,
  clearSelectedCity,
  isValidCity,
  getCityIndex,
  clearAllCache
};
