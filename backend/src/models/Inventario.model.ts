import { DataTypes, Model} from 'sequelize';
import { sequelize } from '../config/database'; 

export class Inventario extends Model{
  declare id_inventario: number;
  declare id_farmacia: number;
  declare id_producto: number;
  declare stock: number;
}

Inventario.init(
  {
    id_inventario: {
        type: DataTypes.INTEGER.UNSIGNED,
        autoIncrement: true,
        primaryKey: true,
    },
    id_farmacia: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: false,
        references: {
            model: 'farmacia',
            key: 'id_farmacia',
        },
    },
    id_producto: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: false,
        references: {
            model: 'catalogo_medicamentos',
            key: 'id_producto',
        },
    },
    stock: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: false,
        defaultValue: 0
    },
  },
  {
    sequelize,
    modelName: 'Inventario',
    tableName: 'inventario_farmacia',
    timestamps: false,
    freezeTableName: true,
  },
);