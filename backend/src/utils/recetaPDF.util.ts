// utils/recetaPDF.util.ts
import PDFDocument from 'pdfkit';
import path from 'path';

interface MedicamentoParaPDF {
  nombre_medicamento: string;
  especificaciones: string;
  cantidad: number;
}

interface DatosRecetaPDF {
  folio: string;
  fecha: string; // "2025-11-25" o formateado
  medico: {
    nombre: string;
    cedula: string;
    direccion?: string;
    correo?: string;
    telefono?: string;
  };
  paciente: {
    nombre: string;
    edad: string; // "53 años"
    peso: string; // "70 kg"
    estatura: string; // "170 cm"
    alergias: string;
  };
  padecimiento: string;
  medicamentos: MedicamentoParaPDF[];

  hash_firma?: string; // si ya lo agregaste
}

/**
 * qrBase64: cadena base64 SIN el prefijo data:image/png;base64,
 */
export async function generarPDFReceta(datos: DatosRecetaPDF, qrBase64?: string): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ margin: 50 });

    const chunks: Buffer[] = [];

    doc.on('data', (chunk: Buffer) => {
      chunks.push(chunk);
    });

    doc.on('end', () => {
      resolve(Buffer.concat(chunks));
    });

    doc.on('error', (err: Error) => {
      reject(err);
    });

    const primaryColor = '#6A89CC';
    const textColor = '#333333';
    const lineColor = '#CFE0E9';

    const pageWidth = doc.page.width;
    const marginLeft = doc.page.margins.left;
    const marginRight = doc.page.margins.right;
    const contentWidth = pageWidth - marginLeft - marginRight;

    // ===== LOGO + ENCABEZADO (MISMA ESTRUCTURA) =====

    const logoPath = path.join(
      __dirname,
      '..',
      '..',
      '..',
      'src',
      'assets',
      'images',
      'logoMedicina.png',
    );

    const topY = 50;
    const logoWidth = 60;

    try {
      // Logo en la esquina superior izquierda
      doc.image(logoPath, marginLeft, topY, { width: logoWidth });
    } catch (e) {
      console.error('Error al cargar el logo de medicina:', e);
    }

    // Área de texto a la derecha del logo
    const textoX = marginLeft + logoWidth - 60;
    const headerWidth = pageWidth - marginRight - textoX; // ancho disponible a la derecha

    // Título y datos del médico (centrados en esa franja)
    doc.fontSize(18).fillColor(primaryColor).text('Receta Médica', textoX, topY, {
      width: headerWidth,
      align: 'center',
    });

    doc.moveDown(0.2);

    doc.fontSize(12).fillColor(textColor).text(`Dr. ${datos.medico.nombre}`, textoX, undefined, {
      width: headerWidth,
      align: 'center',
    });

    doc.text(`Cédula Profesional: ${datos.medico.cedula}`, textoX, undefined, {
      width: headerWidth,
      align: 'center',
    });

    // ===== VERUM + CONTACTO DEL MÉDICO EN EL ENCABEZADO =====
    const correoMostrado = datos.medico.correo || 'N/D';
    const telefonoMostrado = datos.medico.telefono || 'N/D';

    // Correo y teléfono del médico
    doc.moveDown(0.1);
    doc
      .fontSize(9)
      .fillColor('#555555')
      .text(`Correo: ${correoMostrado}   |   Teléfono: ${telefonoMostrado}`, textoX, undefined, {
        width: headerWidth,
        align: 'center',
      });

    doc.moveDown(1);

    // ===== FOLIO Y FECHA (LIMPIO) =====
    doc.y = topY + 95; // un poco debajo del bloque de encabezado completo

    doc.fontSize(9).fillColor('#555555');
    doc.text(`Folio: ${datos.folio}`, marginLeft, doc.y, {
      width: contentWidth,
      align: 'left',
    });
    doc.text(`Fecha: ${datos.fecha}`, marginLeft, doc.y, {
      width: contentWidth,
      align: 'left',
    });

    doc.moveDown(1.2);

    // ===== UTILIDAD: TÍTULO DE SECCIÓN =====
    const drawSectionTitle = (titulo: string) => {
      doc
        .fontSize(12)
        .fillColor(primaryColor)
        .text(titulo, marginLeft, doc.y, { width: contentWidth });

      const lineY = doc.y + 3;
      doc
        .moveTo(marginLeft, lineY)
        .lineTo(pageWidth - marginRight, lineY)
        .lineWidth(0.6)
        .strokeColor(lineColor)
        .stroke();

      doc.moveDown(0.8);
      doc.fillColor(textColor);
    };

    // ===== PACIENTE =====
    drawSectionTitle('Paciente');

    doc.fontSize(10).fillColor(textColor);

    const halfWidth = contentWidth / 2;
    const yPacienteStart = doc.y;

    // Columna izquierda
    doc.text(`Nombre: ${datos.paciente.nombre}`, marginLeft, yPacienteStart, {
      width: halfWidth,
    });
    doc.text(`Edad: ${datos.paciente.edad}`, marginLeft, undefined, {
      width: halfWidth,
    });

    // Columna derecha
    const col2X = marginLeft + halfWidth;
    doc.text(`Peso: ${datos.paciente.peso}`, col2X, yPacienteStart, {
      width: halfWidth,
    });
    doc.text(`Estatura: ${datos.paciente.estatura}`, col2X, undefined, {
      width: halfWidth,
    });

    doc.moveDown(0.5);
    doc.text(`Alergias: ${datos.paciente.alergias || 'Ninguna registrada'}`, marginLeft, doc.y, {
      width: contentWidth,
    });

    doc.moveDown(1.2);

    // ===== PADECIMIENTO =====
    drawSectionTitle('Padecimiento');

    doc.fontSize(10).fillColor(textColor);
    doc.text(`${datos.padecimiento}`, marginLeft, doc.y, {
      width: contentWidth,
    });

    doc.moveDown(1.2);

    // ===== MEDICAMENTOS =====
    drawSectionTitle('Medicamentos');

    doc.fontSize(10).fillColor(textColor);

    if (datos.medicamentos.length === 0) {
      doc.text('Sin medicamentos registrados.', marginLeft, doc.y, {
        width: contentWidth,
      });
    } else {
      datos.medicamentos.forEach((m, idx) => {
        doc
          .fontSize(10)
          .fillColor(textColor)
          .text(
            `${idx + 1}. ${m.nombre_medicamento}  —  ${m.cantidad} unidad(es)`,
            marginLeft,
            doc.y,
            { width: contentWidth },
          );

        doc
          .fontSize(9)
          .fillColor('#555555')
          .text(`Indicaciones: ${m.especificaciones}`, marginLeft + 10, doc.y, {
            width: contentWidth - 10,
          });

        doc.moveDown(0.7);
      });
    }

    doc.moveDown(1.5);

    // ===== HUELLA DE FIRMA DIGITAL + QR (MISMA ESTRUCTURA) =====
    const xLeft = marginLeft;
    const qrSize = 80;
    const xRight = pageWidth - marginRight - qrSize;
    const ySection = doc.y;

    let qrBottom = ySection;

    // QR a la derecha
    if (qrBase64) {
      try {
        const qrBuffer = Buffer.from(qrBase64, 'base64');
        const qrRealSize = 100;

        doc.image(qrBuffer, xRight, ySection, {
          fit: [qrRealSize, qrRealSize],
        });

        qrBottom = ySection + qrRealSize;
      } catch (e) {
        console.error('Error al agregar el QR al PDF:', e);
      }
    }

    // Huella de firma digital a la izquierda
    if (datos.hash_firma) {
      doc.fontSize(9);

      const approxTextHeight = 21;
      const yHashStart = qrBottom - approxTextHeight;
      const leftWidth = xRight - xLeft - 20;

      doc.fillColor(primaryColor).text('Huella de firma digital:', xLeft, yHashStart, {
        width: leftWidth,
      });

      doc.fillColor(textColor).text(datos.hash_firma, xLeft, doc.y, {
        width: leftWidth,
      });
    }
    // Después del bloque de firma ya no agregamos más texto (solo quedará espacio en blanco).
    // Si quisieras una leyendita tipo "Receta generada con VERUM" abajo a la izquierda, se puede añadir aquí.

    doc.end();
  });
}
