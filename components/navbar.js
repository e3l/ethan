import Link from 'next/link'

import Menu from './menu'

import style from './navbar.module.css'

export default function Navbar({ menu }) {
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
                    <div><Link href='/portfolio'>Portfolio</Link></div>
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
