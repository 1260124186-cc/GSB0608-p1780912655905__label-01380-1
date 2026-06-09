// app.js
App({
  onLaunch: function () {
    // 小程序启动时执行
    console.log('天气预报小程序启动');
    
    // 检查本地缓存中是否有城市数据
    const savedCity = wx.getStorageSync('selectedCity');
    if (savedCity) {
      this.globalData.currentCity = savedCity;
    }
    
    // 检查缓存的天气数据
    const cachedWeather = wx.getStorageSync('weatherData');
    const cachedTime = wx.getStorageSync('weatherCacheTime');
    
    if (cachedWeather && cachedTime) {
      // 检查缓存是否过期（30分钟）
      const now = Date.now();
      if (now - cachedTime < 30 * 60 * 1000) {
        this.globalData.weatherData = cachedWeather;
        this.globalData.isFromCache = true;
      }
    }
  },

  // 全局数据
  globalData: {
    currentCity: '北京',
    weatherData: null,
    isFromCache: false,
    // 城市列表（至少10个主要城市）
    cityList: [
      '北京', '上海', '广州', '深圳', '杭州',
      '成都', '重庆', '武汉', '西安', '南京',
      '天津', '苏州', '郑州', '长沙', '青岛'
    ],
    // 主题色
    themeColor: '#4A90D9'
  },

  // 保存天气数据到缓存
  saveWeatherToCache: function(data) {
    wx.setStorageSync('weatherData', data);
    wx.setStorageSync('weatherCacheTime', Date.now());
    this.globalData.weatherData = data;
  },

  // 保存选中的城市
  saveSelectedCity: function(city) {
    wx.setStorageSync('selectedCity', city);
    this.globalData.currentCity = city;
  },

  // 清除缓存
  clearCache: function() {
    wx.removeStorageSync('weatherData');
    wx.removeStorageSync('weatherCacheTime');
    this.globalData.weatherData = null;
    this.globalData.isFromCache = false;
  }
});
