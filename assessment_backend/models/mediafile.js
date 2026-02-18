'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class Mediafile extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      Mediafile.belongsTo(models.Fieldtype, {as: 'mediafileFieldtype', foreignKey: 'fieldtypeId'})
      Mediafile.belongsTo(models.Question, {as: 'mediafileQuestion', foreignKey: 'questionId'})
    }
  }
  Mediafile.init({
    title: DataTypes.TEXT,
    caption: DataTypes.TEXT,
    systemFileName: DataTypes.STRING,
    questionId: DataTypes.INTEGER,
    fieldtypeId: DataTypes.INTEGER,
    assessmentId: DataTypes.INTEGER,
    type: DataTypes.STRING,
    isDeleted: DataTypes.BOOLEAN
  }, {
    sequelize,
    modelName: 'Mediafile',
  });
  return Mediafile;
};