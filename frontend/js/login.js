(function(){
    document.addEventListener('DOMContentLoaded', function(){
        const form = document.querySelector('.form');
        form.addEventListener('submit', loginUser);

        async function loginUser(e) {
            e.preventDefault();
            // Tomamos los inputs
            const email = form.querySelector('input[type="email"]').value.trim();
            const password = form.querySelector('input[type="password"]').value.trim();

            // Validación simple
            if (!email || !password) {
                Swal.fire({
                    icon: 'error',
                    title: 'Error',
                    text: 'Todos los campos son obligatorios'
                });
                return;
            }

            // Validación de email
            if (!validarEmail(email)) {
                Swal.fire({
                    icon: 'error',
                    title: 'Email inválido',
                    text: 'Por favor ingresa un email válido'
                });
                return;
            }

            // Mostrar loading mientras se hace la petición
            Swal.fire({
                title: 'Iniciando sesión...',
                allowOutsideClick: false,
                didOpen: () => {
                    Swal.showLoading();
                }
            });
            
            try {
                const response = await fetch('http://localhost:3000/api/customers/login', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({ email, password })
                });

                const result = await response.json();

                Swal.close(); // cerrar loading

                if (!result.success) {
                    Swal.fire({
                        icon: 'error',
                        title: 'Error',
                        text: result.message
                    });
                    return;
                }

                // Guardar token en localStorage
                localStorage.setItem('token', result.data.token);
                localStorage.setItem('nombres', result.data.nombres);
                localStorage.setItem('apellidos', result.data.apellidos);

                // Mensaje de éxito
                Swal.fire({
                    icon: 'success',
                    title: 'Bienvenido',
                    text: `Hola ${result.data.nombres}`,
                    confirmButtonText: 'Continuar'
                }).then(() => {
                    // Redirigir a la página protegida
                    window.location.href = 'dashboard.html';
                });
            }catch (error) {
                Swal.close();
                console.error('Error en login:', error);
                Swal.fire({
                    icon: 'error',
                    title: 'Error',
                    text: 'Hubo un error en el servidor'
                });
            }
        }

        // Función para validar email
        function validarEmail(email) {
            const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            return re.test(email);
        }
    })
})();