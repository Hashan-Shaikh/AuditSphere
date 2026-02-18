'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class Subsection extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      Subsection.belongsTo(models.Section, {as: 'subsectionSection', foreignKey: 'sectionId'})
      Subsection.hasMany(models.Question, {as: 'subsectionQuestion'})
      // define association here
    }
  }
  Subsection.init({
    title: DataTypes.TEXT,
    sectionId: DataTypes.INTEGER,
    data: DataTypes.TEXT
  }, {
    sequelize,
    modelName: 'Subsection',
  });
  return Subsection;
};