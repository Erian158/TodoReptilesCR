<?php

session_start();

require_once "conexion.php";

header("Content-Type: application/json; charset=utf-8");

function responder($datos, $codigo = 200) {
    http_response_code($codigo);
    echo json_encode($datos, JSON_UNESCAPED_UNICODE);
    exit;
}

$accion = $_GET["accion"] ?? "";
$metodo = $_SERVER["REQUEST_METHOD"];

$datos = json_decode(file_get_contents("php://input"), true) ?? [];

try {

    // REGISTRO DE USUARIOS
    if ($accion === "registro" && $metodo === "POST") {

        $nombre = trim($datos["nombre"] ?? "");
        $correo = trim($datos["email"] ?? "");
        $password = $datos["password"] ?? "";
        $confirmacion = $datos["confirmacion"] ?? "";

        if ($nombre === "" || mb_strlen($nombre) > 100) {
            responder([
                "ok" => false,
                "mensaje" => "Ingresa un nombre válido."
            ], 400);
        }

        if (!filter_var($correo, FILTER_VALIDATE_EMAIL)) {
            responder([
                "ok" => false,
                "mensaje" => "Correo electrónico inválido."
            ], 400);
        }

        if (strlen($password) < 8 || strlen($password) > 72) {
            responder([
                "ok" => false,
                "mensaje" => "La contraseña debe tener entre 8 y 72 bytes."
            ], 400);
        }

        if ($password !== $confirmacion) {
            responder([
                "ok" => false,
                "mensaje" => "Las contraseñas no coinciden."
            ], 400);
        }

        $consulta = $conexion->prepare(
            "SELECT id_usuario FROM usuarios WHERE correo = ?"
        );

        $consulta->execute([$correo]);

        if ($consulta->fetch()) {
            responder([
                "ok" => false,
                "mensaje" => "Este correo ya está registrado."
            ], 409);
        }

        $hash = password_hash($password, PASSWORD_DEFAULT);

        $consulta = $conexion->prepare(
            "INSERT INTO usuarios
            (nombre, correo, contrasena_hash, rol)
            VALUES (?, ?, ?, 'cliente')"
        );

        $consulta->execute([$nombre, $correo, $hash]);

        responder([
            "ok" => true,
            "mensaje" => "Cuenta creada correctamente."
        ], 201);
    }

    // INICIO DE SESIÓN
    if ($accion === "login" && $metodo === "POST") {

        $correo = trim($datos["email"] ?? "");
        $password = $datos["password"] ?? "";

        $consulta = $conexion->prepare(
            "SELECT id_usuario, nombre, correo, contrasena_hash, rol
            FROM usuarios WHERE correo = ?"
        );

        $consulta->execute([$correo]);

        $usuario = $consulta->fetch();

        if (!$usuario || !password_verify(
            $password,
            $usuario["contrasena_hash"]
        )) {
            responder([
                "ok" => false,
                "mensaje" => "Correo o contraseña incorrectos."
            ], 401);
        }

        session_regenerate_id(true);

        $_SESSION["id_usuario"] = (int) $usuario["id_usuario"];
        $_SESSION["nombre"] = $usuario["nombre"];
        $_SESSION["correo"] = $usuario["correo"];
        $_SESSION["rol"] = $usuario["rol"];

        responder([
            "ok" => true,
            "mensaje" => "Sesión iniciada correctamente.",
            "usuario" => $_SESSION
        ]);
    }

    // CONSULTAR SESIÓN ACTUAL
    if ($accion === "sesion" && $metodo === "GET") {

        if (!isset($_SESSION["id_usuario"])) {
            responder([
                "ok" => true,
                "autenticado" => false
            ]);
        }

        responder([
            "ok" => true,
            "autenticado" => true,
            "usuario" => [
                "id_usuario" => $_SESSION["id_usuario"],
                "nombre" => $_SESSION["nombre"],
                "correo" => $_SESSION["correo"],
                "rol" => $_SESSION["rol"]
            ]
        ]);
    }

        // ACTUALIZAR PERFIL
    if ($accion === "actualizar" && $metodo === "POST") {

        if (!isset($_SESSION["id_usuario"])) {
            responder([
                "ok" => false,
                "mensaje" => "Debes iniciar sesión."
            ], 401);
        }

        $id = $_SESSION["id_usuario"];
        $nombre = trim($datos["nombre"] ?? "");
        $correo = trim($datos["email"] ?? "");

        if ($nombre === "" || mb_strlen($nombre) > 100) {
            responder([
                "ok" => false,
                "mensaje" => "Ingresa un nombre válido."
            ], 400);
        }

        if (!filter_var($correo, FILTER_VALIDATE_EMAIL)) {
            responder([
                "ok" => false,
                "mensaje" => "Ingresa un correo válido."
            ], 400);
        }

        $consulta = $conexion->prepare(
            "SELECT id_usuario FROM usuarios
            WHERE correo = ? AND id_usuario != ?"
        );

        $consulta->execute([$correo, $id]);

        if ($consulta->fetch()) {
            responder([
                "ok" => false,
                "mensaje" => "Este correo pertenece a otra cuenta."
            ], 409);
        }

        $consulta = $conexion->prepare(
            "UPDATE usuarios
            SET nombre = ?, correo = ?
            WHERE id_usuario = ?"
        );

        $consulta->execute([$nombre, $correo, $id]);

        $_SESSION["nombre"] = $nombre;
        $_SESSION["correo"] = $correo;

        responder([
            "ok" => true,
            "mensaje" => "Perfil actualizado correctamente."
        ]);
      }


    // CERRAR SESIÓN
    if ($accion === "logout" && $metodo === "POST") {

        $_SESSION = [];

        if (ini_get("session.use_cookies")) {
            $parametros = session_get_cookie_params();

            setcookie(
                session_name(),
                "",
                time() - 42000,
                $parametros["path"],
                $parametros["domain"],
                $parametros["secure"],
                $parametros["httponly"]
            );
        }

        session_destroy();

        responder([
            "ok" => true,
            "mensaje" => "Sesión cerrada correctamente."
        ]);
    }

    responder([
        "ok" => false,
        "mensaje" => "Acción no válida."
    ], 400);

} catch (PDOException $e) {

    error_log($e->getMessage());

    if ($e->getCode() === "23000" && $accion === "registro") {
        responder([
            "ok" => false,
            "mensaje" => "Este correo ya está registrado."
        ], 409);
    }

    responder([
        "ok" => false,
        "mensaje" => "Error interno del servidor."
    ], 500);
}
