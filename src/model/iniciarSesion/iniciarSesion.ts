export interface LoginForm {
  correo: string;
  contrasena: string;
}

export const iniciarSesion = async (loginInput: LoginForm) => {
  const correo = loginInput.correo;
  const contrasena = loginInput.contrasena;

  try {
    const response = await fetch('http://localhost:4000/api/autenticacion/iniciarSesion', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: correo, password: contrasena }),
    });

    if (!response.ok) throw new Error('Error en la autenticación');

    const data = await response.json();
    localStorage.setItem('token', data.token);
    // console.log('Login exitoso:', data);
    // alert('¡Inicio de sesión exitoso!');
    return data;
  } catch (error) {
    return error;
    // alert('Error al iniciar sesión: ' + error.message);
  }
};
