'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class Checklistobservation extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      Checklistobservation.belongsTo(models.Checklist, {as: 'observationChecklist', foreignKey: 'checklistId'})
    }
  }
  Checklistobservation.init({
    observation: DataTypes.TEXT,
    fileName: DataTypes.TEXT,
    fileType: DataTypes.STRING,
    systemFileName: DataTypes.STRING,
    checklistId: DataTypes.INTEGER,
    isDeleted: DataTypes.BOOLEAN
  }, {
    sequelize,
    modelName: 'Checklistobservation',
  });
  return Checklistobservation;
};