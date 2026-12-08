<?php

require_once "conexion.php";

header("Content-Type: application/json; charset=utf-8");

try {

    $sql = "SELECT
                p.id_producto AS id,
                p.nombre,
                p.marca,
                c.nombre AS categoria,
                p.precio,
                p.imagen,
                p.descripcion,
                p.stock,
                p.destacado
            FROM productos p
            INNER JOIN categorias c
                ON p.id_categoria = c.id_categoria
            WHERE p.activo = 1
                AND c.activo = 1
            ORDER BY p.id_producto";

    $consulta = $conexion->prepare($sql);
    $consulta->execute();

    $productos = $consulta->fetchAll();

    $consultaEspecies = $conexion->prepare(
        "SELECT especie
         FROM productos_especies
         WHERE id_producto = ?"
    );

    foreach ($productos as &$producto) {

        $producto["id"] = (int) $producto["id"];
        $producto["precio"] = (float) $producto["precio"];
        $producto["stock"] = (int) $producto["stock"];
        $producto["destacado"] = (bool) $producto["destacado"];

        $producto["disponibilidad"] =
            $producto["stock"] > 0
            ? "Disponible en tienda"
            : "Agotado";

        $consultaEspecies->execute([$producto["id"]]);

        $especies = $consultaEspecies->fetchAll(PDO::FETCH_COLUMN);

        $producto["recommendationSpecies"] = $especies;

        $tipos = [];

        foreach ($especies as $especie) {

            if ($especie === "perro" || $especie === "gato") {
                $tipos[] = $especie;
            } else {
                $tipos[] = "reptil";
            }
        }

        $producto["recommendationTypes"] =
            array_values(array_unique($tipos));
    }

    unset($producto);

    echo json_encode(
        $productos,
        JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT
    );

} catch (PDOException $e) {

    http_response_code(500);

    error_log($e->getMessage());

    echo json_encode([
        "error" => "No se pudieron obtener los productos"
    ]);
}
