/**
 * 天气工具函数
 */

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

const qWeatherIconMap = {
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

function getWeatherEmoji(iconName) {
  return weatherIconMap[iconName] || weatherIconMap['default'];
}

function getWeatherIconPath(iconName) {
  return `/images/weather/${iconName}.png`;
}

function getQWeatherIcon(iconCode) {
  return qWeatherIconMap[iconCode] || 'cloudy';
}

function getAqiLevel(aqi) {
  if (aqi <= 50) {
    return { level: '优', class: 'excellent', color: '#52c41a' };
  }
  if (aqi <= 100) {
    return { level: '良', class: 'good', color: '#1890ff' };
  }
  if (aqi <= 150) {
    return { level: '轻度污染', class: 'light', color: '#faad14' };
  }
  if (aqi <= 200) {
    return { level: '中度污染', class: 'moderate', color: '#ff4d4f' };
  }
  if (aqi <= 300) {
    return { level: '重度污染', class: 'heavy', color: '#722ed1' };
  }
  return { level: '严重污染', class: 'severe', color: '#8b0000' };
}

function getAqiInfo(aqi) {
  const info = getAqiLevel(aqi);
  return {
    aqi: aqi,
    level: info.level,
    aqiClass: info.class,
    color: info.color
  };
}

function getUvLevel(uvIndex) {
  if (uvIndex <= 2) return '弱';
  if (uvIndex <= 5) return '中等';
  if (uvIndex <= 7) return '强';
  if (uvIndex <= 10) return '很强';
  return '极强';
}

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

function getDayOfWeek(date, offset = 0) {
  const days = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
  if (offset === 0) return '今天';
  if (offset === 1) return '明天';
  return days[new Date(date).getDay()];
}

function formatTime(date) {
  const d = new Date(date);
  const hours = d.getHours().toString().padStart(2, '0');
  const minutes = d.getMinutes().toString().padStart(2, '0');
  return `${hours}:${minutes}`;
}

module.exports = {
  weatherIconMap,
  qWeatherIconMap,
  getWeatherEmoji,
  getWeatherIconPath,
  getQWeatherIcon,
  getAqiLevel,
  getAqiInfo,
  getUvLevel,
  formatDate,
  getDayOfWeek,
  formatTime
};
