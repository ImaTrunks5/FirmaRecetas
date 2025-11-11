import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../config/database';

export class Medico extends Model {
  declare id_medico: number;
  declare id_usuario: number;
  declare nombre_completo: string;
  declare cedula_profesional: string;
  declare rfc: string;
  declare telefono: string;
  declare llave_publica: string;
  declare salt_kdf: Buffer;
  declare privKey_iv: Buffer;
  declare privKey_tag: Buffer;
  declare privKey_ciphertext: Buffer;
  declare hash_clave_firma: string | null;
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
    llave_publica: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    salt_kdf: {
      type: DataTypes.BLOB('tiny'),
      allowNull: false,
    },
    privKey_iv: {
      type: DataTypes.BLOB('tiny'),
      allowNull: false,
    },
    privKey_tag: {
      type: DataTypes.BLOB('tiny'),
      allowNull: false,
    },
    privKey_ciphertext: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    hash_clave_firma: {
      type: DataTypes.STRING(512),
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
