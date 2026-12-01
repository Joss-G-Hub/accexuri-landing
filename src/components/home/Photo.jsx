// Imagen que prueba, en orden: la versión optimizada del proyecto, el original guardado y la
// página original. Si ninguna carga, se oculta (y avisa con onMissing) para no mostrar el ícono roto.
export default function Photo({ p, alt = '', className, onMissing, ...rest }) {
  const onError = (e) => {
    const img = e.currentTarget;
    const next = { src: ['local', p.local], local: ['remote', p.remote] }[img.dataset.step || 'src'];
    if (next && next[1]) {
      [img.dataset.step, img.src] = next;
      return;
    }
    img.hidden = true;
    onMissing?.(img);
  };
  return <img src={p.src} alt={alt} className={className} loading="lazy" decoding="async" onError={onError} {...rest} />;
}
