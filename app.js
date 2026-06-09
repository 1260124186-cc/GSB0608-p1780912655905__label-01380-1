var config = require('./config/index');
var cacheService = require('./services/cacheService');

App({
  onLaunch: function () {
    console.log('天气预报小程序启动');

    var savedCity = cacheService.getSelectedCity();
    if (savedCity) {
      this.globalData.currentCity = savedCity;
    }

    var cached = cacheService.getWeatherCache();
    if (cached) {
      this.globalData.weatherData = cached.data;
      this.globalData.isFromCache = true;
    }
  },

  globalData: {
    currentCity: '北京',
    weatherData: null,
    isFromCache: false,
    cityList: config.cityList,
    themeColor: config.themeColor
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
