import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../config/database';

export class Medico extends Model {
  declare id_medico: number;
  declare id_usuario: number;
  declare nombre_completo: string;
  declare cedula_profesional: string;
  declare rfc: string;
  declare telefono: string;
}

Medico.init(
  {
    id_medico: {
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
    nombre_completo: {
      type: DataTypes.STRING(150),
      allowNull: false,
    },
    cedula_profesional: {
      type: DataTypes.STRING(20),
      allowNull: false,
      unique: true,
    },
    rfc: {
      type: DataTypes.STRING(13),
      allowNull: false,
      unique: true,
    },
    telefono: {
      type: DataTypes.STRING(10),
      allowNull: false,
    },

  },
  {
    sequelize,
    modelName: 'Medico',
    tableName: 'medico',
    timestamps: false,
    freezeTableName: true,
  },
);
