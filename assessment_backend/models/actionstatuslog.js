'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class Actionstatuslog extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      Actionstatuslog.belongsTo(models.Actionregister, {as: 'statuslogAction', foreignKey: 'actionregisterId'})
    }
  }
  Actionstatuslog.init({
    actionregisterId: DataTypes.INTEGER,
    status: DataTypes.STRING,
    comment: DataTypes.TEXT,
    isDeleted: DataTypes.BOOLEAN,
  }, {
    sequelize,
    modelName: 'Actionstatuslog',
  });
  return Actionstatuslog;
};