/**
 * 天气工具函数（通用）
 * 收敛日期/时间格式化、AQI 等级、紫外线等级、天气图标 emoji 等通用逻辑，
 * 供页面、服务层共享使用，消除与 WXML/WXS 的重复实现。
 */

// 天气图标映射（使用 emoji 作为备用）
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

// 风向列表
const WIND_DIRECTIONS = [
  '东风', '南风', '西风', '北风',
  '东南风', '西南风', '东北风', '西北风'
];

// 天气类型列表
const WEATHER_TYPES = [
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

// 获取天气对应的 emoji 图标
function getWeatherEmoji(iconName) {
  return weatherIconMap[iconName] || weatherIconMap['default'];
}

// 获取天气图标路径
function getWeatherIconPath(iconName) {
  return `/images/weather/${iconName}.png`;
}

// 获取 AQI 等级描述（含颜色）
function getAqiLevel(aqi) {
  if (aqi <= 50) return { level: '优', color: '#52c41a', class: 'excellent' };
  if (aqi <= 100) return { level: '良', color: '#1890ff', class: 'good' };
  if (aqi <= 150) return { level: '轻度污染', color: '#faad14', class: 'light' };
  if (aqi <= 200) return { level: '中度污染', color: '#ff4d4f', class: 'moderate' };
  if (aqi <= 300) return { level: '重度污染', color: '#722ed1', class: 'heavy' };
  return { level: '严重污染', color: '#8b0000', class: 'severe' };
}

// 获取紫外线等级描述
function getUvLevel(uvIndex) {
  if (uvIndex <= 2) return '弱';
  if (uvIndex <= 5) return '中等';
  if (uvIndex <= 7) return '强';
  if (uvIndex <= 10) return '很强';
  return '极强';
}

// 格式化日期：默认 "M月D日"
function formatDate(date, format = 'M月D日') {
  const d = new Date(date);
  const year = d.getFullYear();
  const month = d.getMonth() + 1;
  const day = d.getDate();

  return format
    .replace('YYYY', year)
    .replace('MM', String(month).padStart(2, '0'))
    .replace('DD', String(day).padStart(2, '0'))
    .replace('M', month)
    .replace('D', day);
}

// 格式化时间：HH:mm
function formatTime(date) {
  const d = new Date(date);
  const hours = String(d.getHours()).padStart(2, '0');
  const minutes = String(d.getMinutes()).padStart(2, '0');
  return `${hours}:${minutes}`;
}

// 格式化日期时间：YYYY-MM-DD HH:mm
function formatDateTime(date) {
  const d = new Date(date);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  const hours = String(d.getHours()).padStart(2, '0');
  const minutes = String(d.getMinutes()).padStart(2, '0');
  return `${year}-${month}-${day} ${hours}:${minutes}`;
}

// 获取星期几：第 0 天显示"今天"，第 1 天显示"明天"
function getDayOfWeek(date, offset = 0) {
  const days = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
  if (offset === 0) return '今天';
  if (offset === 1) return '明天';
  return days[new Date(date).getDay()];
}

module.exports = {
  weatherIconMap,
  WIND_DIRECTIONS,
  WEATHER_TYPES,
  getWeatherEmoji,
  getWeatherIconPath,
  getAqiLevel,
  getUvLevel,
  formatDate,
  formatTime,
  formatDateTime,
  getDayOfWeek
};
