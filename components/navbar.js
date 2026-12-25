import Link from 'next/link'
import { useRouter } from 'next/router'

import Menu from './menu'

import style from './navbar.module.css'

export default function Navbar({ menu }) {
    const onPortfolio = useRouter().pathname === '/portfolio'

    const openMenu = () => {
        menu.current.showModal()
        // showModal() focuses the close button, and Safari draws a focus ring
        // around it even after a tap. Focus the menu itself instead.
        menu.current.focus()
    }

    return (
        <div className={style.container}>
            <div className={style.navbar}>
                <Link href='/' className={style.home}>ETHAN LIANG</Link>
                <div className={style.links}>
                    <div className="wide-only"><Link href='/'>[under construction]</Link></div>
                    {/* Phones have room for one link, so it's never the current page.
                        The name already links home. */}
                    <div className={onPortfolio ? 'wide-only' : undefined}><Link href='/portfolio'>Portfolio</Link></div>
                    {onPortfolio && <div className="phone-only"><Link href='/credits'>Credits</Link></div>}
                    <div>
                        <Link href='/credits' className="wide-only">Credits</Link>
                        <button
                            type="button"
                            className={`${style.menuButton} phone-only`}
                            aria-label="Open menu"
                            aria-haspopup="dialog"
                            onClick={openMenu}>
                            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7h18M3 12h18M3 17h18" /></svg>
                        </button>
                    </div>
                </div>
            </div>
            <Menu menu={menu} />
        </div>
    )
}
