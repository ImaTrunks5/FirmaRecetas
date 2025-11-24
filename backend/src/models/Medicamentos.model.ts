import { DataTypes, Model} from 'sequelize';
import { sequelize } from '../config/database'; 

enum ENUM_MEDICAMENTOS{
  Surtido = 'S',
  No_Surtido = 'NS',
  Surtido_Parcial = 'SP',
}

export class Medicamentos extends Model{
  declare id_medicamento: number;
  declare id_receta: number;
  declare id_producto: number;
  declare cantidad: number;
  declare especificaciones: string;
  declare estatus: ENUM_MEDICAMENTOS;
}

Medicamentos.init(
  {
    id_medicamento: {
        type: DataTypes.INTEGER.UNSIGNED,
        autoIncrement: true,
        primaryKey: true,
    },
    id_receta: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: false,
        references: {
            model: 'recetas',
            key: 'id_receta',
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
    cantidad: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: false,
    },
    especificaciones: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    estatus: {
        type: DataTypes.ENUM('S', 'SP', 'NS'),
        allowNull: false,
    },
    
  },
  {
    sequelize,
    modelName: 'Medicamentos',
    tableName: 'medicamentos',
    timestamps: false,
    freezeTableName: true,
  },
);