'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class Client extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      Client.hasMany(models.Project, { as: 'clientProject' })
      Client.hasMany(models.Actionregister, { as: 'clientActionRegister' })
      Client.hasMany(models.Report, { as: 'clientReport' })
      Client.hasMany(models.User, { as: 'clientUser' })
    }
  }
  Client.init({
    name: DataTypes.STRING,
    isActive: DataTypes.BOOLEAN,
    addressLine1: DataTypes.STRING,
    addressLine2: DataTypes.STRING,
    city: DataTypes.STRING,
    zip: DataTypes.STRING,
    country: DataTypes.STRING,
    phone: DataTypes.STRING,
    email: DataTypes.STRING,
    isDeleted: DataTypes.BOOLEAN,
  }, {
    sequelize,
    modelName: 'Client',
  });
  return Client;
};