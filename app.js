const config = require('./config/index');
const cacheService = require('./services/cacheService');

App({
  onLaunch: function () {
    console.log('天气预报小程序启动');

    const savedCity = cacheService.getSelectedCity();
    this.globalData.currentCity = savedCity;

    const cached = cacheService.getWeather();
    if (cached) {
      this.globalData.weatherData = cached.data;
      this.globalData.isFromCache = true;
    }
  },

  globalData: {
    currentCity: config.DEFAULT_CITY,
    weatherData: null,
    isFromCache: false,
    themeColor: '#4A90D9'
  },

  saveWeatherToCache: function (data) {
    cacheService.saveWeather(data);
    this.globalData.weatherData = data;
  },

  saveSelectedCity: function (city) {
    cacheService.saveSelectedCity(city);
    this.globalData.currentCity = city;
  },

  clearCache: function () {
    cacheService.clearWeatherCache();
    this.globalData.weatherData = null;
    this.globalData.isFromCache = false;
  }
});
