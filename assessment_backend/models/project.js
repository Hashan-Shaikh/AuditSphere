'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class Project extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      Project.hasMany(models.Assessment, {as: 'projectAssessment'})
      Project.hasMany(models.Report, {as: 'projectReport'})
      Project.hasMany(models.Actionregister, {as: 'projectActionRegister'})
      Project.hasMany(models.Checklist, {as: 'projectChecklists'})
      Project.belongsTo(models.Client, {as: 'projectClient', foreignKey: 'clientId'})

    }
  }
  Project.init({
    name: DataTypes.STRING,
    description: DataTypes.TEXT,
    clientId: DataTypes.INTEGER,
    isDeleted: DataTypes.BOOLEAN,
}, {
    sequelize,
    modelName: 'Project',
  });
  return Project;
};