'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class Role extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      Role.hasMany(models.User, {as: 'usersByRole'})

    }
  }
  Role.init({
    title: DataTypes.STRING(255),
    isDeleted: DataTypes.BOOLEAN,
}, {
    sequelize,
    modelName: 'Role',
  });
  return Role;
};