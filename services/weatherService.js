/**
 * 天气服务
 * 封装 API 调用、数据解析、Mock 生成等业务逻辑
 */

const config = require('../config/index');
const weatherUtil = require('../utils/weather');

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

const windDirections = ['东风', '南风', '西风', '北风', '东南风', '西南风', '东北风', '西北风'];

function getWeather(city) {
  if (config.USE_REAL_API && config.API_KEY !== 'YOUR_API_KEY_HERE') {
    return fetchRealWeatherData(city);
  } else {
    return fetchMockWeatherData(city);
  }
}

function fetchRealWeatherData(city) {
  const locationId = config.getLocationId(city);

  return new Promise((resolve, reject) => {
    Promise.all([
      requestWeather(config.ENDPOINTS.NOW, locationId),
      requestWeather(config.ENDPOINTS.FORECAST_5D, locationId)
    ]).then(([nowRes, forecastRes]) => {
      if (nowRes.statusCode === 200 && nowRes.data.code === '200' &&
          forecastRes.statusCode === 200 && forecastRes.data.code === '200') {
        const weatherData = parseQWeatherData(nowRes.data.now, forecastRes.data.daily);
        resolve(weatherData);
      } else {
        console.error('API返回错误，使用模拟数据');
        fetchMockWeatherData(city).then(resolve).catch(reject);
      }
    }).catch((err) => {
      console.error('API请求失败，使用模拟数据:', err);
      fetchMockWeatherData(city).then(resolve).catch(reject);
    });
  });
}

function requestWeather(endpoint, locationId) {
  return new Promise((resolve, reject) => {
    wx.request({
      url: `${config.BASE_URL}${endpoint}?location=${locationId}&key=${config.API_KEY}`,
      method: 'GET',
      timeout: config.REQUEST_TIMEOUT,
      success: (response) => resolve(response),
      fail: (err) => reject(err)
    });
  });
}

function parseQWeatherData(nowData, dailyData) {
  const aqiInfo = weatherUtil.getAqiInfo(50);

  const current = {
    temp: parseInt(nowData.temp),
    weather: nowData.text,
    weatherIcon: weatherUtil.getQWeatherIcon(nowData.icon),
    humidity: parseInt(nowData.humidity),
    windDirection: nowData.windDir,
    windSpeed: parseInt(nowData.windSpeed),
    windLevel: parseInt(nowData.windScale),
    visibility: parseInt(nowData.vis),
    pressure: parseInt(nowData.pressure),
    feelsLike: parseInt(nowData.feelsLike),
    uvIndex: 5,
    aqi: aqiInfo.aqi,
    aqiLevel: aqiInfo.level,
    aqiClass: aqiInfo.aqiClass
  };

  const forecast = dailyData.slice(0, 5).map((day, index) => {
    const date = new Date(day.fxDate);
    return {
      date: weatherUtil.formatDate(date),
      dayOfWeek: weatherUtil.getDayOfWeek(date, index),
      weather: day.textDay,
      weatherIcon: weatherUtil.getQWeatherIcon(day.iconDay),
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
}

function fetchMockWeatherData(city) {
  return new Promise((resolve) => {
    setTimeout(() => {
      const weatherData = generateMockWeatherData(city);
      resolve(weatherData);
    }, 800);
  });
}

function generateMockWeatherData(city) {
  const seed = city.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  const random = (min, max) => {
    const x = Math.sin(seed + min * max) * 10000;
    return Math.floor((x - Math.floor(x)) * (max - min + 1)) + min;
  };

  const baseTemp = config.getCityTempBase(city);
  const currentWeatherType = weatherTypes[random(0, weatherTypes.length - 1)];

  const aqiValue = random(20, 150);
  const aqiInfo = weatherUtil.getAqiInfo(aqiValue);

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
    aqi: aqiInfo.aqi,
    aqiLevel: aqiInfo.level,
    aqiClass: aqiInfo.aqiClass
  };

  const forecast = [];
  const today = new Date();

  for (let i = 0; i < 5; i++) {
    const date = new Date(today);
    date.setDate(today.getDate() + i);

    const forecastWeather = weatherTypes[random(0, weatherTypes.length - 1)];
    const tempHigh = baseTemp + random(2, 8) - i;
    const tempLow = tempHigh - random(5, 12);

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

  return { current, forecast };
}

module.exports = {
  getWeather,
  fetchRealWeatherData,
  fetchMockWeatherData,
  parseQWeatherData,
  generateMockWeatherData
};
