(function(){

    document.addEventListener('DOMContentLoaded', function(){
        const formulario = document.querySelector('#formulario');

        formulario.addEventListener('submit', leerDatos);

        function leerDatos(e) {
            e.preventDefault();
            // Tomamos los inputs

            const nombres = document.querySelector('#nombres').value.trim();
            const apellidos = document.querySelector('#apellidos').value.trim();
            const email = document.querySelector('#email').value.trim();
            const password = document.querySelector('#password').value.trim();

            validarDatos(nombres, apellidos, email, password);
        }

        // Validar campos vacíos
        function validarDatos(nombres, apellidos, email, password) {
            if(!nombres || !apellidos || !email || !password) {
                Swal.fire({
                    title: "¡Advertencia!",
                    text: "Datos Incompletos",
                    icon: "warning"
                });
                return;
            }

            //validar email válido

            if(!validarEmail) {
                Swal.fire({
                    title: "Advertencia",
                    text: "Por favor ingresa un email válido",
                    icon: "warning"
                });
                return;
            }


            //si todo esta correcto
            enviarDatos(nombres, apellidos, email, password);
        }
    })

    // Función para validar email
    function validarEmail(email) {
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return re.test(email);
    }

    //enviar datos

    async function enviarDatos(nombres, apellidos, email, password) {
        const datos = {
            nombres,
            apellidos,
            email,
            password_hash: password
        };

        try {
            const URL = 'http://localhost:3000/api/customers/created';

            // Mostramos SweetAlert2 con loading
            Swal.fire({
                title: 'Registrando...',
                text: 'Por favor espera',
                allowOutsideClick: false,
                didOpen: () => {
                    Swal.showLoading(); // Muestra el spinner
                }
            });

            const respuesta = await fetch(URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(datos)
            });

            const resultado = await respuesta.json();
            // Cerramos el modal de loading
            Swal.close();

            if(resultado.success) {
                Swal.fire({
                    icon: 'success',
                    title: '¡Éxito!',
                    text: resultado.message, // aquí usamos el mensaje del backend
                    confirmButtonText: 'Aceptar'
                }).then(() => {
                    // Redirigir a la página de verificación de email
                    // Pasamos email e id_uuid por query params
                    const email = encodeURIComponent(resultado.data.email);
                    const id_uuid = encodeURIComponent(resultado.data.id_uuid);
                    window.location.href = `verificar-email.html?email=${email}&id=${id_uuid}`;
                });

                // Limpiar el formulario
                formulario.reset();
            } else {
                // En caso de error que devuelva success: false
                Swal.fire({
                    icon: 'error',
                    title: 'Error',
                    text: resultado.message || 'Ocurrió un error al registrar el cliente.',
                    confirmButtonText: 'Aceptar'
                });
            }
        } catch (error) {
            console.error('Error de conexión:', error);
            Swal.fire({
                icon: 'error',
                title: 'Error de conexión',
                text: 'No se pudo conectar con el servidor.',
                confirmButtonText: 'Aceptar'
            });
        }
    }


})();