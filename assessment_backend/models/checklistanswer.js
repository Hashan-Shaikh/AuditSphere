'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class Checklistanswer extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
    }
  }
  Checklistanswer.init({
    data: DataTypes.STRING,
    checklistQuestionId: DataTypes.INTEGER,
    fieldTypeId: DataTypes.INTEGER,
    checked: DataTypes.BOOLEAN,
    isDeleted: DataTypes.BOOLEAN
  }, {
    sequelize,
    modelName: 'Checklistanswer',
  });
  return Checklistanswer;
};