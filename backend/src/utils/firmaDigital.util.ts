import { Recetas } from "../models";
import crypto from 'crypto';
import QRCode from 'qrcode';

export function generarJSON(datosReceta: any): string {
    const clavesOrdenadas = Object.keys(datosReceta).sort();
    const datosOrdenados: any = {};
    for (const clave of clavesOrdenadas) {
        datosOrdenados[clave] = datosReceta[clave];
    }

    return JSON.stringify(datosOrdenados);
}

export function Firmar(llavePrivadaPEM: string, datos: string): string {
    const digest = crypto.createSign('sha256');
    digest.update(datos);
    return digest.sign(llavePrivadaPEM, 'base64');
}

export function Verificar(llavePublicaPEM: string, datos: string, firmaDigital: string): boolean {
    const verificar = crypto.createVerify('sha256');
    verificar.update(datos);
    return verificar.verify(llavePublicaPEM, firmaDigital, 'base64');
}

export async function generarQRrecetas(folio: string): Promise<string> {
    const url = `https://localhost:4000/recetas/verificar?folio=${folio}`;
    try {
        const qrCode = await QRCode.toDataURL(url, {
            errorCorrectionLevel: 'H',
            type: 'image/png',
            margin: 2,
            scale: 8,
            color: {
                dark: '#000000',
                light: '#ffffff'
            }
        });

        return qrCode;

    } catch (err) {
        console.error('Error crítico al generar QR para folio:', folio, err);
        throw new Error('Falló la generación del código QR.');
    }
}

export async function generarQRticket(id: number): Promise<string> {
    const url = `https://localhost:4000/ticket/verificar?id=${id}`;
    try {
        const qrCode = await QRCode.toDataURL(url, {
            errorCorrectionLevel: 'H',
            type: 'image/png',
            margin: 2,
            scale: 8,
            color: {
                dark: '#000000',
                light: '#ffffff'
            }
        });

        return qrCode;

    } catch (err) {
        console.error('Error crítico al generar QR para folio:', id, err);
        throw new Error('Falló la generación del código QR.');
    }
}
