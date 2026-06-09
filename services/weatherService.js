var config = require('../config/index');
var weatherUtil = require('../utils/weather');
var cacheService = require('./cacheService');

var weatherTypes = [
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

var windDirections = ['东风', '南风', '西风', '北风', '东南风', '西南风', '东北风', '西北风'];

function getWeather(city) {
  if (config.USE_REAL_API && config.API_KEY !== 'YOUR_API_KEY_HERE') {
    return fetchRealWeather(city);
  }
  return fetchMockWeather(city);
}

function fetchRealWeather(city) {
  var locationId = config.cityLocationMap[city] || '101010100';
  var apiKey = config.API_KEY;

  return new Promise(function (resolve, reject) {
    Promise.all([
      requestWeather('https://devapi.qweather.com/v7/weather/now?location=' + locationId + '&key=' + apiKey),
      requestWeather('https://devapi.qweather.com/v7/weather/5d?location=' + locationId + '&key=' + apiKey)
    ]).then(function (results) {
      var nowRes = results[0];
      var forecastRes = results[1];

      if (nowRes.statusCode === 200 && nowRes.data.code === '200' &&
          forecastRes.statusCode === 200 && forecastRes.data.code === '200') {
        var weatherData = parseQWeatherData(nowRes.data.now, forecastRes.data.daily);
        cacheService.saveWeatherCache(weatherData);
        resolve(weatherData);
      } else {
        console.error('API返回错误，使用模拟数据');
        fetchMockWeather(city).then(resolve).catch(reject);
      }
    }).catch(function (err) {
      console.error('API请求失败，使用模拟数据:', err);
      fetchMockWeather(city).then(resolve).catch(reject);
    });
  });
}

function requestWeather(url) {
  return new Promise(function (resolve, reject) {
    wx.request({
      url: url,
      method: 'GET',
      success: function (response) { resolve(response); },
      fail: function (err) { reject(err); }
    });
  });
}

function parseQWeatherData(nowData, dailyData) {
  var iconMap = weatherUtil.qweatherIconMap;

  var aqiInfo = weatherUtil.getAqiInfo(parseInt(nowData.aqi || 50));

  var current = {
    temp: parseInt(nowData.temp),
    weather: nowData.text,
    weatherIcon: iconMap[nowData.icon] || 'cloudy',
    humidity: parseInt(nowData.humidity),
    windDirection: nowData.windDir,
    windSpeed: parseInt(nowData.windSpeed),
    windLevel: parseInt(nowData.windScale),
    visibility: parseInt(nowData.vis),
    pressure: parseInt(nowData.pressure),
    feelsLike: parseInt(nowData.feelsLike),
    uvIndex: 5,
    aqi: parseInt(nowData.aqi || 50),
    aqiLevel: aqiInfo.level,
    aqiClass: aqiInfo.cls
  };

  var forecast = dailyData.slice(0, 5).map(function (day, index) {
    var date = new Date(day.fxDate);
    return {
      date: weatherUtil.formatDate(date),
      dayOfWeek: weatherUtil.getDayOfWeek(date, index),
      weather: day.textDay,
      weatherIcon: iconMap[day.iconDay] || 'cloudy',
      tempHigh: parseInt(day.tempMax),
      tempLow: parseInt(day.tempMin),
      humidity: parseInt(day.humidity),
      windDirection: day.windDirDay,
      windLevel: parseInt(day.windScaleDay),
      precipitation: parseInt(day.precip) || 0,
      uvIndex: parseInt(day.uvIndex)
    };
  });

  return { current: current, forecast: forecast };
}

function fetchMockWeather(city) {
  return new Promise(function (resolve) {
    setTimeout(function () {
      var weatherData = generateMockWeatherData(city);
      cacheService.saveWeatherCache(weatherData);
      resolve(weatherData);
    }, 800);
  });
}

function generateMockWeatherData(city) {
  var seed = city.split('').reduce(function (acc, char) { return acc + char.charCodeAt(0); }, 0);
  var random = function (min, max) {
    var x = Math.sin(seed + min * max) * 10000;
    return Math.floor((x - Math.floor(x)) * (max - min + 1)) + min;
  };

  var baseTemp = config.cityTempBase[city] || 10;
  var currentWeatherType = weatherTypes[random(0, weatherTypes.length - 1)];
  var aqiValue = random(20, 150);
  var aqiInfo = weatherUtil.getAqiInfo(aqiValue);

  var current = {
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
    aqi: aqiValue,
    aqiLevel: aqiInfo.level,
    aqiClass: aqiInfo.cls
  };

  var forecast = [];
  var today = new Date();

  for (var i = 0; i < 5; i++) {
    var date = new Date(today);
    date.setDate(today.getDate() + i);
    var forecastWeather = weatherTypes[random(0, weatherTypes.length - 1)];
    var tempHigh = baseTemp + random(2, 8) - i;
    var tempLow = tempHigh - random(5, 12);

    forecast.push({
      date: weatherUtil.formatDate(date),
      dayOfWeek: weatherUtil.getDayOfWeek(date, i),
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

  return { current: current, forecast: forecast };
}

module.exports = {
  getWeather: getWeather
};
