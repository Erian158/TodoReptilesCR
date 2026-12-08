(() => {

    const formatPrice = (amount) =>
        new Intl.NumberFormat('es-CR', {
            maximumFractionDigits: 0
        }).format(amount);

    const statuses = [
        'Pendiente',
        'Procesando',
        'Enviado',
        'Entregado'
    ];

    const render = async () => {

        const container = document.getElementById('seguimiento-contenido');

        const orderId = new URLSearchParams(
            window.location.search
        ).get('id');

        try {

            const respuesta = await fetch(
                'php/pedidos.php?accion=listar',
                {
                    credentials: 'same-origin',
                    cache: 'no-store'
                }
            );

            if (respuesta.status === 401) {
                window.location.href = 'login.html';
                return;
            }

            const resultado = await respuesta.json();

            if (!respuesta.ok || !resultado.ok) {
                throw new Error('No se pudieron consultar los pedidos.');
            }

            const order = resultado.pedidos.find(
                item => String(item.id) === orderId
            );

            if (!order) {
                throw new Error('El pedido solicitado no existe o no pertenece a tu cuenta.');
            }

            const main = document.createElement('section');
            main.className = 'seguimiento-card';

            const heading = document.createElement('div');
            heading.className = 'seguimiento-heading';

            const title = document.createElement('h1');
            title.textContent = `Pedido #${order.id}`;

            const badge = document.createElement('span');
            badge.className = 'pedido-estado';
            badge.textContent = order.status;

            heading.append(title, badge);

            const date = document.createElement('p');
            date.className = 'seguimiento-fecha';

            const createdAt = new Date(order.createdAt);

            date.textContent = `Fecha del pedido: ${
                Number.isNaN(createdAt.getTime())
                    ? 'Fecha no disponible'
                    : new Intl.DateTimeFormat('es-CR', {
                        dateStyle: 'medium',
                        timeStyle: 'short'
                    }).format(createdAt)
            }`;

            main.append(heading, date);

            // SEGUIMIENTO DEL PEDIDO
            if (order.status === 'Cancelado') {

                const aviso = document.createElement('p');
                aviso.className = 'alert alert-danger';
                aviso.textContent = 'Este pedido ha sido cancelado.';

                main.append(aviso);

            } else {

                const progress = document.createElement('ol');
                progress.className = 'pedido-progreso';

                const currentIndex = statuses.indexOf(order.status);

                statuses.forEach((status, index) => {

                    const step = document.createElement('li');

                    step.className =
                        index <= currentIndex ? 'completado' : '';

                    const marker = document.createElement('span');
                    marker.className = 'progreso-marcador';

                    marker.textContent =
                        index < currentIndex ? '✓' : String(index + 1);

                    const label = document.createElement('strong');
                    label.textContent = status;

                    const caption = document.createElement('small');

                    if (index < currentIndex) {
                        caption.textContent = 'Completado';
                    } else if (index === currentIndex) {
                        caption.textContent = 'Estado actual';
                    } else {
                        caption.textContent = 'Por completar';
                    }

                    step.append(marker, label, caption);
                    progress.append(step);
                });

                main.append(progress);
            }

            // PRODUCTOS DEL PEDIDO
            const list = document.createElement('div');
            list.className = 'seguimiento-items';

            order.items.forEach(item => {

                const row = document.createElement('div');
                row.className = 'seguimiento-item';

                const name = document.createElement('span');
                name.textContent = `${item.name} × ${item.quantity}`;

                const subtotal = document.createElement('strong');
                subtotal.textContent = `₡${formatPrice(item.subtotal)}`;

                row.append(name, subtotal);
                list.append(row);
            });

            const total = document.createElement('p');
            total.className = 'seguimiento-total';
            total.textContent = `Total: ₡${formatPrice(order.total)}`;

            const link = document.createElement('a');
            link.className = 'btn-tienda-outline';
            link.href = 'pedidos.html';
            link.textContent = 'Volver al historial';

            main.append(list, total, link);

            container.replaceChildren(main);

        } catch (error) {

            const message = document.createElement('section');
            message.className = 'pedido-no-encontrado';

            const title = document.createElement('h1');
            title.textContent = 'Pedido no disponible';

            const text = document.createElement('p');
            text.textContent = error.message;

            const link = document.createElement('a');
            link.href = 'pedidos.html';
            link.className = 'btn-tienda-primary';
            link.textContent = 'Volver al historial';

            message.append(title, text, link);

            container.replaceChildren(message);

            console.error(error);
        }
    };

    document.addEventListener('DOMContentLoaded', render);

})();
