import { useEffect } from 'react';
import Header from './components/Header.jsx';
import Footer from './components/Footer.jsx';
import BackToTop from './components/BackToTop.jsx';
import Loader from './components/Loader.jsx';
import Curtain from './components/Curtain.jsx';
import NotFound from './components/NotFound.jsx';
import FX from './components/FX.jsx';
import HighBeam from './components/HighBeam.jsx';
import CinemaMode from './components/CinemaMode.jsx';
import Home from './components/home/Home.jsx';
import DealersPage from './components/DealersPage.jsx';
import { NAV } from './data/content.js';
import { useRoute } from './lib/router.js';
import { useMotion } from './lib/motion.js';
import { usePageTransition } from './lib/transition.js';

// El sitio es una sola experiencia de scroll. #/nosotros, #/productos… no son páginas:
// muestran el mismo recorrido y bajan hasta esa escena.
// Son pantallas aparte la de Dónde comprar (#/donde-comprar) y la 404; al enviar el formulario sale un aviso, sin cambiar de página.
const SCENES = ['inicio', ...NAV.map((n) => n.id)];
const PAGE_IDS = [...SCENES, 'donde-comprar'];

export default function App() {
  const target = useRoute(PAGE_IDS);
  const view = SCENES.includes(target) ? 'inicio' : target;
  // "route" es la pantalla que se ve; cambia cuando la cortina tapa la pantalla.
  const [route, phase] = usePageTransition(view);
  useMotion(route);

  useEffect(() => {
    document.title = route === '404'
      ? 'Página no encontrada | Accexuri'
      : route === 'donde-comprar'
        ? 'Dónde comprar · Distribuidores oficiales | Accexuri'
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
        {route === 'inicio' ? <Home target={target} /> : route === 'donde-comprar' ? <DealersPage /> : <NotFound />}
      </main>
      <Footer />
      <BackToTop />
      <HighBeam />
      {route === 'inicio' && <CinemaMode />}
    </>
  );
}
