(() => {

    const $ = id => document.getElementById(id);

    let productos = [];
    let categorias = [];
    let pedidos = [];

    const transiciones = {
        'Pendiente': ['Procesando', 'Cancelado'],
        'Procesando': ['Enviado', 'Cancelado'],
        'Enviado': ['Entregado'],
        'Entregado': [],
        'Cancelado': []
    };

    const formatPrice = amount =>
        new Intl.NumberFormat('es-CR', {
            maximumFractionDigits: 2
        }).format(amount);

    // COMUNICACIÓN CON PHP

    const solicitar = async (accion, datos = null) => {

        const opciones = {
            method: datos === null ? 'GET' : 'POST',
            credentials: 'same-origin',
            cache: 'no-store',
            headers: {
                'Content-Type': 'application/json'
            }
        };

        if (datos !== null) {
            opciones.body = JSON.stringify(datos);
        }

        const respuesta = await fetch(
            `php/administracion.php?accion=${accion}`,
            opciones
        );

        if (respuesta.status === 401) {
            window.location.replace('login.html');
            throw new Error('Debes iniciar sesión.');
        }

        if (respuesta.status === 403) {
            window.location.replace('perfil.html');
            throw new Error('No tienes permisos de administrador.');
        }

        const resultado = await respuesta.json();

        if (!respuesta.ok || !resultado.ok) {
            throw new Error(
                resultado.mensaje || 'No se pudo completar la operación.'
            );
        }

        return resultado;
    };

    const mostrarMensaje = (texto, error = false) => {

        const mensaje = $('admin-mensaje');

        mensaje.className = texto
            ? `alert ${error ? 'alert-danger' : 'alert-success'}`
            : '';

        mensaje.textContent = texto;
    };

    const addCell = (row, value) => {

        const cell = document.createElement('td');

        if (value instanceof Node) {
            cell.append(value);
        } else {
            cell.textContent = value ?? '';
        }

        row.append(cell);
    };

    const crearBoton = (texto, accion) => {

        const boton = document.createElement('button');

        boton.type = 'button';
        boton.className = 'btn btn-outline-success btn-sm';
        boton.textContent = texto;
        boton.addEventListener('click', accion);

        return boton;
    };

    // RESUMEN ADMINISTRATIVO

    const cargarResumen = async () => {

        const resultado = await solicitar('resumen');

        $('admin-productos-total').textContent = resultado.productos;
        $('admin-pedidos-total').textContent = resultado.pedidos;

        $('admin-ventas-total').textContent =
            `₡${formatPrice(resultado.ventas)}`;

        $('admin-stock-total').textContent = resultado.inventario;
    };

    // GESTIÓN DE PEDIDOS

    const renderPedidos = () => {

        const body = $('admin-tabla-pedidos');

        const busqueda = $('admin-busqueda-pedidos')
            .value.trim().toLowerCase();

        const estado = $('admin-filtro-estado').value;

        const filtrados = pedidos.filter(pedido => {

            const texto = `${pedido.id_pedido} ${pedido.cliente} ${pedido.correo}`
                .toLowerCase();

            return texto.includes(busqueda)
                && (!estado || pedido.estado === estado);
        });

        body.replaceChildren();

        $('admin-pedidos-vacios').hidden =
            filtrados.length > 0;

        filtrados.forEach(pedido => {

            const row = document.createElement('tr');

            addCell(row, `#${pedido.id_pedido}`);
            addCell(row, pedido.cliente);

            const fecha = new Date(
                pedido.fecha.replace(' ', 'T')
            );

            addCell(
                row,
                Number.isNaN(fecha.getTime())
                    ? pedido.fecha
                    : new Intl.DateTimeFormat('es-CR', {
                        dateStyle: 'medium'
                    }).format(fecha)
            );

            addCell(row, pedido.articulos);
            addCell(row, `₡${formatPrice(pedido.total)}`);

            const select = document.createElement('select');

            select.className = 'admin-estado-select';

            const opciones = [
                pedido.estado,
                ...(transiciones[pedido.estado] || [])
            ];

            opciones.forEach(estado => {
                select.add(new Option(estado, estado));
            });

            select.value = pedido.estado;
            select.disabled = opciones.length === 1;

            select.addEventListener('change', async () => {

                const nuevoEstado = select.value;

                if (!confirm(
                    `¿Cambiar el pedido #${pedido.id_pedido} a ${nuevoEstado}?`
                )) {
                    select.value = pedido.estado;
                    return;
                }

                select.disabled = true;

                try {

                    await solicitar('actualizar_pedido', {
                        id_pedido: Number(pedido.id_pedido),
                        estado: nuevoEstado
                    });

                    await cargarTodo();

                    mostrarMensaje(
                        'Estado del pedido actualizado correctamente.'
                    );

                } catch (error) {

                    select.value = pedido.estado;
                    select.disabled = false;

                    mostrarMensaje(error.message, true);
                }
            });

            addCell(row, select);

            body.append(row);
        });
    };

    // GESTIÓN DE PRODUCTOS

    const renderProductos = () => {

        const body = $('admin-tabla-inventario');

        const busqueda = $('admin-busqueda-inventario')
            .value.trim().toLowerCase();

        const filtrados = productos.filter(producto => {

            const texto =
                `${producto.nombre} ${producto.marca} ${producto.categoria}`
                    .toLowerCase();

            return texto.includes(busqueda);
        });

        body.replaceChildren();

        $('admin-inventario-vacios').hidden =
            filtrados.length > 0;

        filtrados.forEach(producto => {

            const row = document.createElement('tr');

            addCell(row, producto.nombre);
            addCell(row, producto.marca);
            addCell(row, producto.categoria);
            addCell(row, `₡${formatPrice(producto.precio)}`);
            addCell(row, producto.stock);

            const estado = document.createElement('span');

            estado.className = Number(producto.activo)
                ? 'badge text-bg-success'
                : 'badge text-bg-secondary';

            estado.textContent = Number(producto.activo)
                ? 'Activo'
                : 'Inactivo';

            addCell(row, estado);

            addCell(
                row,
                crearBoton('Editar', () => abrirProducto(producto))
            );

            body.append(row);
        });
    };

    const abrirProducto = (producto = null) => {

        $('admin-form-producto').reset();
        $('producto-mensaje').textContent = '';

        const select = $('producto-categoria');

        select.replaceChildren();

        categorias.forEach(categoria => {

            const nombre = Number(categoria.activo)
                ? categoria.nombre
                : `${categoria.nombre} (Inactiva)`;

            select.add(
                new Option(nombre, categoria.id_categoria)
            );
        });

        $('producto-id').value = producto?.id_producto ?? '';
        $('producto-nombre').value = producto?.nombre ?? '';
        $('producto-marca').value = producto?.marca ?? '';
        $('producto-precio').value = producto?.precio ?? '';
        $('producto-stock').value = producto?.stock ?? 0;

        $('producto-descripcion').value =
            producto?.descripcion ?? '';

        $('producto-imagen').value =
            producto?.imagen ?? '';

        $('producto-activo').checked =
            producto ? Boolean(Number(producto.activo)) : true;

        $('producto-destacado').checked =
            producto ? Boolean(Number(producto.destacado)) : false;

        if (producto) {
            select.value = producto.id_categoria;
        }

        bootstrap.Modal.getOrCreateInstance(
            $('modal-producto')
        ).show();
    };

    const guardarProducto = async event => {

        event.preventDefault();

        const boton = event.target.querySelector(
            'button[type="submit"]'
        );

        boton.disabled = true;

        $('producto-mensaje').textContent = '';

        try {

            await solicitar('guardar_producto', {

                id_producto: Number($('producto-id').value),
                nombre: $('producto-nombre').value.trim(),
                marca: $('producto-marca').value.trim(),

                id_categoria: Number(
                    $('producto-categoria').value
                ),

                precio: Number($('producto-precio').value),
                stock: Number($('producto-stock').value),

                descripcion:
                    $('producto-descripcion').value.trim(),

                imagen: $('producto-imagen').value.trim(),

                activo: $('producto-activo').checked,
                destacado: $('producto-destacado').checked
            });

            bootstrap.Modal.getOrCreateInstance(
                $('modal-producto')
            ).hide();

            await cargarTodo();

            mostrarMensaje('Producto guardado correctamente.');

        } catch (error) {

            $('producto-mensaje').textContent = error.message;
            mostrarMensaje(error.message, true);

        } finally {

            boton.disabled = false;
        }
    };

    // GESTIÓN DE CATEGORÍAS

    const renderCategorias = () => {

        const body = $('admin-tabla-categorias');

        body.replaceChildren();

        categorias.forEach(categoria => {

            const row = document.createElement('tr');

            addCell(row, categoria.nombre);
            addCell(row, categoria.descripcion || 'Sin descripción');

            const estado = document.createElement('span');

            estado.className = Number(categoria.activo)
                ? 'badge text-bg-success'
                : 'badge text-bg-secondary';

            estado.textContent = Number(categoria.activo)
                ? 'Activa'
                : 'Inactiva';

            addCell(row, estado);

            addCell(
                row,
                crearBoton('Editar', () => abrirCategoria(categoria))
            );

            body.append(row);
        });
    };

    const abrirCategoria = (categoria = null) => {

        $('admin-form-categoria').reset();

        $('categoria-mensaje').textContent = '';

        $('categoria-id').value =
            categoria?.id_categoria ?? '';

        $('categoria-nombre').value =
            categoria?.nombre ?? '';

        $('categoria-descripcion').value =
            categoria?.descripcion ?? '';

        $('categoria-activo').checked =
            categoria ? Boolean(Number(categoria.activo)) : true;

        bootstrap.Modal.getOrCreateInstance(
            $('modal-categoria')
        ).show();
    };

    const guardarCategoria = async event => {

        event.preventDefault();

        const boton = event.target.querySelector(
            'button[type="submit"]'
        );

        boton.disabled = true;

        $('categoria-mensaje').textContent = '';

        try {

            await solicitar('guardar_categoria', {

                id_categoria: Number($('categoria-id').value),

                nombre: $('categoria-nombre').value.trim(),

                descripcion:
                    $('categoria-descripcion').value.trim(),

                activo: $('categoria-activo').checked
            });

            bootstrap.Modal.getOrCreateInstance(
                $('modal-categoria')
            ).hide();

            await cargarTodo();

            mostrarMensaje('Categoría guardada correctamente.');

        } catch (error) {

            $('categoria-mensaje').textContent = error.message;
            mostrarMensaje(error.message, true);

        } finally {

            boton.disabled = false;
        }
    };

    // CARGAR INFORMACIÓN DEL SERVIDOR

    const cargarTodo = async () => {

        const resultados = await Promise.all([
            solicitar('productos'),
            solicitar('categorias'),
            solicitar('pedidos'),
            cargarResumen()
        ]);

        productos = resultados[0].productos;
        categorias = resultados[1].categorias;
        pedidos = resultados[2].pedidos;

        renderProductos();
        renderCategorias();
        renderPedidos();
    };

    // INICIALIZACIÓN DEL PANEL

    document.addEventListener('DOMContentLoaded', async () => {

        try {

            await cargarResumen();

            $('admin-panel').hidden = false;

            $('admin-nuevo-producto').addEventListener(
                'click', () => abrirProducto()
            );

            $('admin-nueva-categoria').addEventListener(
                'click', () => abrirCategoria()
            );

            $('admin-form-producto').addEventListener(
                'submit', guardarProducto
            );

            $('admin-form-categoria').addEventListener(
                'submit', guardarCategoria
            );

            $('admin-busqueda-pedidos').addEventListener(
                'input', renderPedidos
            );

            $('admin-filtro-estado').addEventListener(
                'change', renderPedidos
            );

            $('admin-busqueda-inventario').addEventListener(
                'input', renderProductos
            );

            await cargarTodo();

        } catch (error) {

            console.error(error);

            if (!$('admin-panel').hidden) {
                mostrarMensaje(error.message, true);
            } else {
                alert(error.message);
            }
        }
    });

})();
