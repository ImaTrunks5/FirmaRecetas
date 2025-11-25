import { DataTypes, Model} from 'sequelize';
import { sequelize } from '../config/database'; 

export class Despacho extends Model{
  declare id_despacho: number;
  declare id_ticket: number;
  declare id_medicamento: number;
  declare cantidad: number;
}

Despacho.init(
  {
    id_despacho: {
        type: DataTypes.INTEGER.UNSIGNED,
        autoIncrement: true,
        primaryKey: true,
    },
    id_medicamento: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull:false,
        references: {
            model: 'medicamentos',
            key: 'id_medicamento',
        },
    },
    id_ticket: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: false,
        references: {
            model: 'ticket',
            key: 'id_ticket',
        },
    },
    cantidad: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: false,
    },
  },
  {
    sequelize,
    modelName: 'Despachos',
    tableName: 'despacho',
    timestamps: false,
    freezeTableName: true,
  },
);