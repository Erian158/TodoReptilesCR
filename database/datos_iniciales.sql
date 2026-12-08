USE todoreptiles;

-- Agregar columnas faltantes
ALTER TABLE productos
ADD COLUMN marca VARCHAR(100) NOT NULL,
ADD COLUMN destacado BOOLEAN DEFAULT FALSE;

-- Insertar categorias
INSERT INTO categorias (id_categoria, nombre, descripcion)
VALUES
(1, 'Iluminación y calefacción', 'Iluminación y fuentes de calor'),
(2, 'Terrarios', 'Terrarios y refugios para mascotas'),
(3, 'Alimentación', 'Alimentos para mascotas'),
(4, 'Sustratos', 'Sustratos para diferentes hábitats'),
(5, 'Decoración', 'Accesorios decorativos para terrarios'),
(6, 'Suplementos', 'Vitaminas y suplementos nutricionales'),
(7, 'Gatos y perros', 'Accesorios para gatos y perros'),
(8, 'Otros', 'Otros productos para mascotas');

-- Insertar productos
INSERT INTO productos
(id_producto, id_categoria, nombre, marca, descripcion,
precio, stock, imagen, destacado)
VALUES
(
    1, 1,
    'Bombillo Zilla 150W',
    'Zilla',
    'Bombillo de alta potencia para reptil con luz solar de día, ideal para mantener un ambiente saludable y equilibrado.',
    12500, 15,
    'assets/productos/producto-1.jpg',
    TRUE
),
(
    2, 2,
    'Zoo Med Repti Shelter Small',
    'Zoo Med',
    'Refugio pequeño para reptiles, diseñado para brindar privacidad, seguridad y zonas de descanso confortables.',
    11000, 12,
    'assets/productos/producto-2.jpg',
    TRUE
),
(
    3, 3,
    'Tenebrios, presentación de 200 unidades',
    'ReptiZoo',
    'Presentación de tenebrios para reptiles y anfibios, excelente fuente de proteína y nutrición natural.',
    3000, 30,
    'assets/productos/producto-3.jpg',
    TRUE
),
(
    4, 3,
    'Alimento Balance para perros, 1 kg',
    'Balance',
    'Alimento balanceado para perros, con fórmula nutritiva para apoyar una dieta saludable y equilibrada.',
    5500, 20,
    'assets/productos/producto-4.jpg',
    TRUE
),
(
    5, 1,
    'Exo Terra Compact Top 24W',
    'Exo Terra',
    'Sistema compacto de iluminación para terrarios, pensado para mejorar la temperatura y la calidad de luz del hábitat.',
    24500, 8,
    'assets/productos/producto-5.jpg',
    FALSE
),
(
    6, 4,
    'Sustrato Exo Terra Forest Floor',
    'Exo Terra',
    'Sustrato natural para terrarios tropicales, ideal para mantener humedad y recrear ambientes naturales.',
    6800, 18,
    'assets/productos/producto-6.jpg',
    FALSE
),
(
    7, 2,
    'Terrario Exo Terra 45x45x60',
    'Exo Terra',
    'Terrario de vidrio con diseño funcional para reptiles, adaptado para crear un ambiente visualmente atractivo y cómodo.',
    89000, 5,
    'assets/productos/producto-7.jpg',
    FALSE
),
(
    8, 5,
    'Decoración tronco para terrario',
    'ReptiZoo',
    'Tronco decorativo para terrarios que aporta estructura visual y refugio natural para reptiles.',
    9300, 10,
    'assets/productos/producto-8.jpg',
    FALSE
),
(
    9, 6,
    'Suplemento vitamínico Zoo Med',
    'Zoo Med',
    'Suplemento nutricional pensado para reforzar la salud y el bienestar de reptiles con hábitos alimenticios variados.',
    7200, 15,
    'assets/productos/producto-9.jpg',
    FALSE
),
(
    10, 7,
    'Comedero para perros y gatos',
    'Pedigree',
    'Comedero resistente y funcional para mascotas domésticas, ideal para uso diario en hogares con varias especies.',
    4800, 25,
    'assets/productos/producto-10.jpg',
    FALSE
),
(
    11, 3,
    'Alimento premium para gatos Purina',
    'Purina',
    'Alimento para gatos con nutrientes balanceados para mantener un estilo de vida saludable.',
    6100, 20,
    'assets/productos/producto-11.jpg',
    FALSE
),
(
    12, 8,
    'Fuente de agua para reptiles',
    'Zoo Med',
    'Fuente de agua para reptiles diseñada para ofrecer hidratación constante y un ambiente más natural.',
    16400, 7,
    'assets/productos/producto-12.jpg',
    FALSE
);

-- Asociar productos con especies
INSERT INTO productos_especies (id_producto, especie)
VALUES
(1, 'gecko'),
(1, 'pogona'),
(1, 'serpiente'),
(1, 'camaleón'),

(2, 'gecko'),
(2, 'pogona'),
(2, 'serpiente'),
(2, 'camaleón'),

(3, 'gecko'),
(3, 'pogona'),
(3, 'camaleón'),

(4, 'perro'),

(5, 'gecko'),
(5, 'pogona'),
(5, 'serpiente'),
(5, 'camaleón'),

(6, 'gecko'),
(6, 'pogona'),
(6, 'serpiente'),
(6, 'camaleón'),

(7, 'gecko'),
(7, 'pogona'),
(7, 'serpiente'),
(7, 'camaleón'),

(8, 'gecko'),
(8, 'pogona'),
(8, 'serpiente'),
(8, 'camaleón'),

(9, 'gecko'),
(9, 'pogona'),
(9, 'serpiente'),
(9, 'camaleón'),

(10, 'perro'),
(10, 'gato'),

(11, 'gato'),

(12, 'gecko'),
(12, 'pogona'),
(12, 'serpiente'),
(12, 'camaleón');
