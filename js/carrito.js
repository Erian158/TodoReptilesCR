(() => {

    const formatPrice = (amount) =>
        new Intl.NumberFormat('es-CR', {
            maximumFractionDigits: 0
        }).format(amount);

    const createElement = (tag, className, text) => {
        const element = document.createElement(tag);
        if (className) element.className = className;
        if (text !== undefined) element.textContent = text;
        return element;
    };

    const renderCart = () => {
        const list = document.getElementById('carrito-lista');
        if (!list) return;

        const cart = window.TiendaStorage.getCart();
        const empty = document.getElementById('carrito-vacio');
        const summary = document.getElementById('carrito-resumen');

        const count = cart.reduce(
            (sum, line) => sum + line.quantity, 0
        );

        const subtotal = cart.reduce((sum, line) => {
            const product = window.TiendaStorage.getProduct(line.productId);
            return sum + product.precio * line.quantity;
        }, 0);

        list.replaceChildren();

        empty.hidden = cart.length > 0;
        summary.hidden = cart.length === 0;

        document.getElementById('carrito-articulos').textContent =
            `${count} artículo${count === 1 ? '' : 's'}`;

        document.getElementById('carrito-subtotal').textContent =
            `₡${formatPrice(subtotal)}`;

        document.getElementById('carrito-total').textContent =
            `₡${formatPrice(subtotal)}`;

        cart.forEach(line => {

            const product = window.TiendaStorage.getProduct(line.productId);

            const row = createElement('article', 'carrito-linea');

            const image = document.createElement('img');
            image.className = 'carrito-producto-imagen';
            image.src = product.imagen;
            image.alt = product.nombre;

            const details = createElement('div', 'carrito-producto-info');

            details.append(
                createElement('span', 'carrito-categoria', product.categoria)
            );

            const title = createElement(
                'a', 'carrito-producto-titulo', product.nombre
            );

            title.href = `producto.html?id=${encodeURIComponent(product.id)}`;

            details.append(
                title,
                createElement(
                    'p',
                    'carrito-unitario',
                    `Precio unitario: ₡${formatPrice(product.precio)}`
                )
            );

            const controls = createElement('div', 'carrito-cantidad');

            const decrement = createElement('button', '', '−');
            decrement.type = 'button';
            decrement.disabled = line.quantity <= 1;

            decrement.setAttribute(
                'aria-label',
                `Reducir cantidad de ${product.nombre}`
            );

            decrement.addEventListener('click', () =>
                changeQuantity(product.id, line.quantity - 1)
            );

            const quantity = createElement(
                'span', '', String(line.quantity)
            );

            const increment = createElement('button', '', '+');
            increment.type = 'button';

            increment.disabled =
                line.quantity >= Math.min(product.stock, 99);

            increment.setAttribute(
                'aria-label',
                `Aumentar cantidad de ${product.nombre}`
            );

            increment.addEventListener('click', () =>
                changeQuantity(product.id, line.quantity + 1)
            );

            controls.append(decrement, quantity, increment);

            const subtotalLabel = createElement(
                'strong',
                'carrito-subtotal-linea',
                `₡${formatPrice(product.precio * line.quantity)}`
            );

            const remove = createElement(
                'button', 'carrito-eliminar', 'Eliminar'
            );

            remove.type = 'button';

            remove.addEventListener('click', async () => {
                remove.disabled = true;

                if (!(await window.TiendaStorage.removeFromCart(product.id))) {
                    showMessage('No se pudo eliminar el producto.', true);
                    remove.disabled = false;
                }
            });

            row.append(
                image,
                details,
                controls,
                subtotalLabel,
                remove
            );

            list.append(row);
        });
    };

    const showMessage = (text, error = false) => {
        const message = document.getElementById('carrito-mensaje');
        message.textContent = text;
        message.classList.toggle('error', error);
    };

    let actualizando = false;

    const changeQuantity = async (productId, quantity) => {

        if (actualizando) return;

        actualizando = true;

        try {
            const resultado = await window.TiendaStorage.updateQuantity(
                productId, quantity
            );

            if (!resultado) {
                showMessage(
                    'No se pudo actualizar la cantidad. Verifica las existencias.',
                    true
                );
            } else {
                showMessage('');
            }

        } finally {
            actualizando = false;
        }
    };

    document.addEventListener('DOMContentLoaded', async () => {

        await window.productosListos;
        await window.carritoListo;

        renderCart();

        window.addEventListener(
            'tienda:actualizada', renderCart
        );

        document.getElementById('carrito-vaciar')
            ?.addEventListener('click', async () => {

                if (!window.TiendaStorage.getCart().length) return;

                if (!window.confirm('¿Deseas vaciar el carrito?')) return;

                if (await window.TiendaStorage.clearCart()) {
                    showMessage('Carrito vaciado correctamente.');
                } else {
                    showMessage('No se pudo vaciar el carrito.', true);
                }
            });

        document.getElementById('carrito-continuar')
            ?.addEventListener('click', async () => {

                if (!window.TiendaStorage.getCart().length) {
                    showMessage('El carrito está vacío.', true);
                    return;
                }

                if (!window.confirm('¿Deseas confirmar el pedido?')) {
                    return;
                }

                const boton = document.getElementById('carrito-continuar');

                boton.disabled = true;
                boton.textContent = 'Procesando pedido...';

                try {

                    const respuesta = await fetch(
                        'php/pedidos.php?accion=crear',
                        {
                            method: 'POST',
                            credentials: 'same-origin',
                            headers: {
                                'Content-Type': 'application/json'
                            }
                        }
                    );

                    if (respuesta.status === 401) {
                        window.location.href = 'login.html';
                        return;
                    }

                    const resultado = await respuesta.json();

                    if (!respuesta.ok || !resultado.ok) {
                        throw new Error(
                            resultado.mensaje || 'No se pudo crear el pedido.'
                        );
                    }

                    window.location.href =
                        `seguimiento-pedido.html?id=${encodeURIComponent(resultado.id_pedido)}`;

                } catch (error) {

                    showMessage(error.message, true);

                    boton.disabled = false;
                    boton.textContent = 'Confirmar pedido';
                }
            });

    });

})();
