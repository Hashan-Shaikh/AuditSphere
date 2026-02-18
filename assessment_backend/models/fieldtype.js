'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class Fieldtype extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method auto
     * 
     * matically.
     */
    static associate(models) {
      // define association here
      Fieldtype.belongsTo(models.Section, {as: 'fieldtypeAssessment', foreignKey: 'assessmentId'})
      Fieldtype.belongsTo(models.Checklist, {as: 'fieldtypeChecklist', foreignKey: 'checklistId'})
      Fieldtype.hasMany(models.Answer, {as: 'fieldtypeAnswer'})

    }
  }
  Fieldtype.init({
    assessmentId: DataTypes.INTEGER,
    checklistId: DataTypes.INTEGER,
    name: DataTypes.TEXT,
    type: DataTypes.TEXT,
    columnIdName: DataTypes.STRING,
    options: DataTypes.JSON,
    isDeleted: DataTypes.BOOLEAN,
}, {
    sequelize,
    modelName: 'Fieldtype',
  });
  return Fieldtype;
};