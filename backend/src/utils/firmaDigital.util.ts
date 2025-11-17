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

export async function generarQR(folio: string): Promise<string> {
    const url = `https://localhost:4000/recetas/verificar?folio=${folio}`;
    const qrPayload = JSON.stringify({
        f: url
    });
    try{
        const qrCode = await QRCode.toDataURL(qrPayload, {
            errorCorrectionLevel: 'H',
            type: 'image/png',
            margin: 2,
            scale: 8
        });

        return qrCode;

    }catch(err){
        console.error('Error al generar QR para folio:', folio, err);
        throw new Error('Fallo la generación del código QR.');
    }
}