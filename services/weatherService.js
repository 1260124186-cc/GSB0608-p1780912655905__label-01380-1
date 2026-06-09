const config = require('../config/index');
const cacheService = require('./cacheService');
const weatherUtil = require('../utils/weather');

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

const WIND_DIRECTIONS = ['东风', '南风', '西风', '北风', '东南风', '西南风', '东北风', '西北风'];

function seededRandom(seed) {
  return function (min, max) {
    const x = Math.sin(seed + min * max) * 10000;
    return Math.floor((x - Math.floor(x)) * (max - min + 1)) + min;
  };
}

function parseQWeatherData(nowData, dailyData) {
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
    aqi: 50,
    aqiLevel: '良',
    aqiClass: 'good'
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

function fetchRealWeather(city) {
  const locationId = config.getLocationId(city);

  return new Promise((resolve, reject) => {
    Promise.all([
      new Promise((res, rej) => {
        wx.request({
          url: `${config.API_BASE_URL}${config.WEATHER_NOW_PATH}?location=${locationId}&key=${config.API_KEY}`,
          method: 'GET',
          success: (response) => res(response),
          fail: (err) => rej(err)
        });
      }),
      new Promise((res, rej) => {
        wx.request({
          url: `${config.API_BASE_URL}${config.WEATHER_5D_PATH}?location=${locationId}&key=${config.API_KEY}`,
          method: 'GET',
          success: (response) => res(response),
          fail: (err) => rej(err)
        });
      })
    ]).then(([nowRes, forecastRes]) => {
      if (nowRes.statusCode === 200 && nowRes.data.code === '200' &&
          forecastRes.statusCode === 200 && forecastRes.data.code === '200') {
        const weatherData = parseQWeatherData(nowRes.data.now, forecastRes.data.daily);
        resolve(weatherData);
      } else {
        reject(new Error('API返回错误'));
      }
    }).catch(reject);
  });
}

function generateMockWeatherData(city) {
  const seed = city.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  const random = seededRandom(seed);

  const baseTemp = config.CITY_TEMP_BASE[city] || 10;
  const currentWeatherType = WEATHER_TYPES[random(0, WEATHER_TYPES.length - 1)];

  const aqi = random(20, 150);
  const aqiInfo = weatherUtil.getAqiInfo(aqi);

  const current = {
    temp: baseTemp + random(-3, 5),
    weather: currentWeatherType.name,
    weatherIcon: currentWeatherType.icon,
    humidity: random(40, 85),
    windDirection: WIND_DIRECTIONS[random(0, WIND_DIRECTIONS.length - 1)],
    windSpeed: random(1, 6),
    windLevel: random(1, 5),
    visibility: random(5, 30),
    pressure: random(1000, 1030),
    feelsLike: baseTemp + random(-5, 3),
    uvIndex: random(1, 11),
    aqi: aqi,
    aqiLevel: aqiInfo.level,
    aqiClass: aqiInfo.className
  };

  const forecast = [];
  const today = new Date();

  for (let i = 0; i < 5; i++) {
    const date = new Date(today);
    date.setDate(today.getDate() + i);

    const forecastWeather = WEATHER_TYPES[random(0, WEATHER_TYPES.length - 1)];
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
      windDirection: WIND_DIRECTIONS[random(0, WIND_DIRECTIONS.length - 1)],
      windLevel: random(1, 5),
      precipitation: random(0, 80),
      uvIndex: random(1, 11)
    });
  }

  return { current, forecast };
}

function fetchMockWeather(city) {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(generateMockWeatherData(city));
    }, config.MOCK_DELAY);
  });
}

function getWeather(city) {
  const useReal = config.USE_REAL_API && config.API_KEY !== 'YOUR_API_KEY_HERE';

  if (useReal) {
    return fetchRealWeather(city)
      .then((data) => {
        cacheService.saveWeather(data);
        return { data, isFromCache: false };
      })
      .catch((err) => {
        console.error('API请求失败，使用模拟数据:', err);
        return fetchMockWeather(city).then((data) => {
          cacheService.saveWeather(data);
          return { data, isFromCache: false };
        });
      });
  } else {
    return fetchMockWeather(city).then((data) => {
      cacheService.saveWeather(data);
      return { data, isFromCache: false };
    });
  }
}

module.exports = {
  getWeather,
  parseQWeatherData,
  generateMockWeatherData
};
