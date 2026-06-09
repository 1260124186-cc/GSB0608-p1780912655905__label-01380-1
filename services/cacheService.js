const config = require('../config/index');

const STORAGE_KEYS = {
  WEATHER_DATA: 'weatherData',
  WEATHER_CACHE_TIME: 'weatherCacheTime',
  SELECTED_CITY: 'selectedCity'
};

function saveWeather(data) {
  wx.setStorageSync(STORAGE_KEYS.WEATHER_DATA, data);
  wx.setStorageSync(STORAGE_KEYS.WEATHER_CACHE_TIME, Date.now());
}

function getWeather() {
  const cachedWeather = wx.getStorageSync(STORAGE_KEYS.WEATHER_DATA);
  const cachedTime = wx.getStorageSync(STORAGE_KEYS.WEATHER_CACHE_TIME);

  if (!cachedWeather || !cachedTime) {
    return null;
  }

  if (Date.now() - cachedTime >= config.CACHE_TTL) {
    return null;
  }

  return {
    data: cachedWeather,
    cacheTime: cachedTime
  };
}

function getCacheTime() {
  return wx.getStorageSync(STORAGE_KEYS.WEATHER_CACHE_TIME) || null;
}

function hasCache() {
  const cachedWeather = wx.getStorageSync(STORAGE_KEYS.WEATHER_DATA);
  const cachedTime = wx.getStorageSync(STORAGE_KEYS.WEATHER_CACHE_TIME);
  return !!(cachedWeather && cachedTime);
}

function saveSelectedCity(city) {
  wx.setStorageSync(STORAGE_KEYS.SELECTED_CITY, city);
}

function getSelectedCity() {
  return wx.getStorageSync(STORAGE_KEYS.SELECTED_CITY) || config.DEFAULT_CITY;
}

function clearWeatherCache() {
  wx.removeStorageSync(STORAGE_KEYS.WEATHER_DATA);
  wx.removeStorageSync(STORAGE_KEYS.WEATHER_CACHE_TIME);
}

function clearAll() {
  clearWeatherCache();
  wx.removeStorageSync(STORAGE_KEYS.SELECTED_CITY);
}

function matchCity(city) {
  const index = config.CITY_LIST.indexOf(city);
  return index >= 0 ? index : 0;
}

module.exports = {
  STORAGE_KEYS,
  saveWeather,
  getWeather,
  getCacheTime,
  hasCache,
  saveSelectedCity,
  getSelectedCity,
  clearWeatherCache,
  clearAll,
  matchCity
};
