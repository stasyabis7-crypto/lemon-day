import MobileHero from './MobileHero'
import lemonDate from './assets/web/hero/lemon-date-holographic.webp'

// Rendered into HTML at build time. React enhances only #root, so loading the
// interactive sections never replaces the hero or restarts its animation.
export default function FirstScreen() {
  return <>
    <main id="top" className="mobile-site">
      <MobileHero />
      <div id="root" />
    </main>
    <main className="desktop-notice">
      <img src={lemonDate} width="200" height="150" alt="A lemon with a 30 November sticker" />
      <h1>Lemon Day is made for mobile</h1>
      <p>Open Lemon Day on your phone</p>
    </main>
  </>
}
