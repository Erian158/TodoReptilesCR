const mensajeFormulario = (elemento, texto, esError = false) => {
    if (!elemento) return;
    elemento.textContent = texto;
    elemento.classList.toggle('error', esError);
};

const mostrarErrorCampo = (campo, mensaje) => {
    if (!campo) return;
    const contenedor = campo.closest('.usuario-campo');
    const error = contenedor?.querySelector('.campo-error');

    if (error) error.textContent = mensaje;

    campo.setAttribute('aria-invalid', mensaje ? 'true' : 'false');
};

const validarEmail = (email) =>
    /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);

// Comunicación con PHP
const solicitarUsuario = async (accion, datos = null) => {
    const opciones = {
        method: datos === null ? 'GET' : 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        credentials: 'same-origin'
    };

    if (datos !== null) {
        opciones.body = JSON.stringify(datos);
    }

    const respuesta = await fetch(
        `php/usuarios.php?accion=${accion}`,
        opciones
    );

    return await respuesta.json();
};

// Mostrar u ocultar contraseña
const alternarVisibilidadContrasena = (boton) => {
    const input = document.getElementById(boton.dataset.passwordToggle);

    if (!input) return;

    const mostrar = input.type === 'password';

    input.type = mostrar ? 'text' : 'password';

    boton.setAttribute(
        'aria-label',
        mostrar ? 'Ocultar contraseña' : 'Mostrar contraseña'
    );

    const icono = boton.querySelector('i');

    if (icono) {
        icono.className = mostrar ? 'bi bi-eye-slash' : 'bi bi-eye';
    }
};

// Inicializar formularios
const inicializarAutenticacion = () => {

    document.querySelectorAll('[data-password-toggle]').forEach(boton => {
        boton.addEventListener('click', () =>
            alternarVisibilidadContrasena(boton)
        );
    });

    // REGISTRO
    const registro = document.getElementById('registro-form');

    if (registro) {
        registro.addEventListener('submit', async (evento) => {
            evento.preventDefault();

            const nombre = document.getElementById('registro-nombre');
            const email = document.getElementById('registro-email');
            const password = document.getElementById('registro-password');
            const confirmacion = document.getElementById('registro-confirmacion');
            const mensaje = document.getElementById('registro-mensaje');
            const boton = registro.querySelector('[type="submit"]');

            [nombre, email, password, confirmacion].forEach(campo =>
                mostrarErrorCampo(campo, '')
            );

            let valido = true;

            if (!nombre.value.trim()) {
                mostrarErrorCampo(nombre, 'Ingresa tu nombre completo.');
                valido = false;
            }

            if (!validarEmail(email.value.trim())) {
                mostrarErrorCampo(email, 'Ingresa un correo válido.');
                valido = false;
            }

            if (password.value.length < 8) {
                mostrarErrorCampo(password, 'La contraseña debe tener al menos 8 caracteres.');
                valido = false;
            }

            if (password.value !== confirmacion.value) {
                mostrarErrorCampo(confirmacion, 'Las contraseñas no coinciden.');
                valido = false;
            }

            if (!valido) {
                mensajeFormulario(mensaje, 'Revisa los campos indicados.', true);
                return;
            }

            boton.disabled = true;

            try {
                const resultado = await solicitarUsuario('registro', {
                    nombre: nombre.value.trim(),
                    email: email.value.trim(),
                    password: password.value,
                    confirmacion: confirmacion.value
                });

                mensajeFormulario(
                    mensaje,
                    resultado.mensaje,
                    !resultado.ok
                );

                if (resultado.ok) {
                    registro.reset();

                    setTimeout(() => {
                        window.location.href = 'login.html';
                    }, 1000);
                }

            } catch (error) {
                console.error(error);
                mensajeFormulario(mensaje, 'Error de conexión con el servidor.', true);
            } finally {
                boton.disabled = false;
            }
        });
    }

    // INICIO DE SESIÓN
    const login = document.getElementById('login-form');

    if (login) {
        login.addEventListener('submit', async (evento) => {
            evento.preventDefault();

            const email = document.getElementById('login-email');
            const password = document.getElementById('login-password');
            const mensaje = document.getElementById('login-mensaje');
            const boton = login.querySelector('[type="submit"]');

            mostrarErrorCampo(email, '');
            mostrarErrorCampo(password, '');

            let valido = true;

            if (!validarEmail(email.value.trim())) {
                mostrarErrorCampo(email, 'Ingresa un correo válido.');
                valido = false;
            }

            if (!password.value) {
                mostrarErrorCampo(password, 'Ingresa tu contraseña.');
                valido = false;
            }

            if (!valido) {
                mensajeFormulario(mensaje, 'Revisa los campos indicados.', true);
                return;
            }

            boton.disabled = true;

            try {
                const resultado = await solicitarUsuario('login', {
                    email: email.value.trim(),
                    password: password.value
                });

                mensajeFormulario(
                    mensaje,
                    resultado.mensaje,
                    !resultado.ok
                );

                if (resultado.ok) {
                    window.location.href = 'perfil.html';
                }

            } catch (error) {
                console.error(error);
                mensajeFormulario(mensaje, 'Error de conexión con el servidor.', true);
            } finally {
                boton.disabled = false;
            }
        });
    }

    // PERFIL: pendiente de integración
    const perfil = document.getElementById('perfil-form');

    if (perfil) {
        cargarPerfil();

        perfil.addEventListener('submit', async evento => {
            evento.preventDefault();

            const mensaje = document.getElementById('perfil-mensaje');

            try {
                const resultado = await solicitarUsuario('actualizar', {
                    nombre: document.getElementById('perfil-nombre').value.trim(),
                    email: document.getElementById('perfil-email').value.trim()
                });

                mensajeFormulario(mensaje, resultado.mensaje, !resultado.ok);

                if (resultado.ok) {
                    await cargarPerfil();
                }

            } catch (error) {
                mensajeFormulario(mensaje, 'Error de conexión.', true);
            }
        });

        document.getElementById('cerrar-sesion').addEventListener('click', async () => {
            try {
                const resultado = await solicitarUsuario('logout', {});

                if (resultado.ok) {
                    window.location.href = 'login.html';
                }
            } catch (error) {
                alert('No se pudo cerrar la sesión.');
            }
        });
    }
};

// CARGAR DATOS DEL USUARIO AUTENTICADO
const cargarPerfil = async () => {
    try {
        const resultado = await solicitarUsuario('sesion');

        if (!resultado.autenticado) {
            window.location.href = 'login.html';
            return;
        }

        const usuario = resultado.usuario;

        document.getElementById('perfil-nombre').value = usuario.nombre;
        document.getElementById('perfil-email').value = usuario.correo;

        document.getElementById('perfil-titulo').textContent =
            `Hola, ${usuario.nombre}`;

        document.getElementById('acceso-admin').hidden =
            usuario.rol !== 'admin';
            await cargarMascotasPerfil();

    } catch (error) {
        console.error(error);

        mensajeFormulario(
            document.getElementById('perfil-mensaje'),
            'No se pudo consultar la sesión.',
            true
        );
    }
};

// MOSTRAR MASCOTAS EN EL PERFIL
const cargarMascotasPerfil = async () => {

    const contenedor = document.getElementById(
        'perfil-mascotas-resumen'
    );

    if (!contenedor) return;

    try {
        const respuesta = await fetch(
            'php/mascotas.php?accion=listar',
            {
                credentials: 'same-origin',
                cache: 'no-store'
            }
        );

        const resultado = await respuesta.json();

        if (!resultado.ok) {
            throw new Error(resultado.mensaje);
        }

        contenedor.replaceChildren();

        if (resultado.mascotas.length === 0) {
            contenedor.textContent =
                'Todavía no tienes mascotas registradas.';
            return;
        }

        resultado.mascotas.forEach(mascota => {

            const tarjeta = document.createElement('div');
            tarjeta.className = 'border rounded p-3 mb-2';

            const nombre = document.createElement('h5');
            nombre.textContent = mascota.nombre;

            const especie = document.createElement('p');
            especie.className = 'mb-1';
            especie.textContent = mascota.especie;

            const edad = document.createElement('small');
            edad.textContent =
                `Edad: ${mascota.edad || 'No indicada'}`;

            tarjeta.append(nombre, especie, edad);
            contenedor.append(tarjeta);
        });

    } catch (error) {
        contenedor.textContent =
            'No se pudieron cargar las mascotas.';
        console.error(error);
    }
};



document.addEventListener('DOMContentLoaded', inicializarAutenticacion);
