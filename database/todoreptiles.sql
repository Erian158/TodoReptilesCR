-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Servidor: localhost:3307
-- Tiempo de generación: 09-12-2026 a las 00:25:52
-- Versión del servidor: 10.4.32-MariaDB
-- Versión de PHP: 8.0.30

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Base de datos: `todoreptiles`
--

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `carrito`
--

CREATE TABLE `carrito` (
  `id_carrito` int(11) NOT NULL,
  `id_usuario` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `carrito`
--

INSERT INTO `carrito` (`id_carrito`, `id_usuario`) VALUES
(1, 1);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `categorias`
--

CREATE TABLE `categorias` (
  `id_categoria` int(11) NOT NULL,
  `nombre` varchar(100) NOT NULL,
  `descripcion` text DEFAULT NULL,
  `activo` tinyint(1) DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `categorias`
--

INSERT INTO `categorias` (`id_categoria`, `nombre`, `descripcion`, `activo`) VALUES
(1, 'Iluminación y calefacción', 'Iluminación y fuentes de calor', 1),
(2, 'Terrarios', 'Terrarios y refugios para mascotas', 1),
(3, 'Alimentación', 'Alimentos para mascotas', 1),
(4, 'Sustratos', 'Sustratos para diferentes hábitats', 1),
(5, 'Decoración', 'Accesorios decorativos para terrarios', 1),
(6, 'Suplementos', 'Vitaminas y suplementos nutricionales', 1),
(7, 'Gatos y perros', 'Accesorios para gatos y perros', 1),
(8, 'Otros', 'Otros productos para mascotas', 1);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `detalle_carrito`
--

CREATE TABLE `detalle_carrito` (
  `id_detalle_carrito` int(11) NOT NULL,
  `id_carrito` int(11) NOT NULL,
  `id_producto` int(11) NOT NULL,
  `cantidad` int(11) NOT NULL DEFAULT 1 CHECK (`cantidad` > 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `detalle_pedido`
--

CREATE TABLE `detalle_pedido` (
  `id_detalle_pedido` int(11) NOT NULL,
  `id_pedido` int(11) NOT NULL,
  `id_producto` int(11) NOT NULL,
  `cantidad` int(11) NOT NULL CHECK (`cantidad` > 0),
  `precio_unitario` decimal(12,2) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `favoritos`
--

CREATE TABLE `favoritos` (
  `id_favorito` int(11) NOT NULL,
  `id_usuario` int(11) NOT NULL,
  `id_producto` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `favoritos`
--

INSERT INTO `favoritos` (`id_favorito`, `id_usuario`, `id_producto`) VALUES
(1, 1, 1),
(2, 1, 2);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `mascotas`
--

CREATE TABLE `mascotas` (
  `id_mascota` int(11) NOT NULL,
  `id_usuario` int(11) NOT NULL,
  `nombre` varchar(100) NOT NULL,
  `tipo` enum('reptil','perro','gato','otro') NOT NULL DEFAULT 'otro',
  `especie` varchar(100) NOT NULL,
  `edad` varchar(50) DEFAULT NULL,
  `habitat` varchar(150) DEFAULT NULL,
  `observaciones` varchar(500) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `mascotas`
--

INSERT INTO `mascotas` (`id_mascota`, `id_usuario`, `nombre`, `tipo`, `especie`, `edad`, `habitat`, `observaciones`) VALUES
(1, 1, 'Josue Cordero', 'reptil', 'Gecko crestado', '2 año', '', '');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `pedidos`
--

CREATE TABLE `pedidos` (
  `id_pedido` int(11) NOT NULL,
  `id_usuario` int(11) NOT NULL,
  `fecha` datetime DEFAULT current_timestamp(),
  `total` decimal(12,2) NOT NULL,
  `estado` enum('Pendiente','Procesando','Enviado','Entregado','Cancelado') DEFAULT 'Pendiente'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `productos`
--

CREATE TABLE `productos` (
  `id_producto` int(11) NOT NULL,
  `id_categoria` int(11) NOT NULL,
  `nombre` varchar(150) NOT NULL,
  `descripcion` text DEFAULT NULL,
  `precio` decimal(12,2) NOT NULL CHECK (`precio` >= 0),
  `stock` int(11) NOT NULL DEFAULT 0 CHECK (`stock` >= 0),
  `imagen` varchar(255) DEFAULT NULL,
  `activo` tinyint(1) DEFAULT 1,
  `marca` varchar(100) NOT NULL,
  `destacado` tinyint(1) DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `productos`
--

INSERT INTO `productos` (`id_producto`, `id_categoria`, `nombre`, `descripcion`, `precio`, `stock`, `imagen`, `activo`, `marca`, `destacado`) VALUES
(1, 1, 'Bombillo Zilla 150W', 'Bombillo de alta potencia para reptil con luz solar de día, ideal para mantener un ambiente saludable y equilibrado.', 12500.00, 15, 'assets/productos/producto-1.jpg', 1, 'Zilla', 1),
(2, 2, 'Zoo Med Repti Shelter Small', 'Refugio pequeño para reptiles, diseñado para brindar privacidad, seguridad y zonas de descanso confortables.', 11000.00, 12, 'assets/productos/producto-2.jpg', 1, 'Zoo Med', 1),
(3, 3, 'Tenebrios, presentación de 200 unidades', 'Presentación de tenebrios para reptiles y anfibios, excelente fuente de proteína y nutrición natural.', 3000.00, 30, 'assets/productos/producto-3.jpg', 1, 'ReptiZoo', 1),
(4, 3, 'Alimento Balance para perros, 1 kg', 'Alimento balanceado para perros, con fórmula nutritiva para apoyar una dieta saludable y equilibrada.', 5500.00, 20, 'assets/productos/producto-4.jpg', 1, 'Balance', 1),
(5, 1, 'Exo Terra Compact Top 24W', 'Sistema compacto de iluminación para terrarios, pensado para mejorar la temperatura y la calidad de luz del hábitat.', 24500.00, 8, 'assets/productos/producto-5.jpg', 1, 'Exo Terra', 0),
(6, 4, 'Sustrato Exo Terra Forest Floor', 'Sustrato natural para terrarios tropicales, ideal para mantener humedad y recrear ambientes naturales.', 6800.00, 18, 'assets/productos/producto-6.jpg', 1, 'Exo Terra', 0),
(7, 2, 'Terrario Exo Terra 45x45x60', 'Terrario de vidrio con diseño funcional para reptiles, adaptado para crear un ambiente visualmente atractivo y cómodo.', 89000.00, 5, 'assets/productos/producto-7.jpg', 1, 'Exo Terra', 0),
(8, 5, 'Decoración tronco para terrario', 'Tronco decorativo para terrarios que aporta estructura visual y refugio natural para reptiles.', 9300.00, 10, 'assets/productos/producto-8.jpg', 1, 'ReptiZoo', 0),
(9, 6, 'Suplemento vitamínico Zoo Med', 'Suplemento nutricional pensado para reforzar la salud y el bienestar de reptiles con hábitos alimenticios variados.', 7200.00, 15, 'assets/productos/producto-9.jpg', 1, 'Zoo Med', 0),
(10, 7, 'Comedero para perros y gatos', 'Comedero resistente y funcional para mascotas domésticas, ideal para uso diario en hogares con varias especies.', 4800.00, 25, 'assets/productos/producto-10.jpg', 1, 'Pedigree', 0),
(11, 3, 'Alimento premium para gatos Purina', 'Alimento para gatos con nutrientes balanceados para mantener un estilo de vida saludable.', 6100.00, 20, 'assets/productos/producto-11.jpg', 1, 'Purina', 0),
(12, 8, 'Fuente de agua para reptiles', 'Fuente de agua para reptiles diseñada para ofrecer hidratación constante y un ambiente más natural.', 16400.00, 7, 'assets/productos/producto-12.jpg', 1, 'Zoo Med', 0);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `productos_especies`
--

CREATE TABLE `productos_especies` (
  `id_producto_especie` int(11) NOT NULL,
  `id_producto` int(11) NOT NULL,
  `especie` varchar(100) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `productos_especies`
--

INSERT INTO `productos_especies` (`id_producto_especie`, `id_producto`, `especie`) VALUES
(4, 1, 'camaleón'),
(1, 1, 'gecko'),
(2, 1, 'pogona'),
(3, 1, 'serpiente'),
(8, 2, 'camaleón'),
(5, 2, 'gecko'),
(6, 2, 'pogona'),
(7, 2, 'serpiente'),
(11, 3, 'camaleón'),
(9, 3, 'gecko'),
(10, 3, 'pogona'),
(12, 4, 'perro'),
(16, 5, 'camaleón'),
(13, 5, 'gecko'),
(14, 5, 'pogona'),
(15, 5, 'serpiente'),
(20, 6, 'camaleón'),
(17, 6, 'gecko'),
(18, 6, 'pogona'),
(19, 6, 'serpiente'),
(24, 7, 'camaleón'),
(21, 7, 'gecko'),
(22, 7, 'pogona'),
(23, 7, 'serpiente'),
(28, 8, 'camaleón'),
(25, 8, 'gecko'),
(26, 8, 'pogona'),
(27, 8, 'serpiente'),
(32, 9, 'camaleón'),
(29, 9, 'gecko'),
(30, 9, 'pogona'),
(31, 9, 'serpiente'),
(34, 10, 'gato'),
(33, 10, 'perro'),
(35, 11, 'gato'),
(39, 12, 'camaleón'),
(36, 12, 'gecko'),
(37, 12, 'pogona'),
(38, 12, 'serpiente');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `usuarios`
--

CREATE TABLE `usuarios` (
  `id_usuario` int(11) NOT NULL,
  `nombre` varchar(100) NOT NULL,
  `correo` varchar(150) NOT NULL,
  `contrasena_hash` varchar(255) NOT NULL,
  `rol` enum('cliente','admin') DEFAULT 'cliente'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `usuarios`
--

INSERT INTO `usuarios` (`id_usuario`, `nombre`, `correo`, `contrasena_hash`, `rol`) VALUES
(1, 'Gabriel', 'correo@prueba.com', '$2y$10$mkfPASR.HqFCVOk/lAH//u/a1BCwTa1qYzKvaF4g575Gc6x8afY0.', 'admin');

--
-- Índices para tablas volcadas
--

--
-- Indices de la tabla `carrito`
--
ALTER TABLE `carrito`
  ADD PRIMARY KEY (`id_carrito`),
  ADD UNIQUE KEY `id_usuario` (`id_usuario`);

--
-- Indices de la tabla `categorias`
--
ALTER TABLE `categorias`
  ADD PRIMARY KEY (`id_categoria`),
  ADD UNIQUE KEY `nombre` (`nombre`);

--
-- Indices de la tabla `detalle_carrito`
--
ALTER TABLE `detalle_carrito`
  ADD PRIMARY KEY (`id_detalle_carrito`),
  ADD UNIQUE KEY `id_carrito` (`id_carrito`,`id_producto`),
  ADD KEY `id_producto` (`id_producto`);

--
-- Indices de la tabla `detalle_pedido`
--
ALTER TABLE `detalle_pedido`
  ADD PRIMARY KEY (`id_detalle_pedido`),
  ADD KEY `id_pedido` (`id_pedido`),
  ADD KEY `id_producto` (`id_producto`);

--
-- Indices de la tabla `favoritos`
--
ALTER TABLE `favoritos`
  ADD PRIMARY KEY (`id_favorito`),
  ADD UNIQUE KEY `id_usuario` (`id_usuario`,`id_producto`),
  ADD KEY `id_producto` (`id_producto`);

--
-- Indices de la tabla `mascotas`
--
ALTER TABLE `mascotas`
  ADD PRIMARY KEY (`id_mascota`),
  ADD KEY `id_usuario` (`id_usuario`);

--
-- Indices de la tabla `pedidos`
--
ALTER TABLE `pedidos`
  ADD PRIMARY KEY (`id_pedido`),
  ADD KEY `id_usuario` (`id_usuario`);

--
-- Indices de la tabla `productos`
--
ALTER TABLE `productos`
  ADD PRIMARY KEY (`id_producto`),
  ADD KEY `id_categoria` (`id_categoria`);

--
-- Indices de la tabla `productos_especies`
--
ALTER TABLE `productos_especies`
  ADD PRIMARY KEY (`id_producto_especie`),
  ADD UNIQUE KEY `id_producto` (`id_producto`,`especie`);

--
-- Indices de la tabla `usuarios`
--
ALTER TABLE `usuarios`
  ADD PRIMARY KEY (`id_usuario`),
  ADD UNIQUE KEY `correo` (`correo`);

--
-- AUTO_INCREMENT de las tablas volcadas
--

--
-- AUTO_INCREMENT de la tabla `carrito`
--
ALTER TABLE `carrito`
  MODIFY `id_carrito` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT de la tabla `categorias`
--
ALTER TABLE `categorias`
  MODIFY `id_categoria` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=9;

--
-- AUTO_INCREMENT de la tabla `detalle_carrito`
--
ALTER TABLE `detalle_carrito`
  MODIFY `id_detalle_carrito` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT de la tabla `detalle_pedido`
--
ALTER TABLE `detalle_pedido`
  MODIFY `id_detalle_pedido` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT de la tabla `favoritos`
--
ALTER TABLE `favoritos`
  MODIFY `id_favorito` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT de la tabla `mascotas`
--
ALTER TABLE `mascotas`
  MODIFY `id_mascota` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT de la tabla `pedidos`
--
ALTER TABLE `pedidos`
  MODIFY `id_pedido` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT de la tabla `productos`
--
ALTER TABLE `productos`
  MODIFY `id_producto` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=13;

--
-- AUTO_INCREMENT de la tabla `productos_especies`
--
ALTER TABLE `productos_especies`
  MODIFY `id_producto_especie` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=40;

--
-- AUTO_INCREMENT de la tabla `usuarios`
--
ALTER TABLE `usuarios`
  MODIFY `id_usuario` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- Restricciones para tablas volcadas
--

--
-- Filtros para la tabla `carrito`
--
ALTER TABLE `carrito`
  ADD CONSTRAINT `carrito_ibfk_1` FOREIGN KEY (`id_usuario`) REFERENCES `usuarios` (`id_usuario`) ON DELETE CASCADE;

--
-- Filtros para la tabla `detalle_carrito`
--
ALTER TABLE `detalle_carrito`
  ADD CONSTRAINT `detalle_carrito_ibfk_1` FOREIGN KEY (`id_carrito`) REFERENCES `carrito` (`id_carrito`) ON DELETE CASCADE,
  ADD CONSTRAINT `detalle_carrito_ibfk_2` FOREIGN KEY (`id_producto`) REFERENCES `productos` (`id_producto`);

--
-- Filtros para la tabla `detalle_pedido`
--
ALTER TABLE `detalle_pedido`
  ADD CONSTRAINT `detalle_pedido_ibfk_1` FOREIGN KEY (`id_pedido`) REFERENCES `pedidos` (`id_pedido`) ON DELETE CASCADE,
  ADD CONSTRAINT `detalle_pedido_ibfk_2` FOREIGN KEY (`id_producto`) REFERENCES `productos` (`id_producto`);

--
-- Filtros para la tabla `favoritos`
--
ALTER TABLE `favoritos`
  ADD CONSTRAINT `favoritos_ibfk_1` FOREIGN KEY (`id_usuario`) REFERENCES `usuarios` (`id_usuario`) ON DELETE CASCADE,
  ADD CONSTRAINT `favoritos_ibfk_2` FOREIGN KEY (`id_producto`) REFERENCES `productos` (`id_producto`) ON DELETE CASCADE;

--
-- Filtros para la tabla `mascotas`
--
ALTER TABLE `mascotas`
  ADD CONSTRAINT `mascotas_ibfk_1` FOREIGN KEY (`id_usuario`) REFERENCES `usuarios` (`id_usuario`) ON DELETE CASCADE;

--
-- Filtros para la tabla `pedidos`
--
ALTER TABLE `pedidos`
  ADD CONSTRAINT `pedidos_ibfk_1` FOREIGN KEY (`id_usuario`) REFERENCES `usuarios` (`id_usuario`);

--
-- Filtros para la tabla `productos`
--
ALTER TABLE `productos`
  ADD CONSTRAINT `productos_ibfk_1` FOREIGN KEY (`id_categoria`) REFERENCES `categorias` (`id_categoria`);

--
-- Filtros para la tabla `productos_especies`
--
ALTER TABLE `productos_especies`
  ADD CONSTRAINT `productos_especies_ibfk_1` FOREIGN KEY (`id_producto`) REFERENCES `productos` (`id_producto`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
