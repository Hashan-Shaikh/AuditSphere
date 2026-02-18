'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class Assessmentquestion extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      Assessmentquestion.belongsTo(models.Assessment, {as: 'assessmentQuestionAssessment', foreignKey: 'assessmentId'})
      Assessmentquestion.belongsTo(models.Question, {as: 'assessmentQuestionQuestion', foreignKey: 'questionId'})

    }
  }
  Assessmentquestion.init({
    assessmentId: DataTypes.INTEGER,
    questionId: DataTypes.INTEGER,
    isDeleted: DataTypes.BOOLEAN,
}, {
    sequelize,
    modelName: 'Assessmentquestion',
  });
  return Assessmentquestion;
};