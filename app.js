// app.js
const { CITY_LIST, DEFAULT_CITY } = require('./config/cityConfig.js');
const cacheService = require('./services/cacheService.js');

App({
  onLaunch: function () {
    console.log('天气预报小程序启动');

    // 通过 cacheService 还原选中城市
    this.globalData.currentCity = cacheService.getSelectedCity();
  },

  // 全局数据
  globalData: {
    currentCity: DEFAULT_CITY,
    cityList: CITY_LIST,
    themeColor: '#4A90D9'
  },

  // 保存选中城市（持久化 + 同步全局态）
  saveSelectedCity: function (city) {
    cacheService.setSelectedCity(city);
    this.globalData.currentCity = city;
  },

  // 清除天气缓存（保留城市选择）
  clearCache: function () {
    cacheService.clearWeatherCache();
  }
});
