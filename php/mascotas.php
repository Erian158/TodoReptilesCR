<?php
session_start();
require_once "conexion.php";

header("Content-Type: application/json; charset=utf-8");

function responder($datos, $codigo = 200) {
    http_response_code($codigo);
    echo json_encode($datos, JSON_UNESCAPED_UNICODE);
    exit;
}

// Verificar que el usuario tenga una sesión activa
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

    // LISTAR MASCOTAS
    if ($accion === "listar" && $metodo === "GET") {

        $consulta = $conexion->prepare(
            "SELECT id_mascota AS id, nombre, tipo,
                    especie, edad, habitat, observaciones
             FROM mascotas
             WHERE id_usuario = ?
             ORDER BY id_mascota DESC"
        );

        $consulta->execute([$idUsuario]);
        $mascotas = $consulta->fetchAll();

        foreach ($mascotas as &$mascota) {
            $mascota["id"] = (string) $mascota["id"];
            $mascota["edad"] = $mascota["edad"] ?? "";
            $mascota["habitat"] = $mascota["habitat"] ?? "";
            $mascota["observaciones"] = $mascota["observaciones"] ?? "";
        }

        unset($mascota);

        responder([
            "ok" => true,
            "mascotas" => $mascotas
        ]);
    }

    // REGISTRAR O ACTUALIZAR MASCOTA
    if (
        in_array($accion, ["crear", "actualizar"], true)
        && $metodo === "POST"
    ) {

        $nombre = trim($datos["nombre"] ?? "");
        $tipo = $datos["tipo"] ?? "";
        $especie = trim($datos["especie"] ?? "");
        $edad = trim($datos["edad"] ?? "");
        $habitat = trim($datos["habitat"] ?? "");
        $observaciones = trim($datos["observaciones"] ?? "");

        $tiposValidos = ["reptil", "perro", "gato", "otro"];

        if (
            $nombre === "" ||
            mb_strlen($nombre) > 50 ||
            $especie === "" ||
            mb_strlen($especie) > 60 ||
            !in_array($tipo, $tiposValidos, true) ||
            mb_strlen($edad) > 30 ||
            mb_strlen($habitat) > 100 ||
            mb_strlen($observaciones) > 500
        ) {
            responder([
                "ok" => false,
                "mensaje" => "Revisa los datos de la mascota."
            ], 400);
        }

        // CREAR
        if ($accion === "crear") {

            $consulta = $conexion->prepare(
                "INSERT INTO mascotas
                (id_usuario, nombre, tipo, especie,
                 edad, habitat, observaciones)
                VALUES (?, ?, ?, ?, ?, ?, ?)"
            );

            $consulta->execute([
                $idUsuario,
                $nombre,
                $tipo,
                $especie,
                $edad,
                $habitat,
                $observaciones
            ]);

            responder([
                "ok" => true,
                "mensaje" => "Mascota registrada correctamente."
            ], 201);
        }

        // ACTUALIZAR
        $id = (int) ($datos["id"] ?? 0);

        $consulta = $conexion->prepare(
            "SELECT id_mascota FROM mascotas
             WHERE id_mascota = ? AND id_usuario = ?"
        );

        $consulta->execute([$id, $idUsuario]);

        if (!$consulta->fetch()) {
            responder([
                "ok" => false,
                "mensaje" => "Mascota no encontrada."
            ], 404);
        }

        $consulta = $conexion->prepare(
            "UPDATE mascotas
             SET nombre = ?, tipo = ?, especie = ?,
                 edad = ?, habitat = ?, observaciones = ?
             WHERE id_mascota = ? AND id_usuario = ?"
        );

        $consulta->execute([
            $nombre,
            $tipo,
            $especie,
            $edad,
            $habitat,
            $observaciones,
            $id,
            $idUsuario
        ]);

        responder([
            "ok" => true,
            "mensaje" => "Mascota actualizada correctamente."
        ]);
    }

    // ELIMINAR MASCOTA
    if ($accion === "eliminar" && $metodo === "POST") {

        $id = (int) ($datos["id"] ?? 0);

        $consulta = $conexion->prepare(
            "DELETE FROM mascotas
             WHERE id_mascota = ? AND id_usuario = ?"
        );

        $consulta->execute([$id, $idUsuario]);

        if ($consulta->rowCount() === 0) {
            responder([
                "ok" => false,
                "mensaje" => "Mascota no encontrada."
            ], 404);
        }

        responder([
            "ok" => true,
            "mensaje" => "Mascota eliminada correctamente."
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
