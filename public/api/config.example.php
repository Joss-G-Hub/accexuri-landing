<?php
// Copia este archivo como config.php (en esta misma carpeta) y pon los datos de tu base.
// config.php NO se sube a git: tiene la contraseña de la base de datos.
// En Laragon, por defecto: usuario "root" y contraseña vacía.

return [
    'db' => [
        'host'    => '127.0.0.1',
        'puerto'  => 3306,
        'nombre'  => 'accexuri',
        'usuario' => 'root',
        'clave'   => '',
    ],
];
