'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class User extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      User.belongsTo(models.Role, { as: 'role', foreignKey: 'roleId' })
      User.belongsTo(models.Client, { as: 'userClient', foreignKey: 'clientId' })
    }
  }
  User.init({
    firstName: DataTypes.STRING,
    middleName: DataTypes.STRING,
    lastName: DataTypes.STRING,
    email: DataTypes.STRING(255),
    contact: DataTypes.STRING(255),
    roleId: DataTypes.INTEGER,
    isActive: DataTypes.BOOLEAN,
    isMicrosoftLinked: DataTypes.BOOLEAN,
    isGoogleLinked: DataTypes.BOOLEAN,
    password: DataTypes.STRING,
    clientId: DataTypes.INTEGER,
    token: DataTypes.STRING,
    lastLogin: DataTypes.DATE,
    isDeleted: DataTypes.BOOLEAN,
  }, {
    sequelize,
    modelName: 'User',
  });
  return User;
};