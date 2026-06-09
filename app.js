const config = require('./config/index');
const cacheService = require('./services/cacheService');

App({
  onLaunch: function () {
    console.log('天气预报小程序启动');

    const savedCity = cacheService.getSelectedCity();
    this.globalData.currentCity = savedCity;

    const weatherCache = cacheService.getWeatherCache();
    if (weatherCache) {
      this.globalData.weatherData = weatherCache.data;
      this.globalData.isFromCache = true;
    }
  },

  globalData: {
    currentCity: config.DEFAULT_CITY,
    weatherData: null,
    isFromCache: false,
    cityList: config.CITY_LIST,
    themeColor: config.THEME_CONFIG.themeColor
  },

  saveWeatherToCache: function(data) {
    cacheService.saveWeatherCache(data);
    this.globalData.weatherData = data;
    this.globalData.isFromCache = false;
  },

  saveSelectedCity: function(city) {
    cacheService.saveSelectedCity(city);
    this.globalData.currentCity = city;
  },

  clearCache: function() {
    cacheService.clearWeatherCache();
    this.globalData.weatherData = null;
    this.globalData.isFromCache = false;
  }
});
