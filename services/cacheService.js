var config = require('../config/index');

var KEYS = {
  WEATHER_DATA: 'weatherData',
  WEATHER_CACHE_TIME: 'weatherCacheTime',
  SELECTED_CITY: 'selectedCity'
};

function getWeatherCache() {
  var data = wx.getStorageSync(KEYS.WEATHER_DATA);
  var time = wx.getStorageSync(KEYS.WEATHER_CACHE_TIME);
  if (!data || !time) return null;
  if (Date.now() - time >= config.CACHE_DURATION) return null;
  return { data: data, time: time };
}

function saveWeatherCache(data) {
  wx.setStorageSync(KEYS.WEATHER_DATA, data);
  wx.setStorageSync(KEYS.WEATHER_CACHE_TIME, Date.now());
}

function clearWeatherCache() {
  wx.removeStorageSync(KEYS.WEATHER_DATA);
  wx.removeStorageSync(KEYS.WEATHER_CACHE_TIME);
}

function getSelectedCity() {
  return wx.getStorageSync(KEYS.SELECTED_CITY) || null;
}

function saveSelectedCity(city) {
  wx.setStorageSync(KEYS.SELECTED_CITY, city);
}

function clearSelectedCity() {
  wx.removeStorageSync(KEYS.SELECTED_CITY);
}

function clearAll() {
  clearWeatherCache();
  clearSelectedCity();
}

function findCityIndex(city) {
  return config.cityList.indexOf(city);
}

function isValidCity(city) {
  return config.cityList.indexOf(city) >= 0;
}

function getCacheStatus() {
  var data = wx.getStorageSync(KEYS.WEATHER_DATA);
  var time = wx.getStorageSync(KEYS.WEATHER_CACHE_TIME);
  var city = wx.getStorageSync(KEYS.SELECTED_CITY);
  return {
    hasCache: !!(data && time),
    cacheTime: time,
    cacheCity: city || '北京'
  };
}

module.exports = {
  getWeatherCache: getWeatherCache,
  saveWeatherCache: saveWeatherCache,
  clearWeatherCache: clearWeatherCache,
  getSelectedCity: getSelectedCity,
  saveSelectedCity: saveSelectedCity,
  clearSelectedCity: clearSelectedCity,
  clearAll: clearAll,
  findCityIndex: findCityIndex,
  isValidCity: isValidCity,
  getCacheStatus: getCacheStatus
};
