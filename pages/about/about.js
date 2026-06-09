// pages/about/about.js
const app = getApp();
const cacheService = require('../../services/cacheService.js');
const { formatDateTime } = require('../../utils/weather.js');

Page({
  data: {
    appInfo: {
      name: '天气预报',
      version: '1.0.0',
      description: '一款简洁美观的天气预报小程序，为您提供实时天气信息和未来5天天气预报。',
      features: [
        { icon: '🏙️', title: '多城市支持', desc: '支持全国15个主要城市天气查询' },
        { icon: '🌡️', title: '实时天气', desc: '提供温度、湿度、风速等详细信息' },
        { icon: '📅', title: '5天预报', desc: '未来5天天气趋势一目了然' },
        { icon: '💾', title: '智能缓存', desc: '离线也能查看最近天气数据' },
        { icon: '📤', title: '一键分享', desc: '分享天气信息给好友' }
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

  // 检查缓存状态（通过 cacheService 获取）
  checkCacheStatus: function () {
    const info = cacheService.getCacheInfo();
    if (!info.hasCache) {
      this.setData({
        cacheInfo: { hasCache: false, cacheTime: '', cacheCity: '' }
      });
      return;
    }
    this.setData({
      cacheInfo: {
        hasCache: true,
        cacheTime: formatDateTime(info.cacheTime),
        cacheCity: info.cacheCity
      }
    });
  },

  // 清除全部缓存（含选中城市）
  onClearCache: function () {
    wx.showModal({
      title: '确认清除',
      content: '确定要清除所有缓存数据吗？',
      confirmColor: '#4A90D9',
      success: (res) => {
        if (!res.confirm) return;

        cacheService.clearAll();
        // 同步重置全局选中城市
        app.saveSelectedCity(cacheService.getSelectedCity());

        this.setData({
          cacheInfo: { hasCache: false, cacheTime: '', cacheCity: '' }
        });

        wx.showToast({ title: '缓存已清除', icon: 'success' });
      }
    });
  },

  goBack: function () {
    wx.navigateBack();
  },

  onShareAppMessage: function () {
    return {
      title: '天气预报 - 简洁美观的天气查询小程序',
      path: '/pages/index/index'
    };
  }
});
