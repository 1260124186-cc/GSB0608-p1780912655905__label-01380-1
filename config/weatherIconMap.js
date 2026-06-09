/**
 * 和风天气图标 code → 内部 iconName 映射
 */

const QWEATHER_ICON_MAP = {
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

function mapQWeatherIcon(code) {
  return QWEATHER_ICON_MAP[code] || 'cloudy';
}

module.exports = {
  QWEATHER_ICON_MAP,
  mapQWeatherIcon
};
