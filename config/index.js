const cities = require('./cities');
const api = require('./api');

module.exports = {
  ...cities,
  ...api
};
