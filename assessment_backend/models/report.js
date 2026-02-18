'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class Report extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      Report.belongsTo(models.Client, { as: 'reportClient', foreignKey: 'clientId' })
      Report.belongsTo(models.Project, { as: 'reportProject', foreignKey: 'projectId' })

    }
  }
  Report.init({
    clientId: DataTypes.INTEGER,
    fileName: DataTypes.STRING,
    reportName: DataTypes.STRING,
    projectId: DataTypes.INTEGER,
    type: DataTypes.STRING,
    isDeleted: DataTypes.BOOLEAN,
  }, {
    sequelize,
    modelName: 'Report',
  });
  return Report;
};