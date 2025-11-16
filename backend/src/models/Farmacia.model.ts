import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../config/database';

export class Farmacia extends Model {
  declare id_farmacia: number;
  declare id_usuario: number;
  declare razon_social: string;
  declare rfc: string;
  declare num_licencia_sanitaria: string;
  declare nombre_responsable_sanitario: string;
  declare telefono: string;
}

Farmacia.init(
  {
    id_farmacia: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    id_usuario: {
      type: DataTypes.INTEGER,
      unique: true,
      allowNull: false,
      references: {
        model: 'usuario',
        key: 'id_usuario',
      },
      onDelete: 'CASCADE',
    },
    razon_social: {
      type: DataTypes.STRING(200),
      allowNull: false,
    },
    rfc: {
      type: DataTypes.STRING(12),
      allowNull: false,
      unique: true,
    },
    num_licencia_sanitaria: {
      type: DataTypes.STRING(50),
      allowNull: false,
      unique: true,
    },
    nombre_responsable_sanitario: {
      type: DataTypes.STRING(150),
      allowNull: false,
    },
    telefono: {
      type: DataTypes.STRING(10),
      allowNull: false,
    },
  },
  {
    sequelize,
    modelName: 'Farmacia',
    tableName: 'farmacia',
    timestamps: false,
    freezeTableName: true,
  },
);
