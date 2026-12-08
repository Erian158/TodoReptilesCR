<?php

$servidor = "localhost";
$puerto = "3307";
$base = "todoreptiles";
$usuarioBD = "root";
$contrasena = "";

try {

    $conexion = new PDO(
        "mysql:host=$servidor;port=$puerto;dbname=$base;charset=utf8mb4",
        $usuarioBD,
        $contrasena
    );

    $conexion->setAttribute(
        PDO::ATTR_ERRMODE,
        PDO::ERRMODE_EXCEPTION
    );

    $conexion->setAttribute(
        PDO::ATTR_DEFAULT_FETCH_MODE,
        PDO::FETCH_ASSOC
    );

} catch (PDOException $e) {

    http_response_code(500);
    error_log($e->getMessage());
    exit("Error de conexion a la base de datos");

}
