var weatherIconMap = {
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

var qweatherIconMap = {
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
  return '/images/weather/' + iconName + '.png';
}

function getAqiInfo(aqi) {
  if (aqi <= 50) return { level: '优', cls: 'excellent', color: '#52c41a' };
  if (aqi <= 100) return { level: '良', cls: 'good', color: '#1890ff' };
  if (aqi <= 150) return { level: '轻度污染', cls: 'light', color: '#faad14' };
  if (aqi <= 200) return { level: '中度污染', cls: 'moderate', color: '#ff4d4f' };
  if (aqi <= 300) return { level: '重度污染', cls: 'heavy', color: '#722ed1' };
  return { level: '严重污染', cls: 'severe', color: '#8b0000' };
}

function getUvLevel(uvIndex) {
  if (uvIndex <= 2) return '弱';
  if (uvIndex <= 5) return '中等';
  if (uvIndex <= 7) return '强';
  if (uvIndex <= 10) return '很强';
  return '极强';
}

function formatDate(date) {
  var d = new Date(date);
  var month = d.getMonth() + 1;
  var day = d.getDate();
  return month + '月' + day + '日';
}

function getDayOfWeek(date, offset) {
  if (offset === 0) return '今天';
  if (offset === 1) return '明天';
  var days = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
  return days[new Date(date).getDay()];
}

function formatTime(date) {
  var d = new Date(date);
  var hours = d.getHours().toString();
  var minutes = d.getMinutes().toString();
  if (hours.length < 2) hours = '0' + hours;
  if (minutes.length < 2) minutes = '0' + minutes;
  return hours + ':' + minutes;
}

function formatDateTime(timestamp) {
  var d = new Date(timestamp);
  var year = d.getFullYear();
  var month = (d.getMonth() + 1).toString();
  var day = d.getDate().toString();
  var hours = d.getHours().toString();
  var minutes = d.getMinutes().toString();
  if (month.length < 2) month = '0' + month;
  if (day.length < 2) day = '0' + day;
  if (hours.length < 2) hours = '0' + hours;
  if (minutes.length < 2) minutes = '0' + minutes;
  return year + '-' + month + '-' + day + ' ' + hours + ':' + minutes;
}

module.exports = {
  weatherIconMap: weatherIconMap,
  qweatherIconMap: qweatherIconMap,
  getWeatherEmoji: getWeatherEmoji,
  getWeatherIconPath: getWeatherIconPath,
  getAqiInfo: getAqiInfo,
  getUvLevel: getUvLevel,
  formatDate: formatDate,
  getDayOfWeek: getDayOfWeek,
  formatTime: formatTime,
  formatDateTime: formatDateTime
};
