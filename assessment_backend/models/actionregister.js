'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class Actionregister extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      Actionregister.belongsTo(models.Client, { as: 'actionRegisterClient', foreignKey: 'clientId' })
      Actionregister.belongsTo(models.Project, { as: 'actionRegisterProject', foreignKey: 'projectId' })
      Actionregister.belongsTo(models.Question, { as: 'actionRegisterQuestion', foreignKey: 'questionId' })
      Actionregister.belongsTo(models.Assessment, { as: 'actionRegisterAssessment', foreignKey: 'assessmentId' })
      Actionregister.hasMany(models.Actionstatuslog, { as: 'actionStatuslog', foreignKey: 'actionregisterId' })
      Actionregister.hasMany(models.Actionregisterevidence, { as: 'actionRegisterActionEvidence' })
    }
  }
  Actionregister.init({
    clientId: DataTypes.INTEGER,
    projectId: DataTypes.INTEGER,
    questionId: DataTypes.INTEGER,
    prevStatus: DataTypes.STRING,
    status: DataTypes.STRING,
    isAdminReview: DataTypes.BOOLEAN,
    assessmentId: DataTypes.INTEGER,
    checklistId: DataTypes.INTEGER,
    action: DataTypes.TEXT,
    location: DataTypes.STRING,
    source: DataTypes.STRING,
    priority: DataTypes.STRING,
    responsible: DataTypes.STRING,
    doDate: DataTypes.DATE,
    actDate: DataTypes.DATE,
    checkDate: DataTypes.DATE,
    planDate: DataTypes.DATE,
    comment: DataTypes.TEXT,
    isDeleted: DataTypes.BOOLEAN,
  }, {
    sequelize,
    modelName: 'Actionregister',
  });
  return Actionregister;
};