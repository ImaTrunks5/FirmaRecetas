import { Recetas } from "../models";
import crypto from 'crypto';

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