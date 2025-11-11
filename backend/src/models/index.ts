import { Usuario } from './Usuario.model';
import { Medico } from './Medico.model';
import { Farmacia } from './Farmacia.model';

// Relaciones Usuario-Medico
Usuario.hasOne(Medico, {
  foreignKey: 'id_usuario',
  onDelete: 'CASCADE',
});

Medico.belongsTo(Usuario, {
  foreignKey: 'id_usuario',
});

// Relaciones Usuario-Farmacia
Usuario.hasOne(Farmacia, {
  foreignKey: 'id_usuario',
  onDelete: 'CASCADE',
});

Farmacia.belongsTo(Usuario, {
  foreignKey: 'id_usuario',
});

export { Usuario, Medico, Farmacia };
