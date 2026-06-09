const app = getApp();
const weatherService = require('../../services/weatherService');
const cacheService = require('../../services/cacheService');
const weatherUtil = require('../../utils/weather');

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
    const cityList = app.globalData.cityList;
    const currentCity = app.globalData.currentCity;
    const cityIndex = cacheService.getCityIndex(currentCity);

    this.setData({
      cityList: cityList,
      currentCity: currentCity,
      cityIndex: cityIndex
    });

    if (app.globalData.weatherData && app.globalData.isFromCache) {
      const cacheInfo = cacheService.getWeatherCache();
      this.setData({
        currentWeather: app.globalData.weatherData.current,
        forecastList: app.globalData.weatherData.forecast,
        isLoading: false,
        isFromCache: true,
        lastUpdateTime: cacheInfo ? weatherUtil.formatTime(new Date(cacheInfo.cacheTime)) : ''
      });
    } else {
      this.fetchWeatherData();
    }
  },

  onShow: function () {
    if (this.data.currentCity !== app.globalData.currentCity) {
      this.setData({
        currentCity: app.globalData.currentCity,
        cityIndex: cacheService.getCityIndex(app.globalData.currentCity)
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
    const that = this;

    this.setData({ isLoading: true });

    wx.showLoading({
      title: '加载中...',
      mask: true
    });

    return weatherService.getWeather(this.data.currentCity)
      .then((weatherData) => {
        wx.hideLoading();
        app.saveWeatherToCache(weatherData);

        that.setData({
          currentWeather: weatherData.current,
          forecastList: weatherData.forecast,
          isLoading: false,
          isFromCache: false,
          lastUpdateTime: weatherUtil.formatTime(new Date())
        });
      })
      .catch((err) => {
        wx.hideLoading();
        console.error('获取天气数据失败:', err);
        that.handleError('获取天气数据失败');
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
