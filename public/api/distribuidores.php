<?php
// GET api/distribuidores.php → lista de distribuidores activos (pública, solo lectura).
// Respuesta: { "distribuidores": [ { nombre, provincia, ciudad, direccion, telefono, lineas: [..], activo: true } ] }

require __DIR__ . '/_base.php';

solo_metodo(['GET']);

try {
    $filas = db()->query(
        'SELECT nombre, provincia, ciudad, direccion, telefono, lineas
           FROM distribuidores
          WHERE activo = 1
          ORDER BY provincia, ciudad, nombre'
    )->fetchAll();
} catch (PDOException $e) {
    error_log('[Accexuri API] distribuidores: ' . $e->getMessage());
    responder(500, ['error' => 'Servicio no disponible']);
}

$lista = array_map(static fn (array $f): array => [
    'nombre'    => $f['nombre'],
    'provincia' => $f['provincia'],
    'ciudad'    => $f['ciudad'],
    'direccion' => $f['direccion'],
    'telefono'  => preg_replace('/\D/', '', $f['telefono']),
    'lineas'    => array_values(array_filter(array_map('trim', explode(',', $f['lineas'])))),
    'activo'    => true,
], $filas);

// El navegador puede guardar la lista, pero SIEMPRE pregunta si cambió (no-cache + ETag):
// si nada cambió responde 304 (vacío, rápido); si se editó en el panel, llega la lista nueva al instante.
$cuerpo = json_encode(['distribuidores' => $lista], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
$etag = '"' . md5($cuerpo) . '"';
header('Cache-Control: no-cache');
header('ETag: ' . $etag);
if (trim($_SERVER['HTTP_IF_NONE_MATCH'] ?? '') === $etag) {
    http_response_code(304);
    exit;
}
echo $cuerpo;
