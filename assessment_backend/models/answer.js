'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class Answer extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      Answer.belongsTo(models.Question, {as: 'answerQuestion', foreignKey: 'questionId'})
      Answer.belongsTo(models.Fieldtype, {as: 'answerFieldtype', foreignKey: 'fieldtypeId'})

    }
  }
  Answer.init({
    data: DataTypes.STRING,
    questionId: DataTypes.INTEGER,
    checked: DataTypes.BOOLEAN,
    fieldtypeId: DataTypes.INTEGER,
    isDeleted: DataTypes.BOOLEAN,
}, {
    sequelize,
    modelName: 'Answer',
  });
  return Answer;
};