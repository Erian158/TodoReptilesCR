<?php
session_start();
require_once "conexion.php";

header("Content-Type: application/json; charset=utf-8");

function responder($datos, $codigo = 200) {
    http_response_code($codigo);
    echo json_encode($datos, JSON_UNESCAPED_UNICODE);
    exit;
}

// VERIFICAR AUTENTICACIÓN
if (!isset($_SESSION["id_usuario"])) {
    responder([
        "ok" => false,
        "mensaje" => "Debes iniciar sesión."
    ], 401);
}

// VERIFICAR PERMISOS EN LA BASE DE DATOS
$consulta = $conexion->prepare(
    "SELECT rol FROM usuarios WHERE id_usuario = ?"
);

$consulta->execute([$_SESSION["id_usuario"]]);

if ($consulta->fetchColumn() !== "admin") {
    responder([
        "ok" => false,
        "mensaje" => "No tienes permisos de administrador."
    ], 403);
}

$accion = $_GET["accion"] ?? "resumen";
$metodo = $_SERVER["REQUEST_METHOD"];

$datos = json_decode(
    file_get_contents("php://input"), true
) ?? [];

try {

    // RESUMEN ADMINISTRATIVO
    if ($accion === "resumen" && $metodo === "GET") {

        $productos = $conexion->query(
            "SELECT COUNT(*) FROM productos WHERE activo = 1"
        )->fetchColumn();

        $pedidos = $conexion->query(
            "SELECT COUNT(*) FROM pedidos"
        )->fetchColumn();

        $ventas = $conexion->query(
            "SELECT COALESCE(SUM(total), 0)
             FROM pedidos WHERE estado = 'Entregado'"
        )->fetchColumn();

        $inventario = $conexion->query(
            "SELECT COALESCE(SUM(stock), 0)
             FROM productos WHERE activo = 1"
        )->fetchColumn();

        responder([
            "ok" => true,
            "productos" => (int) $productos,
            "pedidos" => (int) $pedidos,
            "ventas" => (float) $ventas,
            "inventario" => (int) $inventario
        ]);
    }

    // LISTAR PRODUCTOS
    if ($accion === "productos" && $metodo === "GET") {

        $consulta = $conexion->query(
            "SELECT p.*, c.nombre AS categoria
             FROM productos p
             INNER JOIN categorias c
                ON p.id_categoria = c.id_categoria
             ORDER BY p.id_producto"
        );

        responder([
            "ok" => true,
            "productos" => $consulta->fetchAll()
        ]);
    }

    // CREAR O ACTUALIZAR PRODUCTOS
    if ($accion === "guardar_producto" && $metodo === "POST") {

        $id = (int) ($datos["id_producto"] ?? 0);
        $nombre = trim($datos["nombre"] ?? "");
        $marca = trim($datos["marca"] ?? "");
        $descripcion = trim($datos["descripcion"] ?? "");
        $categoria = (int) ($datos["id_categoria"] ?? 0);
        $imagen = trim($datos["imagen"] ?? "");

        $precio = filter_var(
            $datos["precio"] ?? null,
            FILTER_VALIDATE_FLOAT
        );

        $stock = filter_var(
            $datos["stock"] ?? null,
            FILTER_VALIDATE_INT
        );

        $activo = !empty($datos["activo"]) ? 1 : 0;
        $destacado = !empty($datos["destacado"]) ? 1 : 0;

        if (
            $nombre === "" ||
            $marca === "" ||
            $categoria < 1 ||
            $precio === false ||
            $precio <= 0 ||
            $stock === false ||
            $stock < 0 ||
            $imagen === ""
        ) {
            responder([
                "ok" => false,
                "mensaje" => "Completa correctamente los datos del producto."
            ], 400);
        }

        if (!preg_match(
            '~^assets/productos/[a-zA-Z0-9_.-]+\.(jpg|jpeg|png|webp)$~i',
            $imagen
        )) {
            responder([
                "ok" => false,
                "mensaje" => "La imagen debe estar en assets/productos/."
            ], 400);
        }

        $consulta = $conexion->prepare(
            "SELECT id_categoria FROM categorias
             WHERE id_categoria = ?"
        );

        $consulta->execute([$categoria]);

        if (!$consulta->fetchColumn()) {
            responder([
                "ok" => false,
                "mensaje" => "La categoría no existe."
            ], 400);
        }

        $valores = [
            $nombre,
            $marca,
            $descripcion,
            $categoria,
            $precio,
            $stock,
            $imagen,
            $activo,
            $destacado
        ];

        if ($id > 0) {

            $consulta = $conexion->prepare(
                "UPDATE productos SET
                    nombre = ?,
                    marca = ?,
                    descripcion = ?,
                    id_categoria = ?,
                    precio = ?,
                    stock = ?,
                    imagen = ?,
                    activo = ?,
                    destacado = ?
                 WHERE id_producto = ?"
            );

            $valores[] = $id;

        } else {

            $consulta = $conexion->prepare(
                "INSERT INTO productos
                 (nombre, marca, descripcion, id_categoria,
                  precio, stock, imagen, activo, destacado)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)"
            );
        }

        $consulta->execute($valores);

        responder([
            "ok" => true,
            "mensaje" => "Producto guardado correctamente."
        ]);
    }

    // LISTAR CATEGORÍAS
    if ($accion === "categorias" && $metodo === "GET") {

        $consulta = $conexion->query(
            "SELECT * FROM categorias ORDER BY nombre"
        );

        responder([
            "ok" => true,
            "categorias" => $consulta->fetchAll()
        ]);
    }

    // CREAR O ACTUALIZAR CATEGORÍAS
    if ($accion === "guardar_categoria" && $metodo === "POST") {

        $id = (int) ($datos["id_categoria"] ?? 0);
        $nombre = trim($datos["nombre"] ?? "");
        $descripcion = trim($datos["descripcion"] ?? "");
        $activo = !empty($datos["activo"]) ? 1 : 0;

        if ($nombre === "") {
            responder([
                "ok" => false,
                "mensaje" => "El nombre es obligatorio."
            ], 400);
        }

        if ($id > 0) {

            $consulta = $conexion->prepare(
                "UPDATE categorias
                 SET nombre = ?, descripcion = ?, activo = ?
                 WHERE id_categoria = ?"
            );

            $consulta->execute([
                $nombre, $descripcion, $activo, $id
            ]);

        } else {

            $consulta = $conexion->prepare(
                "INSERT INTO categorias
                 (nombre, descripcion, activo)
                 VALUES (?, ?, ?)"
            );

            $consulta->execute([
                $nombre, $descripcion, $activo
            ]);
        }

        responder([
            "ok" => true,
            "mensaje" => "Categoría guardada correctamente."
        ]);
    }

    // LISTAR TODOS LOS PEDIDOS
    if ($accion === "pedidos" && $metodo === "GET") {

        $consulta = $conexion->query(
            "SELECT p.id_pedido, p.fecha, p.total, p.estado,
                    u.nombre AS cliente,
                    u.correo,
                    (
                        SELECT COALESCE(SUM(d.cantidad), 0)
                        FROM detalle_pedido d
                        WHERE d.id_pedido = p.id_pedido
                    ) AS articulos
             FROM pedidos p
             INNER JOIN usuarios u
                ON p.id_usuario = u.id_usuario
             ORDER BY p.fecha DESC, p.id_pedido DESC"
        );

        responder([
            "ok" => true,
            "pedidos" => $consulta->fetchAll()
        ]);
    }

    // ACTUALIZAR ESTADO DEL PEDIDO
    if ($accion === "actualizar_pedido" && $metodo === "POST") {

        $id = (int) ($datos["id_pedido"] ?? 0);
        $estado = $datos["estado"] ?? "";

        $transiciones = [
            "Pendiente" => ["Procesando", "Cancelado"],
            "Procesando" => ["Enviado", "Cancelado"],
            "Enviado" => ["Entregado"],
            "Entregado" => [],
            "Cancelado" => []
        ];

        $conexion->beginTransaction();

        $consulta = $conexion->prepare(
            "SELECT estado FROM pedidos
             WHERE id_pedido = ? FOR UPDATE"
        );

        $consulta->execute([$id]);
        $estadoActual = $consulta->fetchColumn();

        if (!$estadoActual) {
            $conexion->rollBack();

            responder([
                "ok" => false,
                "mensaje" => "El pedido no existe."
            ], 404);
        }

        if ($estado === $estadoActual) {
            $conexion->commit();

            responder(["ok" => true]);
        }

        if (!in_array(
            $estado,
            $transiciones[$estadoActual] ?? [],
            true
        )) {
            $conexion->rollBack();

            responder([
                "ok" => false,
                "mensaje" => "El cambio de estado no está permitido."
            ], 400);
        }

        // DEVOLVER INVENTARIO SI SE CANCELA
        if ($estado === "Cancelado") {

            $consulta = $conexion->prepare(
                "SELECT id_producto, cantidad
                 FROM detalle_pedido
                 WHERE id_pedido = ?
                 ORDER BY id_producto"
            );

            $consulta->execute([$id]);
            $detalles = $consulta->fetchAll();

            $actualizarStock = $conexion->prepare(
                "UPDATE productos
                 SET stock = stock + ?
                 WHERE id_producto = ?"
            );

            foreach ($detalles as $detalle) {

                $actualizarStock->execute([
                    $detalle["cantidad"],
                    $detalle["id_producto"]
                ]);
            }
        }

        $consulta = $conexion->prepare(
            "UPDATE pedidos SET estado = ?
             WHERE id_pedido = ?"
        );

        $consulta->execute([$estado, $id]);

        $conexion->commit();

        responder([
            "ok" => true,
            "mensaje" => "Estado actualizado correctamente."
        ]);
    }

    responder([
        "ok" => false,
        "mensaje" => "Acción no válida."
    ], 400);

} catch (PDOException $e) {

    if ($conexion->inTransaction()) {
        $conexion->rollBack();
    }

    error_log($e->getMessage());

    responder([
        "ok" => false,
        "mensaje" => "No se pudo completar la operación."
    ], 500);
}
