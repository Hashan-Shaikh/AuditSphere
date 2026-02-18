'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class Checklistrecommendation extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      Checklistrecommendation.belongsTo(models.Checklist, {as: 'recommendationChecklist', foreignKey: 'checklistId'})
    }
  }
  Checklistrecommendation.init({
    text: DataTypes.TEXT,
    checklistId: DataTypes.INTEGER,
    isDeleted: DataTypes.BOOLEAN
  }, {
    sequelize,
    modelName: 'Checklistrecommendation',
  });
  return Checklistrecommendation;
};