// pages/about/about.js
const app = getApp();

Page({
  data: {
    appInfo: {
      name: '天气预报',
      version: '1.0.0',
      description: '一款简洁美观的天气预报小程序，为您提供实时天气信息和未来5天天气预报。',
      features: [
        {
          icon: '🏙️',
          title: '多城市支持',
          desc: '支持全国15个主要城市天气查询'
        },
        {
          icon: '🌡️',
          title: '实时天气',
          desc: '提供温度、湿度、风速等详细信息'
        },
        {
          icon: '📅',
          title: '5天预报',
          desc: '未来5天天气趋势一目了然'
        },
        {
          icon: '💾',
          title: '智能缓存',
          desc: '离线也能查看最近天气数据'
        },
        {
          icon: '📤',
          title: '一键分享',
          desc: '分享天气信息给好友'
        }
      ],
      developer: '课程作业项目',
      updateDate: '2026年1月'
    },
    cacheInfo: {
      hasCache: false,
      cacheTime: '',
      cacheCity: ''
    }
  },

  onLoad: function () {
    this.checkCacheStatus();
  },

  onShow: function () {
    this.checkCacheStatus();
  },

  // 检查缓存状态
  checkCacheStatus: function () {
    const cachedWeather = wx.getStorageSync('weatherData');
    const cachedTime = wx.getStorageSync('weatherCacheTime');
    const cachedCity = wx.getStorageSync('selectedCity');

    if (cachedWeather && cachedTime) {
      const date = new Date(cachedTime);
      const timeStr = `${date.getFullYear()}-${(date.getMonth() + 1).toString().padStart(2, '0')}-${date.getDate().toString().padStart(2, '0')} ${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`;
      
      this.setData({
        cacheInfo: {
          hasCache: true,
          cacheTime: timeStr,
          cacheCity: cachedCity || '北京'
        }
      });
    } else {
      this.setData({
        'cacheInfo.hasCache': false
      });
    }
  },

  // 清除缓存
  onClearCache: function () {
    wx.showModal({
      title: '确认清除',
      content: '确定要清除所有缓存数据吗？',
      confirmColor: '#4A90D9',
      success: (res) => {
        if (res.confirm) {
          app.clearCache();
          wx.removeStorageSync('selectedCity');
          
          this.setData({
            'cacheInfo.hasCache': false,
            'cacheInfo.cacheTime': '',
            'cacheInfo.cacheCity': ''
          });

          wx.showToast({
            title: '缓存已清除',
            icon: 'success'
          });
        }
      }
    });
  },

  // 返回首页
  goBack: function () {
    wx.navigateBack();
  },

  // 分享
  onShareAppMessage: function () {
    return {
      title: '天气预报 - 简洁美观的天气查询小程序',
      path: '/pages/index/index'
    };
  }
});
