(() => {
    const KEYS = {
        cart: 'todoreptilescr_carrito_demo',
        favorites: 'todoreptilescr_favoritos_demo',
        orders: 'todoreptilescr_pedidos_demo'
    };

    const read = (key) => {
        try {
            const value = localStorage.getItem(key);
            if (!value) return [];
            const parsed = JSON.parse(value);
            if (!Array.isArray(parsed)) throw new TypeError('El formato guardado no es una lista.');
            return parsed;
        } catch (error) {
            console.error(`No se pudo leer ${key}:`, error);
            window.dispatchEvent(new CustomEvent('tienda:storage-error', {
                detail: { message: 'No se pudieron leer algunos datos de demostración guardados en este navegador.' }
            }));
            return [];
        }
    };

    const write = (key, value) => {
        try {
            localStorage.setItem(key, JSON.stringify(value));
            window.dispatchEvent(new CustomEvent('tienda:actualizada', { detail: { key } }));
            return true;
        } catch (error) {
            console.error(`No se pudo guardar ${key}:`, error);
            return false;
        }
    };

    const getProduct = (id) => {
        const numericId = Number(id);
        return (window.productos || []).find((product) => product.id === numericId) || null;
    };

        // CARRITO CON MYSQL
    let carritoBD = [];

    const solicitarCarrito = async (accion, datos = null) => {
        const opciones = {
            method: datos === null ? 'GET' : 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            credentials: 'same-origin',
            cache: 'no-store'
        };

        if (datos !== null) {
            opciones.body = JSON.stringify(datos);
        }

        const respuesta = await fetch(
            `php/carrito.php?accion=${accion}`,
            opciones
        );

        if (respuesta.status === 401) {
            if (accion !== 'listar') {
                window.location.href = 'login.html';
            }

            return { ok: false, carrito: [] };
        }

        return await respuesta.json();
    };

    const cargarCarrito = async () => {
        try {
            const resultado = await solicitarCarrito('listar');

            carritoBD = resultado.ok
                ? resultado.carrito
                : [];

            return carritoBD;

        } catch (error) {
            console.error(error);
            return carritoBD;
        }
    };

    const getCart = () => carritoBD
        .filter(linea => getProduct(linea.productId))
        .map(linea => ({ ...linea }));

    const modificarCarrito = async (accion, datos = {}) => {
        try {
            const resultado = await solicitarCarrito(
                accion,
                datos
            );

            if (!resultado.ok) {
                if (resultado.mensaje) {
                    alert(resultado.mensaje);
                }
                return false;
            }

            await cargarCarrito();

            window.dispatchEvent(
                new Event('tienda:actualizada')
            );

            return true;

        } catch (error) {
            console.error(error);
            return false;
        }
    };

    const addToCart = async (id, cantidad = 1) => {
        return await modificarCarrito('agregar', {
            id_producto: Number(id),
            cantidad: Number(cantidad)
        });
    };

    const updateQuantity = async (id, cantidad) => {
        return await modificarCarrito('actualizar', {
            id_producto: Number(id),
            cantidad: Number(cantidad)
        });
    };

    const removeFromCart = async (id) => {
        return await modificarCarrito('eliminar', {
            id_producto: Number(id)
        });
    };

    const clearCart = async () => {
        return await modificarCarrito('vaciar');
    };

    window.carritoListo = cargarCarrito();



       // FAVORITOS CON MYSQL
    let favoritosBD = [];

    const solicitarFavoritos = async (accion, datos = null) => {
        const opciones = {
            method: datos === null ? 'GET' : 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            credentials: 'same-origin',
            cache: 'no-store'
        };

        if (datos !== null) {
            opciones.body = JSON.stringify(datos);
        }

        const respuesta = await fetch(
            `php/favoritos.php?accion=${accion}`,
            opciones
        );

        if (respuesta.status === 401) {
            if (accion !== 'listar') {
                window.location.href = 'login.html';
            }
            return { ok: false, favoritos: [] };
        }

        return await respuesta.json();
    };

    const cargarFavoritos = async () => {
        try {
            const resultado = await solicitarFavoritos('listar');

            favoritosBD = resultado.ok
                ? resultado.favoritos
                : [];

            return favoritosBD;

        } catch (error) {
            console.error(error);
            favoritosBD = [];
            return favoritosBD;
        }
    };

    const getFavorites = () => [...favoritosBD];

    const isFavorite = (id) =>
        favoritosBD.includes(Number(id));

    const toggleFavorite = async (id) => {
        try {
            const idProducto = Number(id);

            const accion = isFavorite(idProducto)
                ? 'eliminar'
                : 'agregar';

            const resultado = await solicitarFavoritos(
                accion,
                { id_producto: idProducto }
            );

            if (!resultado.ok) return false;

            await cargarFavoritos();

            window.dispatchEvent(
                new Event('favoritos:actualizados')
            );

            return true;

        } catch (error) {
            console.error(error);
            return false;
        }
    };

    const removeFavorite = async (id) => {
        try {
            const resultado = await solicitarFavoritos(
                'eliminar',
                { id_producto: Number(id) }
            );

            if (!resultado.ok) return false;

            await cargarFavoritos();

            window.dispatchEvent(
                new Event('favoritos:actualizados')
            );

            return true;

        } catch (error) {
            console.error(error);
            return false;
        }
    };

    window.favoritosListos = cargarFavoritos();


    const getOrders = () => read(KEYS.orders).filter((order) => {
        return order
            && typeof order.id === 'string'
            && order.id.length <= 60
            && order.demo === true
            && typeof order.createdAt === 'string'
            && ['Recibido', 'En preparación', 'Enviado', 'Entregado'].includes(order.status)
            && Array.isArray(order.items)
            && order.items.length > 0
            && order.items.every((item) => item
                && Number.isInteger(item.productId)
                && typeof item.name === 'string'
                && item.name.length <= 200
                && typeof item.image === 'string'
                && item.image.length <= 240
                && Number.isInteger(item.unitPrice)
                && item.unitPrice >= 0
                && Number.isInteger(item.quantity)
                && item.quantity >= 1
                && item.quantity <= 99
                && Number.isInteger(item.subtotal)
                && item.subtotal === item.unitPrice * item.quantity)
            && Number.isFinite(order.total)
            && order.total === order.items.reduce((sum, item) => sum + item.subtotal, 0);
    });

    const createDemoOrder = () => {
        const cart = getCart();
        if (!cart.length) return { ok: false, reason: 'empty' };

        const items = cart.map((line) => {
            const product = getProduct(line.productId);
            return {
                productId: product.id,
                name: product.nombre,
                image: product.imagen,
                unitPrice: product.precio,
                quantity: line.quantity,
                subtotal: product.precio * line.quantity
            };
        });
        const order = {
            id: `DEMO-${Date.now().toString(36).toUpperCase()}`,
            createdAt: new Date().toISOString(),
            status: 'Recibido',
            demo: true,
            items,
            total: items.reduce((sum, item) => sum + item.subtotal, 0)
        };
        const orders = getOrders();
        orders.unshift(order);
        if (!write(KEYS.orders, orders)) return { ok: false, reason: 'storage' };
        if (!clearCart()) return { ok: false, reason: 'storage' };
        return { ok: true, order };
    };

    const updateDemoOrderStatus = (id, status) => {
        const allowed = ['Recibido', 'En preparación', 'Enviado', 'Entregado'];
        if (!allowed.includes(status)) return false;
        const orders = getOrders();
        const order = orders.find((item) => item.id === id);
        if (!order) return false;
        order.status = status;
        return write(KEYS.orders, orders);
    };

    window.TiendaStorage = {
        getCart,
        
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        getFavorites,
        toggleFavorite,
        isFavorite,
        removeFavorite,
        getOrders,
        createDemoOrder,
        updateDemoOrderStatus,
        getProduct
    };

    document.addEventListener('DOMContentLoaded', async () => {
    await window.productosListos;
    await window.carritoListo;
        document.querySelectorAll('.header-actions a[aria-label="Carrito"]').forEach((link) => {
            link.href = 'carrito.html';
            link.classList.add('carrito-header-link');
            link.innerHTML = '<i class="bi bi-cart3"></i><span class="carrito-header-contador" aria-live="polite"></span>';
            const actualizarContador = () => {
                const count = getCart().reduce((sum, line) => sum + line.quantity, 0);
                const badge = link.querySelector('.carrito-header-contador');
                badge.textContent = count > 0 ? String(count) : '';
                badge.hidden = count === 0;
                link.setAttribute('aria-label', count ? `Carrito, ${count} artículos` : 'Carrito');
            };
            actualizarContador();
            window.addEventListener('tienda:actualizada', actualizarContador);
        });

        const notify = (text, error = false) => {
            let region = document.getElementById('tienda-notificacion');
            if (!region) {
                region = document.createElement('div');
                region.id = 'tienda-notificacion';
                region.className = 'tienda-notificacion';
                region.setAttribute('role', 'status');
                region.setAttribute('aria-live', 'polite');
                document.body.append(region);
            }
            region.textContent = text;
            region.classList.toggle('error', error);
            region.hidden = false;
            window.clearTimeout(region.hideTimer);
            region.hideTimer = window.setTimeout(() => { region.hidden = true; }, 3500);
        };

        window.addEventListener('tienda:storage-error', (event) => {
            notify(event.detail?.message || 'Ocurrió un error al leer datos de demostración.', true);
        });

        document.addEventListener('click', async (event) => {
            const favorite = event.target.closest('[data-toggle-favorite]');
            if (favorite) {
                const productId = Number(favorite.dataset.productId);
                if (!await toggleFavorite(productId)) {
                    notify('No se pudieron actualizar los favoritos.', true);
                    return;
                }
                const active = isFavorite(productId);
                favorite.setAttribute('aria-pressed', String(active));
                favorite.setAttribute('aria-label', active ? 'Quitar de favoritos' : 'Agregar a favoritos');
                favorite.classList.toggle('is-favorite', active);
                const icon = favorite.querySelector('i');
                if (icon) icon.className = active ? 'bi bi-heart-fill' : 'bi bi-heart';
                window.dispatchEvent(new CustomEvent('favoritos:actualizados'));
                notify(active ? 'Producto agregado a favoritos.' : 'Producto quitado de favoritos.');
                return;
            }

            const addButton = event.target.closest('[data-add-cart]');
            if (!addButton) return;
            const quantityInput = addButton.dataset.quantityInput
                ? document.getElementById(addButton.dataset.quantityInput)
                : null;
            const quantity = quantityInput ? Number(quantityInput.value) : Number(addButton.dataset.quantity || 1);
            if (!Number.isInteger(quantity) || quantity < 1 || quantity > 99) {
                notify('La cantidad debe ser un número entero entre 1 y 99.', true);
                return;
            }
            if (!await addToCart(addButton.dataset.productId, quantity)) {
                notify('No se pudo agregar el producto al carrito.', true);
                return;
            }
            notify('Producto agregado al carrito de demostración.');
        });
    });
})();

// VERIFICAR SESIÓN DEL USUARIO
document.addEventListener('DOMContentLoaded', async () => {
    try {
        const respuesta = await fetch(
            'php/usuarios.php?accion=sesion',
            {
                credentials: 'same-origin',
                cache: 'no-store'
            }
        );

        const resultado = await respuesta.json();

        if (!resultado.ok || !resultado.autenticado) return;

        const usuario = resultado.usuario;

        const enlaceCuenta = document.querySelector(
            '.header-actions a[aria-label="Mi cuenta"]'
        );

        if (enlaceCuenta) {
            enlaceCuenta.href = 'perfil.html';
            enlaceCuenta.title = `Mi cuenta: ${usuario.nombre}`;

            const icono = enlaceCuenta.querySelector('i');

            if (icono) {
                icono.className = 'bi bi-person-check-fill';
            }
        }

        // Evitar mostrar el login si ya existe una sesión
        const pagina = window.location.pathname.split('/').pop();

        if (pagina === 'login.html' || pagina === 'registro.html') {
            window.location.replace('perfil.html');
        }

    } catch (error) {
        console.error('Error al verificar la sesión:', error);
    }
});