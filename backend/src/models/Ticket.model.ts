import { DataTypes, Model} from 'sequelize';
import { sequelize } from '../config/database'; 

export class Ticket extends Model{
  declare id_ticket: number;
  declare id_farmacia: number;
  declare folio: string;
  declare fecha: Date;
  declare firma_digital: string;
}

Ticket.init(
  {
    id_ticket: {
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
    folio: {
      type: DataTypes.STRING(36),
      allowNull: false,
      unique: true,
    },
    fecha: {
        type: DataTypes.DATE,
        allowNull: false,
    },
    firma_digital: {
        type: DataTypes.STRING(500),
        allowNull: false,
    },
  },
  {
    sequelize,
    modelName: 'Ticket',
    tableName: 'ticket',
    timestamps: false,
    freezeTableName: true,
  },
);