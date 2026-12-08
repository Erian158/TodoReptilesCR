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
$datos = json_decode(file_get_contents("php://input"), true) ?? [];

try {

    // Obtener o crear el carrito del usuario
    $consulta = $conexion->prepare(
        "INSERT INTO carrito (id_usuario)
         VALUES (?)
         ON DUPLICATE KEY UPDATE id_usuario = VALUES(id_usuario)"
    );

    $consulta->execute([$idUsuario]);

    $consulta = $conexion->prepare(
        "SELECT id_carrito FROM carrito WHERE id_usuario = ?"
    );

    $consulta->execute([$idUsuario]);
    $idCarrito = $consulta->fetchColumn();

    // LISTAR PRODUCTOS
    if ($accion === "listar" && $metodo === "GET") {

        $consulta = $conexion->prepare(
            "SELECT d.id_producto AS productId,
                    d.cantidad AS quantity
             FROM detalle_carrito d
             INNER JOIN productos p
                ON d.id_producto = p.id_producto
             WHERE d.id_carrito = ?
               AND p.activo = 1"
        );

        $consulta->execute([$idCarrito]);
        $carrito = $consulta->fetchAll();

        foreach ($carrito as &$linea) {
            $linea["productId"] = (int) $linea["productId"];
            $linea["quantity"] = (int) $linea["quantity"];
        }

        unset($linea);

        responder([
            "ok" => true,
            "carrito" => $carrito
        ]);
    }

    if ($metodo !== "POST") {
        responder(["ok" => false], 405);
    }

    // VACIAR CARRITO
    if ($accion === "vaciar") {

        $consulta = $conexion->prepare(
            "DELETE FROM detalle_carrito
             WHERE id_carrito = ?"
        );

        $consulta->execute([$idCarrito]);

        responder([
            "ok" => true,
            "mensaje" => "Carrito vaciado."
        ]);
    }

    $idProducto = filter_var(
        $datos["id_producto"] ?? null,
        FILTER_VALIDATE_INT
    );

    if (!$idProducto || $idProducto < 1) {
        responder([
            "ok" => false,
            "mensaje" => "Producto inválido."
        ], 400);
    }

    // ELIMINAR PRODUCTO
    if ($accion === "eliminar") {

        $consulta = $conexion->prepare(
            "DELETE FROM detalle_carrito
             WHERE id_carrito = ?
               AND id_producto = ?"
        );

        $consulta->execute([$idCarrito, $idProducto]);

        responder([
            "ok" => true,
            "mensaje" => "Producto eliminado."
        ]);
    }

    // AGREGAR O ACTUALIZAR CANTIDAD
    if (in_array($accion, ["agregar", "actualizar"], true)) {

        $cantidad = filter_var(
            $datos["cantidad"] ?? null,
            FILTER_VALIDATE_INT
        );

        if (!$cantidad || $cantidad < 1 || $cantidad > 99) {
            responder([
                "ok" => false,
                "mensaje" => "Cantidad inválida."
            ], 400);
        }

        $conexion->beginTransaction();

        // Bloquear el carrito durante la modificación
        $consulta = $conexion->prepare(
            "SELECT id_carrito FROM carrito
             WHERE id_carrito = ? FOR UPDATE"
        );

        $consulta->execute([$idCarrito]);

        // Consultar existencias
        $consulta = $conexion->prepare(
            "SELECT stock FROM productos
             WHERE id_producto = ? AND activo = 1"
        );

        $consulta->execute([$idProducto]);
        $stock = $consulta->fetchColumn();

        if ($stock === false) {
            $conexion->rollBack();

            responder([
                "ok" => false,
                "mensaje" => "Producto no disponible."
            ], 404);
        }

        if ($accion === "agregar") {

            $consulta = $conexion->prepare(
                "SELECT cantidad FROM detalle_carrito
                 WHERE id_carrito = ?
                   AND id_producto = ?"
            );

            $consulta->execute([$idCarrito, $idProducto]);

            $cantidadActual = (int) $consulta->fetchColumn();
            $cantidad += $cantidadActual;
        }

        if ($cantidad > $stock || $cantidad > 99) {
            $conexion->rollBack();

            responder([
                "ok" => false,
                "mensaje" => "No hay suficientes existencias."
            ], 400);
        }

        $consulta = $conexion->prepare(
            "INSERT INTO detalle_carrito
             (id_carrito, id_producto, cantidad)
             VALUES (?, ?, ?)
             ON DUPLICATE KEY UPDATE
             cantidad = VALUES(cantidad)"
        );

        $consulta->execute([
            $idCarrito,
            $idProducto,
            $cantidad
        ]);

        $conexion->commit();

        responder([
            "ok" => true,
            "mensaje" => "Carrito actualizado."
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
}
