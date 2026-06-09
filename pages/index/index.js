var app = getApp();
var config = require('../../config/index');
var weatherService = require('../../services/weatherService');
var cacheService = require('../../services/cacheService');
var weatherUtil = require('../../utils/weather');

Page({
  data: {
    cityList: [],
    cityIndex: 0,
    currentCity: '北京',

    currentWeather: null,
    forecastList: [],

    isLoading: true,
    isRefreshing: false,
    isFromCache: false,
    lastUpdateTime: '',

    swiperCurrent: 0
  },

  onLoad: function () {
    var cityList = config.cityList;
    var currentCity = app.globalData.currentCity;
    var cityIndex = cacheService.findCityIndex(currentCity);

    this.setData({
      cityList: cityList,
      currentCity: currentCity,
      cityIndex: cityIndex >= 0 ? cityIndex : 0
    });

    if (app.globalData.weatherData && app.globalData.isFromCache) {
      var cached = cacheService.getWeatherCache();
      this.setData({
        currentWeather: app.globalData.weatherData.current,
        forecastList: app.globalData.weatherData.forecast,
        isLoading: false,
        isFromCache: true,
        lastUpdateTime: cached ? weatherUtil.formatTime(new Date(cached.time)) : ''
      });
    } else {
      this.fetchWeatherData();
    }
  },

  onShow: function () {
    if (this.data.currentCity !== app.globalData.currentCity) {
      this.setData({
        currentCity: app.globalData.currentCity,
        cityIndex: cacheService.findCityIndex(app.globalData.currentCity)
      });
      this.fetchWeatherData();
    }
  },

  onPullDownRefresh: function () {
    this.setData({ isRefreshing: true });
    this.fetchWeatherData().then(function () {
      wx.stopPullDownRefresh();
    });
  },

  onShareAppMessage: function () {
    var currentCity = this.data.currentCity;
    var currentWeather = this.data.currentWeather;
    return {
      title: currentCity + '天气：' + (currentWeather ? currentWeather.temp + '℃ ' + currentWeather.weather : '查看天气'),
      path: '/pages/index/index',
      imageUrl: '/images/share-cover.jpg'
    };
  },

  onCityChange: function (e) {
    var index = e.detail.value;
    var city = this.data.cityList[index];

    this.setData({
      cityIndex: index,
      currentCity: city,
      isLoading: true
    });

    app.saveSelectedCity(city);
    app.clearCache();
    this.fetchWeatherData();
  },

  fetchWeatherData: function () {
    var that = this;
    this.setData({ isLoading: true });

    wx.showLoading({ title: '加载中...', mask: true });

    return weatherService.getWeather(that.data.currentCity).then(function (weatherData) {
      wx.hideLoading();
      that.setData({
        currentWeather: weatherData.current,
        forecastList: weatherData.forecast,
        isLoading: false,
        isFromCache: false,
        isRefreshing: false,
        lastUpdateTime: weatherUtil.formatTime(new Date())
      });
    }).catch(function () {
      wx.hideLoading();
      that.setData({ isLoading: false, isRefreshing: false });
      that.handleError('获取天气数据失败');
    });
  },

  onSwiperChange: function (e) {
    this.setData({ swiperCurrent: e.detail.current });
  },

  handleError: function (message) {
    wx.showToast({ title: message, icon: 'none', duration: 2000 });
    this.setData({ isLoading: false });
  },

  onRefresh: function () {
    app.clearCache();
    this.fetchWeatherData();
  },

  goToAbout: function () {
    wx.navigateTo({ url: '/pages/about/about' });
  }
});
