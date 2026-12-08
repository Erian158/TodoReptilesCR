const renderizarDestacados = async () => {
    await window.productosListos;

    const contenedor = document.getElementById('productos-destacados-grid');

    if (!contenedor) return;

    const destacados = window.productos
        .filter(producto => producto.destacado)
        .slice(0, 4);

    const formatearPrecio = (precio) => new Intl.NumberFormat('es-CR', {
        maximumFractionDigits: 0
    }).format(precio);

    if (!destacados.length) {
        contenedor.textContent = 'No hay productos destacados disponibles.';
        return;
    }

    contenedor.innerHTML = destacados.map(producto => `
        <div class="col-lg-3 col-md-6">
            <article class="producto-card">

                <a href="producto.html?id=${producto.id}" class="producto-imagen">
                    <img src="${producto.imagen}" alt="${producto.nombre}">
                </a>

                <div class="producto-info">

                    <a href="producto.html?id=${producto.id}"
                        class="text-decoration-none text-white">
                        <h3>${producto.nombre}</h3>
                    </a>

                    <p class="producto-precio">
                        ₡${formatearPrecio(producto.precio)}
                    </p>

                    <button type="button"
                        class="btn-agregar-carrito"
                        data-add-cart
                        data-product-id="${producto.id}">
                        <i class="bi bi-cart-plus"></i>
                        Agregar al carrito
                    </button>

                </div>
            </article>
        </div>
    `).join('');
};

document.addEventListener('DOMContentLoaded', renderizarDestacados);
