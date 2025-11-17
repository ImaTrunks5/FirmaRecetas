import { DataTypes, Model} from 'sequelize';
import { sequelize } from '../config/database'; 

export class Llaves extends Model{
  declare id_key: number;
  declare id_usuario: number;
  declare llave_publica: string;
  declare salt_kdf: Buffer;
  declare privKey_iv: Buffer;
  declare privKey_tag: Buffer;
  declare privKey_ciphertext: string;
  declare hash_clave_firma: string | null;
}

Llaves.init(
  {
    id_key: {
        type: DataTypes.INTEGER.UNSIGNED,
        autoIncrement: true,
        primaryKey: true,
    },
    id_usuario: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull:false,
        unique: true,
        references: {
            model: 'usuario',
            key: 'id_usuario',
        },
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
      allowNull: false
    },
    
  },
  {
    sequelize,
    modelName: 'Llaves',
    tableName: 'llaves',
    timestamps: false,
    freezeTableName: true,
  },
);