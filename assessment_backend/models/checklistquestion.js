'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class Checklistquestion extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      Checklistquestion.belongsTo(models.Checklist, {as: 'questionChecklist', foreignKey: 'checklistId'})
    }
  }
  Checklistquestion.init({
    title: DataTypes.STRING,
    status: DataTypes.STRING,
    oneMonthPmFrequency: DataTypes.BOOLEAN,
    threeMonthPmFrequency: DataTypes.BOOLEAN,
    sixMonthPmFrequency: DataTypes.BOOLEAN,
    twelveMonthPmFrequency: DataTypes.BOOLEAN,
    checklistId: DataTypes.INTEGER,
    isDeleted: DataTypes.BOOLEAN
  }, {
    sequelize,
    modelName: 'Checklistquestion',
  });
  return Checklistquestion;
};