<?php
session_start();
require_once "conexion.php";

header("Content-Type: application/json; charset=utf-8");

function responder($datos, $codigo = 200) {
    http_response_code($codigo);
    echo json_encode($datos, JSON_UNESCAPED_UNICODE);
    exit;
}

if (!isset($_SESSION["id_usuario"])) {
    responder([
        "ok" => false,
        "mensaje" => "Debes iniciar sesión."
    ], 401);
}

$idUsuario = $_SESSION["id_usuario"];
$accion = $_GET["accion"] ?? "listar";
$metodo = $_SERVER["REQUEST_METHOD"];

try {

    // CREAR PEDIDO
    if ($accion === "crear" && $metodo === "POST") {

        $conexion->beginTransaction();

        $consulta = $conexion->prepare(
            "SELECT id_carrito FROM carrito
             WHERE id_usuario = ? FOR UPDATE"
        );

        $consulta->execute([$idUsuario]);
        $idCarrito = $consulta->fetchColumn();

        if (!$idCarrito) {
            throw new RuntimeException("El carrito está vacío.");
        }

        $consulta = $conexion->prepare(
            "SELECT d.id_producto, d.cantidad,
                    p.nombre, p.precio, p.stock, p.activo
             FROM detalle_carrito d
             INNER JOIN productos p
                ON d.id_producto = p.id_producto
             WHERE d.id_carrito = ?
             ORDER BY d.id_producto
             FOR UPDATE"
        );

        $consulta->execute([$idCarrito]);
        $productos = $consulta->fetchAll();

        if (!$productos) {
            throw new RuntimeException("El carrito está vacío.");
        }

        $total = 0;

        foreach ($productos as $producto) {

            if (!$producto["activo"]) {
                throw new RuntimeException(
                    "Producto no disponible: " . $producto["nombre"]
                );
            }

            if ($producto["cantidad"] < 1 ||
                $producto["cantidad"] > $producto["stock"]) {

                throw new RuntimeException(
                    "Existencias insuficientes: " . $producto["nombre"]
                );
            }

            $total += $producto["precio"] * $producto["cantidad"];
        }

        // Registrar encabezado del pedido
        $consulta = $conexion->prepare(
            "INSERT INTO pedidos
             (id_usuario, total, estado)
             VALUES (?, ?, 'Pendiente')"
        );

        $consulta->execute([
            $idUsuario,
            round($total, 2)
        ]);

        $idPedido = $conexion->lastInsertId();

        // Preparar detalle del pedido
        $insertarDetalle = $conexion->prepare(
            "INSERT INTO detalle_pedido
             (id_pedido, id_producto, cantidad, precio_unitario)
             VALUES (?, ?, ?, ?)"
        );

        // Preparar descuento de inventario
        $actualizarStock = $conexion->prepare(
            "UPDATE productos
             SET stock = stock - ?
             WHERE id_producto = ?
               AND stock >= ?"
        );

        foreach ($productos as $producto) {

            $insertarDetalle->execute([
                $idPedido,
                $producto["id_producto"],
                $producto["cantidad"],
                $producto["precio"]
            ]);

            $actualizarStock->execute([
                $producto["cantidad"],
                $producto["id_producto"],
                $producto["cantidad"]
            ]);

            if ($actualizarStock->rowCount() !== 1) {
                throw new RuntimeException(
                    "No se pudo actualizar el inventario."
                );
            }
        }

        // Vaciar carrito después de registrar el pedido
        $consulta = $conexion->prepare(
            "DELETE FROM detalle_carrito
             WHERE id_carrito = ?"
        );

        $consulta->execute([$idCarrito]);

        $conexion->commit();

        responder([
            "ok" => true,
            "mensaje" => "Pedido registrado correctamente.",
            "id_pedido" => (int) $idPedido
        ]);
    }

    // LISTAR PEDIDOS DEL USUARIO
    if ($accion === "listar" && $metodo === "GET") {

        $consulta = $conexion->prepare(
            "SELECT id_pedido, fecha, total, estado
             FROM pedidos
             WHERE id_usuario = ?
             ORDER BY fecha DESC, id_pedido DESC"
        );

        $consulta->execute([$idUsuario]);
        $pedidos = $consulta->fetchAll();

        $consultaDetalle = $conexion->prepare(
            "SELECT d.id_producto, d.cantidad,
                    d.precio_unitario, p.nombre, p.imagen
             FROM detalle_pedido d
             INNER JOIN productos p
                ON d.id_producto = p.id_producto
             WHERE d.id_pedido = ?"
        );

        $resultado = [];

        foreach ($pedidos as $pedido) {

            $consultaDetalle->execute([
                $pedido["id_pedido"]
            ]);

            $detalles = $consultaDetalle->fetchAll();
            $items = [];

            foreach ($detalles as $detalle) {

                $items[] = [
                    "productId" => (int) $detalle["id_producto"],
                    "name" => $detalle["nombre"],
                    "image" => $detalle["imagen"],
                    "quantity" => (int) $detalle["cantidad"],
                    "unitPrice" => (float) $detalle["precio_unitario"],
                    "subtotal" => (float) $detalle["precio_unitario"]
                                  * (int) $detalle["cantidad"]
                ];
            }

            $resultado[] = [
                "id" => (string) $pedido["id_pedido"],
                "createdAt" => str_replace(" ", "T", $pedido["fecha"]),
                "status" => $pedido["estado"],
                "total" => (float) $pedido["total"],
                "items" => $items
            ];
        }

        responder([
            "ok" => true,
            "pedidos" => $resultado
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
        "mensaje" => "Error interno del servidor."
    ], 500);

} catch (RuntimeException $e) {

    if ($conexion->inTransaction()) {
        $conexion->rollBack();
    }

    responder([
        "ok" => false,
        "mensaje" => $e->getMessage()
    ], 400);
}
