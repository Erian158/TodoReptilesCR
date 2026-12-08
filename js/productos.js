window.productos = [];

const cargarProductos = async () => {
  try {
    const respuesta = await fetch('php/productos.php');

    if (!respuesta.ok) {
      throw new Error('Error al consultar los productos');
    }

    const datos = await respuesta.json();

    if (!Array.isArray(datos)) {
      throw new Error('Formato de productos incorrecto');
    }

    window.productos = datos;

    return window.productos;

  } catch (error) {
    console.error('Error al cargar los productos:', error);
    window.productos = [];
    return window.productos;
  }
};

window.productosListos = cargarProductos();
