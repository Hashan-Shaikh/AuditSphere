'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class Section extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      Section.hasMany(models.Subsection, {as: 'sectionSubsection'})
      Section.hasMany(models.Question, {as: 'sectionQuestion'})
      Section.belongsTo(models.Assessment, {as: 'sectionAssessment', foreignKey: 'assessmentId'})

    }
  }
  Section.init({
    name: DataTypes.STRING,
    assessmentId: DataTypes.INTEGER,
    isDeleted: DataTypes.BOOLEAN,
}, {
    sequelize,
    modelName: 'Section',
  });
  return Section;
};