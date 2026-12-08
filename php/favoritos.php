<?php
session_start();
require_once "conexion.php";

header("Content-Type: application/json; charset=utf-8");

function responder($datos, $codigo = 200) {
    http_response_code($codigo);
    echo json_encode($datos, JSON_UNESCAPED_UNICODE);
    exit;
}

// Verificar sesión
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

    // LISTAR FAVORITOS
    if ($accion === "listar" && $metodo === "GET") {

        $consulta = $conexion->prepare(
            "SELECT id_producto
             FROM favoritos
             WHERE id_usuario = ?"
        );

        $consulta->execute([$idUsuario]);

        $favoritos = array_map(
            "intval",
            $consulta->fetchAll(PDO::FETCH_COLUMN)
        );

        responder([
            "ok" => true,
            "favoritos" => $favoritos
        ]);
    }

    // AGREGAR O ELIMINAR FAVORITO
    if (
        in_array($accion, ["agregar", "eliminar"], true)
        && $metodo === "POST"
    ) {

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

        // AGREGAR FAVORITO
        if ($accion === "agregar") {

            $consulta = $conexion->prepare(
                "SELECT id_producto FROM productos
                 WHERE id_producto = ? AND activo = 1"
            );

            $consulta->execute([$idProducto]);

            if (!$consulta->fetch()) {
                responder([
                    "ok" => false,
                    "mensaje" => "Producto no encontrado."
                ], 404);
            }

            $consulta = $conexion->prepare(
                "INSERT INTO favoritos
                 (id_usuario, id_producto)
                 VALUES (?, ?)
                 ON DUPLICATE KEY UPDATE
                 id_producto = VALUES(id_producto)"
            );

            $consulta->execute([
                $idUsuario,
                $idProducto
            ]);

            responder([
                "ok" => true,
                "mensaje" => "Producto agregado a favoritos."
            ]);
        }

        // ELIMINAR FAVORITO
        $consulta = $conexion->prepare(
            "DELETE FROM favoritos
             WHERE id_usuario = ? AND id_producto = ?"
        );

        $consulta->execute([
            $idUsuario,
            $idProducto
        ]);

        responder([
            "ok" => true,
            "mensaje" => "Producto eliminado de favoritos."
        ]);
    }

    responder([
        "ok" => false,
        "mensaje" => "Acción no válida."
    ], 400);

} catch (PDOException $e) {

    error_log($e->getMessage());

    responder([
        "ok" => false,
        "mensaje" => "Error interno del servidor."
    ], 500);
}
