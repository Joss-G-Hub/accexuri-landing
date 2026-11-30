import { useEffect } from 'react';
import Header from './components/Header.jsx';
import Footer from './components/Footer.jsx';
import BackToTop from './components/BackToTop.jsx';
import Loader from './components/Loader.jsx';
import Curtain from './components/Curtain.jsx';
import NotFound from './components/NotFound.jsx';
import Thanks from './components/Thanks.jsx';
import FX from './components/FX.jsx';
import Home from './components/home/Home.jsx';
import { NAV } from './data/content.js';
import { useRoute } from './lib/router.js';
import { useMotion } from './lib/motion.js';
import { usePageTransition } from './lib/transition.js';

// El sitio es una sola experiencia de scroll. #/nosotros, #/productos… no son páginas:
// muestran el mismo recorrido y bajan hasta esa escena.
// Solo "Gracias" (después del formulario) y la 404 son pantallas aparte.
const SCENES = ['inicio', ...NAV.map((n) => n.id)];
const PAGE_IDS = [...SCENES, 'gracias'];

export default function App() {
  const target = useRoute(PAGE_IDS);
  const view = SCENES.includes(target) ? 'inicio' : target;
  // "route" es la pantalla que se ve; cambia cuando la cortina tapa la pantalla.
  const [route, phase] = usePageTransition(view);
  useMotion(route);

  useEffect(() => {
    document.title = route === '404'
      ? 'Página no encontrada | Accexuri'
      : route === 'gracias'
        ? '¡Gracias! | Accexuri'
        : 'Accexuri — Accessories World | Accesorios para motos';
  }, [route]);

  return (
    <>
      <a className="skip-link" href="#contenido">Saltar al contenido</a>
      <Loader />
      <Curtain phase={phase} />
      <FX />
      <Header />
      <main id="contenido" key={route} className="page">
        {route === 'inicio' ? <Home target={target} /> : route === '404' ? <NotFound /> : <Thanks />}
      </main>
      <Footer />
      <BackToTop />
    </>
  );
}
