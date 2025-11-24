export const getHtmlResponse = (titulo: string, mensaje: string, esError: boolean = false) => {
    const color = esError ? '#E74C3C' : '#6A89CC';
    const icono = esError ? '&#10006;' : '&#10004;';

    return `
    <!DOCTYPE html>
    <html lang="es">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>VERUM - ${titulo}</title>
        <style>
            body { font-family: Arial, sans-serif; background-color: #F4F6F7; display: flex; justify-content: center; align-items: center; height: 100vh; margin: 0; }
            .card { background: white; padding: 40px; border-radius: 10px; box-shadow: 0 4px 15px rgba(0,0,0,0.1); text-align: center; max-width: 500px; width: 90%; border-top: 5px solid ${color}; }
            .icon { font-size: 50px; color: ${color}; margin-bottom: 20px; }
            h1 { color: #333; font-size: 24px; margin-bottom: 10px; }
            p { color: #666; font-size: 16px; line-height: 1.5; margin-bottom: 30px; }
            .btn { background-color: ${color}; color: white; padding: 12px 25px; text-decoration: none; border-radius: 5px; font-weight: bold; display: inline-block; transition: opacity 0.3s; cursor: pointer;}
            .btn:hover { opacity: 0.9; }
            .footer { margin-top: 20px; font-size: 12px; color: #aaa; }
        </style>
    </head>
    <body>
        <div class="card">
            <div class="icon">${icono}</div>
            <h1>${titulo}</h1>
            <p>${mensaje}</p>
            
            <a href="#" onclick="window.close();" class="btn">Cerrar Pestaña</a>
            
            <div class="footer">VERUM &copy; ${new Date().getFullYear()}</div>
        </div>
        
        <script>
            setTimeout(function() {
                // Intentar cerrar. Nota: Los navegadores modernos bloquean window.close() 
                // si la pestaña no fue abierta por un script. Por eso dejamos el botón y el mensaje.
                window.close();
            }, 10000); 
        </script>
    </body>
    </html>
    `;
};