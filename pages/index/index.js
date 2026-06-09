// pages/index/index.js
const app = getApp();
const weatherService = require('../../services/weatherService.js');
const { formatTime } = require('../../utils/weather.js');

Page({
  data: {
    // 城市相关
    cityList: [],
    cityIndex: 0,
    currentCity: '北京',

    // 天气数据
    currentWeather: null,
    forecastList: [],

    // 状态
    isLoading: true,
    isRefreshing: false,
    isFromCache: false,
    lastUpdateTime: '',

    // swiper 配置
    swiperCurrent: 0
  },

  onLoad: function () {
    const cityList = app.globalData.cityList;
    const currentCity = app.globalData.currentCity;
    const cityIndex = cityList.indexOf(currentCity);

    this.setData({
      cityList,
      currentCity,
      cityIndex: cityIndex >= 0 ? cityIndex : 0
    });

    this.loadWeather();
  },

  onShow: function () {
    if (this.data.currentCity !== app.globalData.currentCity) {
      this.setData({
        currentCity: app.globalData.currentCity,
        cityIndex: app.globalData.cityList.indexOf(app.globalData.currentCity)
      });
      this.loadWeather();
    }
  },

  onPullDownRefresh: function () {
    this.setData({ isRefreshing: true });
    this.loadWeather({ useCache: false }).then(() => {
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

  // 城市选择变更
  onCityChange: function (e) {
    const index = e.detail.value;
    const city = this.data.cityList[index];

    this.setData({
      cityIndex: index,
      currentCity: city,
      isLoading: true
    });

    app.saveSelectedCity(city);
    // 切城市强制走最新数据
    this.loadWeather({ useCache: false });
  },

  // swiper 切换事件
  onSwiperChange: function (e) {
    this.setData({ swiperCurrent: e.detail.current });
  },

  // 手动刷新
  onRefresh: function () {
    this.loadWeather({ useCache: false });
  },

  // 跳转关于页
  goToAbout: function () {
    wx.navigateTo({ url: '/pages/about/about' });
  },

  // 加载天气数据：所有数据来源、缓存、解析逻辑均交由 weatherService 处理
  loadWeather: function (options = {}) {
    this.setData({ isLoading: true });
    wx.showLoading({ title: '加载中...', mask: true });

    return weatherService
      .getWeather(this.data.currentCity, options)
      .then((result) => {
        this.setData({
          currentWeather: result.current,
          forecastList: result.forecast,
          isLoading: false,
          isFromCache: result.fromCache,
          lastUpdateTime: formatTime(result.updateTime)
        });
      })
      .catch((err) => {
        console.error('获取天气失败:', err);
        this.handleError('获取天气失败');
      })
      .then(() => {
        wx.hideLoading();
      });
  },

  // 处理错误
  handleError: function (message) {
    wx.showToast({ title: message, icon: 'none', duration: 2000 });
    this.setData({ isLoading: false });
  }
});
