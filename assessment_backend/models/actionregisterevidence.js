'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class Actionregisterevidence extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      Actionregisterevidence.belongsTo(models.Actionregister, { as: 'actionEvidenceActionRegister', foreignKey: 'actionRegisterId' });
    }
  }
  Actionregisterevidence.init({
    actionRegisterId: DataTypes.INTEGER,
    systemFileName: DataTypes.TEXT,
    originalFileName: DataTypes.TEXT,
    isDeleted: DataTypes.BOOLEAN,
  }, {
    sequelize,
    modelName: 'Actionregisterevidence',
  });
  return Actionregisterevidence;
};