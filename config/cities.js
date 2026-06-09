/**
 * 城市配置
 */

const CITY_LIST = [
  '北京', '上海', '广州', '深圳', '杭州',
  '成都', '重庆', '武汉', '西安', '南京',
  '天津', '苏州', '郑州', '长沙', '青岛'
];

const CITY_LOCATION_MAP = {
  '北京': '101010100',
  '上海': '101020100',
  '广州': '101280101',
  '深圳': '101280601',
  '杭州': '101210101',
  '成都': '101270101',
  '重庆': '101040100',
  '武汉': '101200101',
  '西安': '101110101',
  '南京': '101190101',
  '天津': '101030100',
  '苏州': '101190401',
  '郑州': '101180101',
  '长沙': '101250101',
  '青岛': '101120201'
};

const CITY_TEMP_BASE = {
  '北京': 5,
  '上海': 12,
  '广州': 20,
  '深圳': 22,
  '杭州': 10,
  '成都': 12,
  '重庆': 14,
  '武汉': 8,
  '西安': 6,
  '南京': 9,
  '天津': 4,
  '苏州': 10,
  '郑州': 7,
  '长沙': 10,
  '青岛': 6
};

const DEFAULT_CITY = '北京';

function getLocationId(city) {
  return CITY_LOCATION_MAP[city] || CITY_LOCATION_MAP[DEFAULT_CITY];
}

function getCityTempBase(city) {
  return CITY_TEMP_BASE[city] || 10;
}

module.exports = {
  CITY_LIST,
  CITY_LOCATION_MAP,
  CITY_TEMP_BASE,
  DEFAULT_CITY,
  getLocationId,
  getCityTempBase
};
