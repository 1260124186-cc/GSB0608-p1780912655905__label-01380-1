/**
 * 天气服务
 * 统一对外提供 getWeather(city) 接口：
 *   - 根据 API 配置决定使用真实 API 或 Mock 数据
 *   - 负责和风天气数据解析与 Mock 数据生成
 *   - 自动写入缓存（由 cacheService 完成存储细节）
 *   - 真实 API 失败时自动降级为 Mock
 */

const apiConfig = require('../config/apiConfig.js');
const cityConfig = require('../config/cityConfig.js');
const { mapQWeatherIcon } = require('../config/weatherIconMap.js');
const cacheService = require('./cacheService.js');
const {
  WIND_DIRECTIONS,
  WEATHER_TYPES,
  getAqiLevel,
  formatDate,
  getDayOfWeek
} = require('../utils/weather.js');

// ---------- 真实 API ----------

// 发起 wx.request，返回 Promise
function request(url) {
  return new Promise((resolve, reject) => {
    wx.request({
      url,
      method: 'GET',
      success: resolve,
      fail: reject
    });
  });
}

// 校验和风天气响应是否成功
function isQWeatherOk(res) {
  return res && res.statusCode === 200 && res.data && res.data.code === '200';
}

// 解析和风天气当前天气
function parseQWeatherCurrent(now) {
  const aqiInfo = getAqiLevel(50);
  return {
    temp: parseInt(now.temp, 10),
    weather: now.text,
    weatherIcon: mapQWeatherIcon(now.icon),
    humidity: parseInt(now.humidity, 10),
    windDirection: now.windDir,
    windSpeed: parseInt(now.windSpeed, 10),
    windLevel: parseInt(now.windScale, 10),
    visibility: parseInt(now.vis, 10),
    pressure: parseInt(now.pressure, 10),
    feelsLike: parseInt(now.feelsLike, 10),
    uvIndex: 5,
    aqi: 50,
    aqiLevel: aqiInfo.level,
    aqiClass: aqiInfo.class
  };
}

// 解析和风天气未来 5 天预报
function parseQWeatherForecast(daily) {
  return daily.slice(0, 5).map((day, index) => {
    const date = new Date(day.fxDate);
    return {
      date: formatDate(date),
      dayOfWeek: getDayOfWeek(date, index),
      weather: day.textDay,
      weatherIcon: mapQWeatherIcon(day.iconDay),
      tempHigh: parseInt(day.tempMax, 10),
      tempLow: parseInt(day.tempMin, 10),
      humidity: parseInt(day.humidity, 10),
      windDirection: day.windDirDay,
      windLevel: parseInt(day.windScaleDay, 10),
      precipitation: parseInt(day.precip, 10) || 0,
      uvIndex: parseInt(day.uvIndex, 10)
    };
  });
}

// 调用和风天气 API 获取数据
function fetchFromQWeather(city) {
  const locationId = cityConfig.getLocationId(city);
  const { QWEATHER_HOST, QWEATHER_ENDPOINTS, API_KEY } = apiConfig;
  const nowUrl = `${QWEATHER_HOST}${QWEATHER_ENDPOINTS.now}?location=${locationId}&key=${API_KEY}`;
  const forecastUrl = `${QWEATHER_HOST}${QWEATHER_ENDPOINTS.forecast5d}?location=${locationId}&key=${API_KEY}`;

  return Promise.all([request(nowUrl), request(forecastUrl)]).then(([nowRes, forecastRes]) => {
    if (!isQWeatherOk(nowRes) || !isQWeatherOk(forecastRes)) {
      throw new Error('QWeather API returned error');
    }
    return {
      current: parseQWeatherCurrent(nowRes.data.now),
      forecast: parseQWeatherForecast(forecastRes.data.daily)
    };
  });
}

// ---------- Mock 数据 ----------

// 创建基于城市名的伪随机函数（保证同城市数据一致）
function createSeedRandom(city) {
  const seed = city.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  return function (min, max) {
    const x = Math.sin(seed + min * max) * 10000;
    return Math.floor((x - Math.floor(x)) * (max - min + 1)) + min;
  };
}

// 生成 mock 当前天气
function generateMockCurrent(city, random) {
  const baseTemp = cityConfig.getCityTempBase(city);
  const weatherType = WEATHER_TYPES[random(0, WEATHER_TYPES.length - 1)];
  const aqi = random(20, 150);
  const aqiInfo = getAqiLevel(aqi);

  return {
    temp: baseTemp + random(-3, 5),
    weather: weatherType.name,
    weatherIcon: weatherType.icon,
    humidity: random(40, 85),
    windDirection: WIND_DIRECTIONS[random(0, WIND_DIRECTIONS.length - 1)],
    windSpeed: random(1, 6),
    windLevel: random(1, 5),
    visibility: random(5, 30),
    pressure: random(1000, 1030),
    feelsLike: baseTemp + random(-5, 3),
    uvIndex: random(1, 11),
    aqi,
    aqiLevel: aqiInfo.level,
    aqiClass: aqiInfo.class
  };
}

// 生成 mock 未来 5 天预报
function generateMockForecast(city, random) {
  const baseTemp = cityConfig.getCityTempBase(city);
  const today = new Date();
  const forecast = [];

  for (let i = 0; i < 5; i++) {
    const date = new Date(today);
    date.setDate(today.getDate() + i);

    const weatherType = WEATHER_TYPES[random(0, WEATHER_TYPES.length - 1)];
    const tempHigh = baseTemp + random(2, 8) - i;
    const tempLow = tempHigh - random(5, 12);

    forecast.push({
      date: formatDate(date),
      dayOfWeek: getDayOfWeek(date, i),
      weather: weatherType.name,
      weatherIcon: weatherType.icon,
      tempHigh,
      tempLow,
      humidity: random(35, 90),
      windDirection: WIND_DIRECTIONS[random(0, WIND_DIRECTIONS.length - 1)],
      windLevel: random(1, 5),
      precipitation: random(0, 80),
      uvIndex: random(1, 11)
    });
  }

  return forecast;
}

// 生成完整 mock 天气数据（带模拟延迟）
function fetchFromMock(city) {
  return new Promise((resolve) => {
    setTimeout(() => {
      const random = createSeedRandom(city);
      resolve({
        current: generateMockCurrent(city, random),
        forecast: generateMockForecast(city, random)
      });
    }, apiConfig.MOCK_DELAY);
  });
}

// ---------- 对外接口 ----------

/**
 * 获取指定城市的天气数据
 * @param {string} city
 * @param {object} [options]
 * @param {boolean} [options.useCache=true] 是否优先使用未过期缓存
 * @returns {Promise<{current, forecast, fromCache: boolean, updateTime: number}>}
 */
function getWeather(city, options = {}) {
  const useCache = options.useCache !== false;

  // 优先读取有效缓存
  if (useCache) {
    const cached = cacheService.getValidWeatherCache(city);
    if (cached) {
      return Promise.resolve({
        current: cached.data.current,
        forecast: cached.data.forecast,
        fromCache: true,
        updateTime: cached.time
      });
    }
  }

  // 选择数据源（真实 API 优先，失败降级到 mock）
  const fetcher = apiConfig.shouldUseRealApi()
    ? fetchFromQWeather(city).catch((err) => {
        console.error('真实 API 请求失败，使用模拟数据:', err);
        return fetchFromMock(city);
      })
    : fetchFromMock(city);

  return Promise.resolve(fetcher).then((data) => {
    const updateTime = Date.now();
    cacheService.setWeatherCache(city, data);
    return {
      current: data.current,
      forecast: data.forecast,
      fromCache: false,
      updateTime
    };
  });
}

module.exports = {
  getWeather
};
