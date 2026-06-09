// pages/index/index.js
const app = getApp();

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
    
    // swiper配置
    swiperCurrent: 0
  },

  onLoad: function () {
    // 初始化城市列表
    const cityList = app.globalData.cityList;
    const currentCity = app.globalData.currentCity;
    const cityIndex = cityList.indexOf(currentCity);
    
    this.setData({
      cityList: cityList,
      currentCity: currentCity,
      cityIndex: cityIndex >= 0 ? cityIndex : 0
    });
    
    // 检查是否有缓存数据
    if (app.globalData.weatherData && app.globalData.isFromCache) {
      this.setData({
        currentWeather: app.globalData.weatherData.current,
        forecastList: app.globalData.weatherData.forecast,
        isLoading: false,
        isFromCache: true,
        lastUpdateTime: this.formatTime(new Date(wx.getStorageSync('weatherCacheTime')))
      });
    } else {
      // 获取天气数据
      this.fetchWeatherData();
    }
  },

  onShow: function () {
    // 检查城市是否变更
    if (this.data.currentCity !== app.globalData.currentCity) {
      this.setData({
        currentCity: app.globalData.currentCity,
        cityIndex: app.globalData.cityList.indexOf(app.globalData.currentCity)
      });
      this.fetchWeatherData();
    }
  },

  // 下拉刷新
  onPullDownRefresh: function () {
    this.setData({ isRefreshing: true });
    this.fetchWeatherData().then(() => {
      wx.stopPullDownRefresh();
      this.setData({ isRefreshing: false });
    });
  },

  // 分享功能
  onShareAppMessage: function () {
    const { currentCity, currentWeather } = this.data;
    return {
      title: `${currentCity}天气：${currentWeather ? currentWeather.temp + '℃ ' + currentWeather.weather : '查看天气'}`,
      path: '/pages/index/index',
      imageUrl: '/images/share-cover.jpg' // 分享封面图片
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
    
    // 保存选中的城市
    app.saveSelectedCity(city);
    
    // 清除旧缓存并获取新数据
    app.clearCache();
    this.fetchWeatherData();
  },

  // 获取天气数据
  // API配置说明：
  // 1. 使用真实API：将 USE_REAL_API 设置为 true，并配置 API_KEY
  // 2. 使用模拟数据：将 USE_REAL_API 设置为 false（默认）
  // 推荐API：和风天气（https://dev.qweather.com/）注册获取免费Key
  fetchWeatherData: function () {
    const that = this;
    
    // ========== API配置 ==========
    const USE_REAL_API = false; // 设置为 true 启用真实API调用
    const API_KEY = 'YOUR_API_KEY_HERE'; // 替换为你的和风天气API Key
    // =============================
    
    this.setData({ isLoading: true });
    
    wx.showLoading({
      title: '加载中...',
      mask: true
    });

    if (USE_REAL_API && API_KEY !== 'YOUR_API_KEY_HERE') {
      // 真实API调用 - 使用和风天气API
      return this.fetchRealWeatherData(API_KEY);
    } else {
      // 使用模拟数据
      return this.fetchMockWeatherData();
    }
  },

  // 真实API调用 - 和风天气API
  fetchRealWeatherData: function (apiKey) {
    const that = this;
    const city = this.data.currentCity;
    
    // 城市名称到LocationID的映射（和风天气使用LocationID）
    const cityLocationMap = {
      '北京': '101010100', '上海': '101020100', '广州': '101280101',
      '深圳': '101280601', '杭州': '101210101', '成都': '101270101',
      '重庆': '101040100', '武汉': '101200101', '西安': '101110101',
      '南京': '101190101', '天津': '101030100', '苏州': '101190401',
      '郑州': '101180101', '长沙': '101250101', '青岛': '101120201'
    };
    
    const locationId = cityLocationMap[city] || '101010100';
    
    return new Promise((resolve, reject) => {
      // 并行请求当前天气和未来预报
      Promise.all([
        // 请求实时天气
        new Promise((res, rej) => {
          wx.request({
            url: `https://devapi.qweather.com/v7/weather/now?location=${locationId}&key=${apiKey}`,
            method: 'GET',
            success: (response) => res(response),
            fail: (err) => rej(err)
          });
        }),
        // 请求5天预报
        new Promise((res, rej) => {
          wx.request({
            url: `https://devapi.qweather.com/v7/weather/5d?location=${locationId}&key=${apiKey}`,
            method: 'GET',
            success: (response) => res(response),
            fail: (err) => rej(err)
          });
        })
      ]).then(([nowRes, forecastRes]) => {
        wx.hideLoading();
        
        if (nowRes.statusCode === 200 && nowRes.data.code === '200' &&
            forecastRes.statusCode === 200 && forecastRes.data.code === '200') {
          
          const weatherData = that.parseQWeatherData(nowRes.data.now, forecastRes.data.daily);
          app.saveWeatherToCache(weatherData);
          
          that.setData({
            currentWeather: weatherData.current,
            forecastList: weatherData.forecast,
            isLoading: false,
            isFromCache: false,
            lastUpdateTime: that.formatTime(new Date())
          });
          resolve();
        } else {
          console.error('API返回错误，使用模拟数据');
          that.fetchMockWeatherData().then(resolve).catch(reject);
        }
      }).catch((err) => {
        wx.hideLoading();
        console.error('API请求失败，使用模拟数据:', err);
        that.fetchMockWeatherData().then(resolve).catch(reject);
      });
    });
  },

  // 解析和风天气API数据
  parseQWeatherData: function (nowData, dailyData) {
    const weatherIconMap = {
      '100': 'sunny', '101': 'cloudy', '102': 'cloudy', '103': 'cloudy',
      '104': 'overcast', '300': 'light-rain', '301': 'light-rain',
      '302': 'thunderstorm', '303': 'thunderstorm', '304': 'thunderstorm',
      '305': 'light-rain', '306': 'moderate-rain', '307': 'heavy-rain',
      '308': 'heavy-rain', '309': 'light-rain', '310': 'heavy-rain',
      '311': 'heavy-rain', '312': 'heavy-rain', '313': 'heavy-rain',
      '314': 'light-rain', '315': 'moderate-rain', '316': 'heavy-rain',
      '317': 'heavy-rain', '318': 'heavy-rain', '399': 'light-rain',
      '400': 'light-snow', '401': 'moderate-snow', '402': 'moderate-snow',
      '403': 'moderate-snow', '404': 'light-snow', '405': 'light-snow',
      '406': 'light-snow', '407': 'light-snow', '408': 'light-snow',
      '409': 'moderate-snow', '410': 'moderate-snow', '499': 'light-snow',
      '500': 'fog', '501': 'fog', '502': 'fog', '503': 'fog', '504': 'fog',
      '507': 'fog', '508': 'fog', '509': 'fog', '510': 'fog',
      '511': 'fog', '512': 'fog', '513': 'fog', '514': 'fog', '515': 'fog'
    };

    // 解析当前天气
    const current = {
      temp: parseInt(nowData.temp),
      weather: nowData.text,
      weatherIcon: weatherIconMap[nowData.icon] || 'cloudy',
      humidity: parseInt(nowData.humidity),
      windDirection: nowData.windDir,
      windSpeed: parseInt(nowData.windSpeed),
      windLevel: parseInt(nowData.windScale),
      visibility: parseInt(nowData.vis),
      pressure: parseInt(nowData.pressure),
      feelsLike: parseInt(nowData.feelsLike),
      uvIndex: 5,
      aqi: 50,
      aqiLevel: '良',
      aqiClass: 'good'
    };

    // 解析5天预报
    const forecast = dailyData.slice(0, 5).map((day, index) => {
      const date = new Date(day.fxDate);
      return {
        date: this.formatDate(date),
        dayOfWeek: this.getDayOfWeek(date, index),
        weather: day.textDay,
        weatherIcon: weatherIconMap[day.iconDay] || 'cloudy',
        tempHigh: parseInt(day.tempMax),
        tempLow: parseInt(day.tempMin),
        humidity: parseInt(day.humidity),
        windDirection: day.windDirDay,
        windLevel: parseInt(day.windScaleDay),
        precipitation: parseInt(day.precip) || 0,
        uvIndex: parseInt(day.uvIndex)
      };
    });

    return { current, forecast };
  },

  // 使用模拟数据
  fetchMockWeatherData: function () {
    const that = this;
    
    return new Promise((resolve) => {
      setTimeout(() => {
        const weatherData = that.generateMockWeatherData(that.data.currentCity);
        app.saveWeatherToCache(weatherData);
        
        that.setData({
          currentWeather: weatherData.current,
          forecastList: weatherData.forecast,
          isLoading: false,
          isFromCache: false,
          lastUpdateTime: that.formatTime(new Date())
        });
        
        wx.hideLoading();
        resolve();
      }, 800);
    });
  },

  // 生成模拟天气数据
  generateMockWeatherData: function (city) {
    // 天气状况列表
    const weatherTypes = [
      { name: '晴', icon: 'sunny' },
      { name: '多云', icon: 'cloudy' },
      { name: '阴', icon: 'overcast' },
      { name: '小雨', icon: 'light-rain' },
      { name: '中雨', icon: 'moderate-rain' },
      { name: '大雨', icon: 'heavy-rain' },
      { name: '雷阵雨', icon: 'thunderstorm' },
      { name: '小雪', icon: 'light-snow' },
      { name: '中雪', icon: 'moderate-snow' },
      { name: '雾', icon: 'fog' }
    ];

    // 风向列表
    const windDirections = ['东风', '南风', '西风', '北风', '东南风', '西南风', '东北风', '西北风'];

    // 根据城市生成随机但一致的数据（使用城市名的字符码作为种子）
    const seed = city.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    const random = (min, max) => {
      const x = Math.sin(seed + min * max) * 10000;
      return Math.floor((x - Math.floor(x)) * (max - min + 1)) + min;
    };

    // 基础温度根据城市有所不同
    const cityTempBase = {
      '北京': 5, '上海': 12, '广州': 20, '深圳': 22, '杭州': 10,
      '成都': 12, '重庆': 14, '武汉': 8, '西安': 6, '南京': 9,
      '天津': 4, '苏州': 10, '郑州': 7, '长沙': 10, '青岛': 6
    };

    const baseTemp = cityTempBase[city] || 10;
    const currentWeatherType = weatherTypes[random(0, weatherTypes.length - 1)];
    
    // 当前天气
    const current = {
      temp: baseTemp + random(-3, 5),
      weather: currentWeatherType.name,
      weatherIcon: currentWeatherType.icon,
      humidity: random(40, 85),
      windDirection: windDirections[random(0, windDirections.length - 1)],
      windSpeed: random(1, 6),
      windLevel: random(1, 5),
      visibility: random(5, 30),
      pressure: random(1000, 1030),
      feelsLike: baseTemp + random(-5, 3),
      uvIndex: random(1, 11),
      aqi: random(20, 150),
      aqiLevel: ''
    };

    // AQI等级
    if (current.aqi <= 50) {
      current.aqiLevel = '优';
      current.aqiClass = 'excellent';
    } else if (current.aqi <= 100) {
      current.aqiLevel = '良';
      current.aqiClass = 'good';
    } else if (current.aqi <= 150) {
      current.aqiLevel = '轻度污染';
      current.aqiClass = 'light';
    } else {
      current.aqiLevel = '中度污染';
      current.aqiClass = 'moderate';
    }

    // 未来5天预报
    const forecast = [];
    const today = new Date();
    
    for (let i = 0; i < 5; i++) {
      const date = new Date(today);
      date.setDate(today.getDate() + i);
      
      const forecastWeather = weatherTypes[random(0, weatherTypes.length - 1)];
      const tempHigh = baseTemp + random(2, 8) - i;
      const tempLow = tempHigh - random(5, 12);
      
      forecast.push({
        date: this.formatDate(date),
        dayOfWeek: this.getDayOfWeek(date, i),
        weather: forecastWeather.name,
        weatherIcon: forecastWeather.icon,
        tempHigh: tempHigh,
        tempLow: tempLow,
        humidity: random(35, 90),
        windDirection: windDirections[random(0, windDirections.length - 1)],
        windLevel: random(1, 5),
        precipitation: random(0, 80),
        uvIndex: random(1, 11)
      });
    }

    return {
      current: current,
      forecast: forecast
    };
  },

  // swiper切换事件
  onSwiperChange: function (e) {
    this.setData({
      swiperCurrent: e.detail.current
    });
  },

  // 格式化日期
  formatDate: function (date) {
    const month = date.getMonth() + 1;
    const day = date.getDate();
    return `${month}月${day}日`;
  },

  // 获取星期几
  getDayOfWeek: function (date, index) {
    if (index === 0) return '今天';
    if (index === 1) return '明天';
    const days = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
    return days[date.getDay()];
  },

  // 格式化时间
  formatTime: function (date) {
    const hours = date.getHours().toString().padStart(2, '0');
    const minutes = date.getMinutes().toString().padStart(2, '0');
    return `${hours}:${minutes}`;
  },

  // 处理错误
  handleError: function (message) {
    wx.showToast({
      title: message,
      icon: 'none',
      duration: 2000
    });
    this.setData({ isLoading: false });
  },

  // 刷新数据
  onRefresh: function () {
    app.clearCache();
    this.fetchWeatherData();
  },

  // 跳转到关于页面
  goToAbout: function () {
    wx.navigateTo({
      url: '/pages/about/about'
    });
  }
});
