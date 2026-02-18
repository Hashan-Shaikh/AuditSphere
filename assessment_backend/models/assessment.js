'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class Assessment extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      // Assessment.hasMany(models.Assessmentquestion, {as: 'assessmentAssessmentQuestion'})
      Assessment.hasMany(models.Section, { as: 'assessmentSection' })
      Assessment.hasMany(models.Actionregister, { as: 'AssessmentActionRegister' })
      Assessment.belongsTo(models.Project, { as: 'assessmentProject', foreignKey: 'projectId' })
      Assessment.hasMany(models.Fieldtype, { as: 'assessmentFieldtype' })
      Assessment.hasMany(models.ReportNarrative, { as: 'assessmentReportNarrative' })

    }
  }
  Assessment.init({
    name: DataTypes.STRING,
    type: DataTypes.STRING,
    description: DataTypes.TEXT,
    isMasterTemplate: DataTypes.BOOLEAN,
    maturityRiskRanking: DataTypes.INTEGER,
    projectId: DataTypes.INTEGER,
    overallTargets: DataTypes.TEXT,
    individualTargets: DataTypes.TEXT,
    isDeleted: DataTypes.BOOLEAN,
  }, {
    sequelize,
    modelName: 'Assessment',
  });
  return Assessment;
};