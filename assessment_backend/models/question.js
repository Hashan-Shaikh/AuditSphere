'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class Question extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      Question.hasMany(models.Assessmentquestion, {as: 'questionAssessmentQuestion'})
      Question.hasMany(models.Answer, {as: 'questionAnswer'})
      Question.belongsTo(models.Subsection, {as: 'questionSubsection', foreignKey: 'subsectionId'})
      Question.belongsTo(models.Section, {as: 'questionSection', foreignKey: 'sectionId'})
      Question.hasMany(models.Mediafile, { as: 'questionMediafile' })
      Question.hasMany(models.Actionregister, { as: 'questionAction' })
    }
  }
  Question.init({
    title: DataTypes.STRING,
    sectionId: DataTypes.INTEGER,
    subsectionId: DataTypes.INTEGER,
    isDeleted: DataTypes.BOOLEAN,
}, {
    sequelize,
    modelName: 'Question',
  });
  return Question;
};