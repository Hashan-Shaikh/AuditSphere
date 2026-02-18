'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class ReportNarrative extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      ReportNarrative.belongsTo(models.Assessment, { as: 'reportNarrativeAssessment', foreignKey: 'assessmentId' })
    }
  }
  ReportNarrative.init({
    columnIdName: DataTypes.TEXT,
    name: DataTypes.TEXT,
    assessmentId: DataTypes.INTEGER,
    type: DataTypes.TEXT,
    text: DataTypes.TEXT,
    isDeleted: DataTypes.BOOLEAN
  }, {
    sequelize,
    modelName: 'ReportNarrative',
  });
  return ReportNarrative;
};