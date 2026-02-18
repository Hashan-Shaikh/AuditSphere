'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class Checklist extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      Checklist.belongsTo(models.Project, { as: 'checklistProject', foreignKey: 'projectId' })
      Checklist.hasMany(models.Checklistquestion, { as: 'checklistQuestions' })
      Checklist.hasMany(models.Fieldtype, { as: 'checklistFieldtype' })
      Checklist.hasMany(models.Checklistrecommendation, { as: 'checklistRecommendations' })
      Checklist.hasMany(models.Checklistobservation, { as: 'checklistObservations' })
    }
  }
  Checklist.init({
    title: DataTypes.STRING,
    description: DataTypes.TEXT,
    projectId: DataTypes.INTEGER,
    isMasterTemplate: DataTypes.BOOLEAN,
    type: DataTypes.STRING,
    workOrderNo: DataTypes.STRING,
    equipmentModel: DataTypes.STRING,
    equipmentSerialNo: DataTypes.STRING,
    ptwNo: DataTypes.STRING,
    recordDate: DataTypes.DATE,
    unitTagNo: DataTypes.STRING,
    area: DataTypes.TEXT,
    pmFrequency: DataTypes.STRING,
    motorAmpsL1: DataTypes.STRING,
    motorAmpsL2: DataTypes.STRING,
    motorAmpsL3: DataTypes.STRING,
    voltsL1L2: DataTypes.STRING,
    voltsL1L3: DataTypes.STRING,
    voltsL2L3: DataTypes.BOOLEAN,
    meggerT1g: DataTypes.STRING,
    meggerT2g: DataTypes.STRING,
    meggerT3g: DataTypes.STRING,
    meggerT1T2: DataTypes.STRING,
    meggerT2T3: DataTypes.STRING,
    meggerT3T1: DataTypes.STRING,
  }, {
    sequelize,
    modelName: 'Checklist',
  });
  return Checklist;
};