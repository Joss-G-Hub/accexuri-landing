<?php
// Base común de la API: cabeceras de seguridad, respuestas JSON y conexión a la base.
// Los archivos que empiezan con "_" no se pueden abrir desde el navegador (ver .htaccess).

declare(strict_types=1);

// Nunca mostrar errores internos al público (rutas, consultas, claves). Se guardan en el log del servidor.
ini_set('display_errors', '0');
error_reporting(E_ALL);

// Cabeceras de seguridad (también están en .htaccess, por si el servidor no lo lee).
header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');
header('X-Frame-Options: DENY');
header('Referrer-Policy: no-referrer');
header("Content-Security-Policy: default-src 'none'; frame-ancestors 'none'");
header_remove('X-Powered-By');

function responder(int $codigo, array $datos): never
{
    http_response_code($codigo);
    echo json_encode($datos, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

// Solo acepta los métodos indicados (ej. ['GET']). Cualquier otro: 405.
function solo_metodo(array $permitidos): void
{
    $m = $_SERVER['REQUEST_METHOD'] ?? 'GET';
    if (!in_array($m, $permitidos, true)) {
        header('Allow: ' . implode(', ', $permitidos));
        responder(405, ['error' => 'Método no permitido']);
    }
}

// Conexión PDO con sentencias preparadas reales (protege contra inyección SQL).
function db(): PDO
{
    static $pdo = null;
    if ($pdo) return $pdo;

    $archivo = __DIR__ . '/config.php';
    if (!is_file($archivo)) {
        error_log('[Accexuri API] Falta api/config.php (copiar config.example.php)');
        responder(500, ['error' => 'Servicio no disponible']);
    }
    $cfg = (require $archivo)['db'];

    try {
        $pdo = new PDO(
            $cfg['dsn'] ?? sprintf('mysql:host=%s;port=%d;dbname=%s;charset=utf8mb4', $cfg['host'], $cfg['puerto'], $cfg['nombre']),
            $cfg['usuario'] ?? null,
            $cfg['clave'] ?? null,
            [
                PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                PDO::ATTR_EMULATE_PREPARES   => false,
            ]
        );
    } catch (PDOException $e) {
        error_log('[Accexuri API] No conecta a la base: ' . $e->getMessage());
        responder(500, ['error' => 'Servicio no disponible']);
    }
    return $pdo;
}
