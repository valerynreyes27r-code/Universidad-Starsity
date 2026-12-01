// ELEMENTOS DEL FORMULARIO
const registerForm = document.getElementById('registerForm');
const loginForm = document.getElementById('loginForm');
const mensaje = document.getElementById('mensaje');

// CREDENCIALES DE ADMINISTRADOR (SOLO PARA PRUEBAS)
const ADMIN_USER = 'admin';
const ADMIN_PASS = 'xd35W86Q3l';

// CLAVE ÚNICA EN LOCALSTORAGE PARA USUARIOS REGISTRADOS
const CLAVE_USUARIOS = 'usuarios';

function obtenerUsuariosRegistrados() {
    try {
        const datos = JSON.parse(localStorage.getItem(CLAVE_USUARIOS) || '[]');
        return Array.isArray(datos) ? datos : [];
    } catch {
        return [];
    }
}

function guardarUsuariosRegistrados(lista) {
    localStorage.setItem(CLAVE_USUARIOS, JSON.stringify(lista));
}

function mostrarMensaje(texto, color = 'red') {
    if (!mensaje) return;
    mensaje.style.color = color;
    mensaje.textContent = texto;
}

function validarPasswordSegura(password) {
    // Mínimo 8 caracteres, al menos una letra y un número
    return /^(?=.*[A-Za-z])(?=.*[0-9]).{8,}$/.test(password);
}

// Genera un usuario único no repetido según el rol (EST-2026-XXX o DOC-2026-XXX)
function generarUsuarioUnico(rol, usuariosExistentes) {
    const prefijo = rol === 'docente' ? 'DOC' : 'EST';
    const anio = new Date().getFullYear();
    let correlativo = usuariosExistentes.filter(u => u.rol === rol).length + 1;
    let candidato = '';

    do {
        const numTexto = String(correlativo).padStart(3, '0');
        candidato = `${prefijo}-${anio}-${numTexto}`;
        correlativo++;
    } while (
        candidato.toLowerCase() === ADMIN_USER ||
        usuariosExistentes.some(u => u.usuario.toLowerCase() === candidato.toLowerCase())
    );

    return candidato;
}

// Validación en tiempo real de confirmación de contraseña
const regPassEl = document.getElementById('regPass');
const regConfirmPassEl = document.getElementById('regConfirmPass');
const passwordMensajeEl = document.getElementById('passwordMensaje');

function validarCoincidenciaClaves() {
    if (!regPassEl || !regConfirmPassEl || !passwordMensajeEl) return true;
    if (!regConfirmPassEl.value) {
        passwordMensajeEl.textContent = '';
        return true;
    }
    if (regPassEl.value !== regConfirmPassEl.value) {
        passwordMensajeEl.textContent = 'Las contraseñas no coinciden.';
        passwordMensajeEl.style.color = 'red';
        return false;
    }
    passwordMensajeEl.textContent = 'Las contraseñas coinciden.';
    passwordMensajeEl.style.color = 'green';
    return true;
}

if (regPassEl && regConfirmPassEl) {
    regPassEl.addEventListener('input', validarCoincidenciaClaves);
    regConfirmPassEl.addEventListener('input', validarCoincidenciaClaves);
}

// ===================================
// 1. REGISTRO DE NUEVOS USUARIOS
// ===================================

if (registerForm) {
    registerForm.addEventListener('submit', function(e) {
        e.preventDefault();

        const nombre = (document.getElementById('regNombre')?.value || '').trim();
        const apellido = (document.getElementById('regApellido')?.value || '').trim();
        const rol = document.getElementById('regRol')?.value || 'user';
        const correo = (document.getElementById('regEmail')?.value || '').trim().toLowerCase();
        const fechaNacimiento = document.getElementById('regBirth')?.value || '';
        const password = document.getElementById('regPass')?.value || '';
        const confirmarPassword = document.getElementById('regConfirmPass')?.value || '';

        // Validar campos y longitud
        if (nombre.length < 2 || apellido.length < 2) {
            mostrarMensaje('Completa nombre y apellido (mínimo 2 caracteres cada uno).');
            return;
        }

        if (!correo || !fechaNacimiento) {
            mostrarMensaje('Completa todos los campos obligatorios.');
            return;
        }

        if (!validarPasswordSegura(password)) {
            mostrarMensaje('La contraseña debe tener al menos 8 caracteres, incluyendo letras y números.');
            return;
        }

        if (password !== confirmarPassword) {
            mostrarMensaje('Las contraseñas no coinciden.');
            return;
        }

        const usuariosGuardados = obtenerUsuariosRegistrados();

        // Evitar correos duplicados
        const correoExiste = usuariosGuardados.some(
            u => (u.correo || '').toLowerCase() === correo
        );

        if (correoExiste) {
            mostrarMensaje('Este correo electrónico ya está registrado.');
            return;
        }

        // Generar usuario único
        const usuarioGenerado = generarUsuarioUnico(rol, usuariosGuardados);

        // Primera alerta: mostrar usuario y contraseña para guardar
        alert(
            '¡Datos validados!\n\n' +
            'Nombre: ' + nombre + ' ' + apellido + '\n' +
            'Usuario asignado: ' + usuarioGenerado + '\n' +
            'Contraseña: ' + password + '\n\n' +
            'Por favor, guarda o anota tu usuario y contraseña en un lugar seguro.'
        );

        // Segunda alerta: confirmar si ya se grabaron o anotaron
        const confirmado = confirm(
            '¿Estás seguro de que ya grabaste o anotaste estos datos en un lugar seguro?\n\n' +
            'Usuario asignado: ' + usuarioGenerado + '\n' +
            'Contraseña: ' + password + '\n\n' +
            'Haz clic en Aceptar para crear tu cuenta e ir a tu perfil.'
        );

        if (!confirmado) {
            mostrarMensaje('Registro pausado. Guarda o anota tus datos y vuelve a confirmar.');
            return;
        }

        // Crear y guardar nuevo usuario
        const nuevoUsuario = {
            usuario: usuarioGenerado,
            nombrePila: nombre,
            apellido: apellido,
            correo: correo,
            fechaNacimiento: fechaNacimiento,
            password: password,
            rol: rol
        };

        usuariosGuardados.push(nuevoUsuario);
        guardarUsuariosRegistrados(usuariosGuardados);

        sessionStorage.setItem('usuarioLogueado', nuevoUsuario.usuario);
        sessionStorage.setItem('nombrePila', nuevoUsuario.nombrePila);
        sessionStorage.setItem('rol', nuevoUsuario.rol);

        if (nuevoUsuario.rol === 'docente') {
            window.location.href = '../Administraccion/docente.html';
        } else {
            window.location.href = '../Administraccion/estudiante.html';
        }
    });
}


// ===================================
// 2. INICIO DE SESIÓN
// ===================================

if (loginForm) {
    loginForm.addEventListener('submit', function(e) {
        e.preventDefault();

        const usuarioIngresado = document.getElementById('loginUser')
            .value.trim().toLowerCase();

        const passwordIngresada = document.getElementById('loginPass').value;

        // ADMINISTRADOR
        if (
            usuarioIngresado === ADMIN_USER &&
            passwordIngresada === ADMIN_PASS
        ) {
            sessionStorage.setItem('usuarioLogueado', 'Administrador');
            sessionStorage.setItem('nombrePila', 'Administrador');
            sessionStorage.setItem('rol', 'admin');

            window.location.href = '../Administraccion/admin-dashboard.html';
            return;
        }

        // USUARIOS REGISTRADOS
        const usuariosGuardados = obtenerUsuariosRegistrados();

        const usuarioEncontrado = usuariosGuardados.find(
            u =>
                (u.usuario.toLowerCase() === usuarioIngresado ||
                 (u.correo || '').toLowerCase() === usuarioIngresado) &&
                u.password === passwordIngresada
        );

        if (usuarioEncontrado) {
            sessionStorage.setItem(
                'usuarioLogueado',
                usuarioEncontrado.usuario
            );

            sessionStorage.setItem(
                'nombrePila',
                usuarioEncontrado.nombrePila || usuarioEncontrado.usuario
            );

            sessionStorage.setItem(
                'rol',
                usuarioEncontrado.rol || 'user'
            );

            if (usuarioEncontrado.rol === 'docente') {
                window.location.href = '../Administraccion/docente.html';
            } else {
                window.location.href = '../Administraccion/estudiante.html';
            }
        } else {
            alert('Usuario o contraseña incorrectos.');
        }
    });
}


document.addEventListener('click', (event) => {
    const trigger = event.target.closest('.noticia-flip-trigger');
    if (!trigger) return;

    const card = trigger.closest('.noticia-flip');
    if (!card) return;

    const isFlipped = card.classList.toggle('is-flipped');
    const front = card.querySelector('.noticia-flip-front');
    const back = card.querySelector('.noticia-flip-back');

    front.setAttribute('aria-hidden', String(isFlipped));
    back.setAttribute('aria-hidden', String(!isFlipped));
    front.inert = isFlipped;
    back.inert = !isFlipped;

    card.querySelectorAll('.noticia-flip-trigger').forEach((button) => {
        button.setAttribute('aria-expanded', String(isFlipped));
    });

    const nextButton = isFlipped
        ? back.querySelector('.noticia-flip-trigger')
        : front.querySelector('.noticia-flip-trigger');
    nextButton?.focus({ preventScroll: true });
});



const CATALOGO_MATERIAS = [
    {
        codigo: "INF-101",
        nombre: "Fundamentos de Programación",
        creditos: 4,
        horario: "Lun y Mié 08:00 - 10:00",
        docenteId: "docente1",
        docenteNombre: "Prof. Carlos Méndez",
        periodo: "2026-2",
        retencion: false
    },
    {
        codigo: "MAT-102",
        nombre: "Cálculo Diferencial",
        creditos: 4,
        horario: "Mar y Jue 10:00 - 12:00",
        docenteId: "docente2",
        docenteNombre: "Dra. Elena Rosario",
        periodo: "2026-2",
        retencion: false
    },
    {
        codigo: "HIS-110",
        nombre: "Historia Cultural Dominicana",
        creditos: 3,
        horario: "Vie 14:00 - 17:00",
        docenteId: "docente1",
        docenteNombre: "Prof. Carlos Méndez",
        periodo: "2026-2",
        retencion: false
    },
    {
        codigo: "ADM-201",
        nombre: "Gestión Administrativa Universitaria",
        creditos: 3,
        horario: "Mié 16:00 - 19:00",
        docenteId: "docente2",
        docenteNombre: "Dra. Elena Rosario",
        periodo: "2026-1",
        retencion: true
    }
];


