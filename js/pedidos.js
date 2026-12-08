(() => {

    const formatPrice = (amount) =>
        new Intl.NumberFormat('es-CR', {
            maximumFractionDigits: 0
        }).format(amount);

    const formatDate = (date) => {
        const parsed = new Date(date);

        return Number.isNaN(parsed.getTime())
            ? 'Fecha no disponible'
            : new Intl.DateTimeFormat('es-CR', {
                dateStyle: 'medium'
            }).format(parsed);
    };

    const renderOrders = async () => {

        const list = document.getElementById('pedidos-lista');
        const empty = document.getElementById('pedidos-vacio');

        if (!list) return;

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
                throw new Error(
                    resultado.mensaje || 'No se pudieron consultar los pedidos.'
                );
            }

            const orders = resultado.pedidos;

            list.replaceChildren();

            empty.hidden = orders.length > 0;

            orders.forEach(order => {

                const card = document.createElement('article');
                card.className = 'pedido-card';

                const heading = document.createElement('div');
                heading.className = 'pedido-card-top';

                const title = document.createElement('h2');
                title.textContent = `Pedido #${order.id}`;

                const status = document.createElement('span');
                status.className = 'pedido-estado';
                status.textContent = order.status;

                heading.append(title, status);

                const info = document.createElement('div');
                info.className = 'pedido-card-info';

                [
                    `Fecha: ${formatDate(order.createdAt)}`,
                    `${order.items.reduce((sum, item) => sum + item.quantity, 0)} artículo(s)`,
                    `Total: ₡${formatPrice(order.total)}`

                ].forEach(text => {

                    const item = document.createElement('p');
                    item.textContent = text;
                    info.append(item);
                });

                const actions = document.createElement('div');
                actions.className = 'pedido-card-actions';

                const tracking = document.createElement('a');
                tracking.className = 'btn-tienda-primary';

                tracking.href =
                    `seguimiento-pedido.html?id=${encodeURIComponent(order.id)}`;

                tracking.textContent = 'Ver pedido y seguimiento';

                actions.append(tracking);

                card.append(heading, info, actions);

                list.append(card);
            });

        } catch (error) {

            empty.hidden = true;
            list.textContent = error.message;

            console.error(error);
        }
    };

    document.addEventListener('DOMContentLoaded', renderOrders);

})();
