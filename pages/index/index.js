const app = getApp();
const config = require('../../config/index');
const weatherService = require('../../services/weatherService');
const cacheService = require('../../services/cacheService');
const weatherUtil = require('../../utils/weather');

Page({
  data: {
    cityList: [],
    cityIndex: 0,
    currentCity: config.DEFAULT_CITY,

    currentWeather: null,
    forecastList: [],

    isLoading: true,
    isRefreshing: false,
    isFromCache: false,
    lastUpdateTime: '',

    swiperCurrent: 0
  },

  onLoad: function () {
    const cityList = config.CITY_LIST;
    const currentCity = app.globalData.currentCity || cacheService.getSelectedCity();
    const cityIndex = config.getCityIndex(currentCity);

    this.setData({
      cityList: cityList,
      currentCity: currentCity,
      cityIndex: cityIndex
    });

    if (app.globalData.weatherData && app.globalData.isFromCache) {
      const cacheTime = cacheService.getCacheTime();
      this.setData({
        currentWeather: app.globalData.weatherData.current,
        forecastList: app.globalData.weatherData.forecast,
        isLoading: false,
        isFromCache: true,
        lastUpdateTime: weatherUtil.formatTime(new Date(cacheTime))
      });
    } else {
      this.fetchWeatherData();
    }
  },

  onShow: function () {
    if (this.data.currentCity !== app.globalData.currentCity) {
      const newCity = app.globalData.currentCity;
      this.setData({
        currentCity: newCity,
        cityIndex: config.getCityIndex(newCity)
      });
      this.fetchWeatherData();
    }
  },

  onPullDownRefresh: function () {
    this.setData({ isRefreshing: true });
    this.fetchWeatherData().then(() => {
      wx.stopPullDownRefresh();
      this.setData({ isRefreshing: false });
    });
  },

  onShareAppMessage: function () {
    const { currentCity, currentWeather } = this.data;
    return {
      title: `${currentCity}天气：${currentWeather ? currentWeather.temp + '℃ ' + currentWeather.weather : '查看天气'}`,
      path: '/pages/index/index',
      imageUrl: '/images/share-cover.jpg'
    };
  },

  onCityChange: function (e) {
    const index = e.detail.value;
    const city = this.data.cityList[index];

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
    this.setData({ isLoading: true });

    wx.showLoading({
      title: '加载中...',
      mask: true
    });

    return weatherService.getWeather(this.data.currentCity).then((result) => {
      wx.hideLoading();

      const { data, isFromCache } = result;
      app.saveWeatherToCache(data);

      this.setData({
        currentWeather: data.current,
        forecastList: data.forecast,
        isLoading: false,
        isFromCache: isFromCache,
        lastUpdateTime: weatherUtil.formatTime(new Date())
      });
    }).catch((err) => {
      wx.hideLoading();
      console.error('获取天气数据失败:', err);
      this.handleError('获取天气数据失败');
    });
  },

  onSwiperChange: function (e) {
    this.setData({
      swiperCurrent: e.detail.current
    });
  },

  handleError: function (message) {
    wx.showToast({
      title: message,
      icon: 'none',
      duration: 2000
    });
    this.setData({ isLoading: false });
  },

  onRefresh: function () {
    app.clearCache();
    this.fetchWeatherData();
  },

  goToAbout: function () {
    wx.navigateTo({
      url: '/pages/about/about'
    });
  }
});
