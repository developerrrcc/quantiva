document.addEventListener('DOMContentLoaded', () => {
    const params = new URLSearchParams(window.location.search);
    const email = params.get('email');

    // Mostrar el email en la página
    document.getElementById('mostrarEmail').textContent = email;

    const form = document.getElementById('formVerificacion');
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const codigo = document.getElementById('codigo').value.trim();

        if (!codigo) {
            Swal.fire({
                icon: 'warning',
                title: 'Atención',
                text: 'Ingresa el código de verificación.',
                confirmButtonText: 'Aceptar'
            });
            return;
        }

        try {
            // Mostrar loading mientras verifica
            Swal.fire({
                title: 'Verificando...',
                allowOutsideClick: false,
                didOpen: () => Swal.showLoading()
            });

            const res = await fetch('http://localhost:3000/api/customers/verify-code', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    email,
                    codigo
                })
            });

            const data = await res.json();
            Swal.close();

            if (data.success) {
                Swal.fire({
                    icon: 'success',
                    title: '¡Email verificado!',
                    text: data.message,
                    confirmButtonText: 'Ir al login'
                }).then(() => {
                    window.location.href = 'login.html';
                });
            } else {
                Swal.fire({
                    icon: 'error',
                    title: 'Error',
                    text: data.message || 'Código incorrecto.',
                    confirmButtonText: 'Aceptar'
                });
            }
        } catch (err) {
            Swal.close();
            console.error(err);
            Swal.fire({
                icon: 'error',
                title: 'Error de conexión',
                text: 'No se pudo conectar al servidor.',
                confirmButtonText: 'Aceptar'
            });
        }
    });
});
