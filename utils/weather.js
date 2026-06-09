/**
 * 天气工具函数
 */

// 天气图标映射（使用emoji作为备用）
const weatherIconMap = {
  'sunny': '☀️',
  'cloudy': '⛅',
  'overcast': '☁️',
  'light-rain': '🌦️',
  'moderate-rain': '🌧️',
  'heavy-rain': '⛈️',
  'thunderstorm': '🌩️',
  'light-snow': '🌨️',
  'moderate-snow': '❄️',
  'fog': '🌫️',
  'default': '🌤️'
};

// 获取天气对应的emoji图标
function getWeatherEmoji(iconName) {
  return weatherIconMap[iconName] || weatherIconMap['default'];
}

// 获取天气图标路径（带备用方案）
function getWeatherIconPath(iconName) {
  return `/images/weather/${iconName}.png`;
}

// 获取AQI等级描述
function getAqiLevel(aqi) {
  if (aqi <= 50) return { level: '优', color: '#52c41a' };
  if (aqi <= 100) return { level: '良', color: '#1890ff' };
  if (aqi <= 150) return { level: '轻度污染', color: '#faad14' };
  if (aqi <= 200) return { level: '中度污染', color: '#ff4d4f' };
  if (aqi <= 300) return { level: '重度污染', color: '#722ed1' };
  return { level: '严重污染', color: '#8b0000' };
}

// 获取紫外线等级描述
function getUvLevel(uvIndex) {
  if (uvIndex <= 2) return '弱';
  if (uvIndex <= 5) return '中等';
  if (uvIndex <= 7) return '强';
  if (uvIndex <= 10) return '很强';
  return '极强';
}

// 格式化日期
function formatDate(date, format = 'MM月DD日') {
  const d = new Date(date);
  const month = d.getMonth() + 1;
  const day = d.getDate();
  const year = d.getFullYear();
  
  return format
    .replace('YYYY', year)
    .replace('MM', month)
    .replace('DD', day);
}

// 获取星期几
function getDayOfWeek(date, offset = 0) {
  const days = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
  if (offset === 0) return '今天';
  if (offset === 1) return '明天';
  return days[new Date(date).getDay()];
}

module.exports = {
  getWeatherEmoji,
  getWeatherIconPath,
  getAqiLevel,
  getUvLevel,
  formatDate,
  getDayOfWeek,
  weatherIconMap
};
