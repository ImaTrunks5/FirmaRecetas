export const generarFecha = (): string => {
  const fecha = new Date();
  const dia = String(fecha.getDate()).padStart(2, '0');
  const mes = String(fecha.getMonth() + 1).padStart(2, '0');
  const anio = fecha.getFullYear();
  return `${dia}/${mes}/${anio}`;
};

export const formatearFecha = (fechaISO: string) => {
  const fecha = new Date(fechaISO);

  const dias = fecha.getUTCDate();
  const meses = [
    'ene',
    'feb',
    'mar',
    'abr',
    'may',
    'jun',
    'jul',
    'ago',
    'sep',
    'oct',
    'nov',
    'dic',
  ];
  const mesAbrev = meses[fecha.getUTCMonth()];
  const anio = fecha.getUTCFullYear();

  return `${dias}/${mesAbrev}/${anio}`;
};
