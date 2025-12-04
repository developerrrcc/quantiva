document.addEventListener('DOMContentLoaded', () => {
    const token = localStorage.getItem('token');

    if (!token) {
        window.location.href = 'login.html';
        return;
    }

    try {
        // Leer nombre y apellido del localStorage (NO del JWT)
        const nombres = localStorage.getItem('nombres');
        const apellidos = localStorage.getItem('apellidos');

        const nombreSpan = document.getElementById('nombres');
        if (nombreSpan) {
            nombreSpan.textContent = `Bienvenido ${nombres}`;
        }

    } catch (error) {
        console.error('Token inválido:', error);
        localStorage.removeItem('token');
        window.location.href = 'login.html';
        return;
    }

    const btnLogout = document.getElementById('btnLogout');
    if (btnLogout) {
        btnLogout.addEventListener('click', (e) => {
            e.preventDefault();
            localStorage.removeItem('token');
            localStorage.removeItem('nombres');
            localStorage.removeItem('apellidos');
            window.location.href = 'login.html';
        });
    }
});
