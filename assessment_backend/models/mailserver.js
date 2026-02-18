'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class Mailserver extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here

    }
  }
  Mailserver.init({
    host: DataTypes.STRING(255),
    port: DataTypes.INTEGER,
    email: DataTypes.STRING(255),
    password: DataTypes.STRING(255),
    isSSLTLS: DataTypes.BOOLEAN,
    isActive: DataTypes.BOOLEAN,
    isDeleted: DataTypes.BOOLEAN,
}, {
    sequelize,
    modelName: 'Mailserver',
  });
  return Mailserver;
};