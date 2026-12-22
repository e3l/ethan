import Link from 'next/link'

import { useRef } from 'react'

import Menu from './menu'

import style from './navbar.module.css'

function NavLink(props) {
    return (
        <div className={props.className}>
            <Link href={props.href}>{props.children}</Link>
        </div>
    )
}

export default function Navbar() {
    const menu = useRef(null)

    const openMenu = () => {
        menu.current.showModal()
        // Otherwise Safari outlines the close button right away.
        menu.current.focus()
    }

    return (
        <div className={style.container}>
            <div className={style.navbar}>
                <Link href='/' className={style.home}>ETHAN LIANG</Link>
                <div className={style.links}>
                    <NavLink href='/' className={style.wideOnly}>[under construction]</NavLink>
                    <NavLink href='/portfolio'>Portfolio</NavLink>
                    <NavLink href='/credits' className={style.wideOnly}>Credits</NavLink>
                </div>
                <button
                    type="button"
                    className={style.menuButton}
                    aria-label="Open menu"
                    aria-haspopup="dialog"
                    onClick={openMenu}>
                    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7h18M3 12h18M3 17h18" /></svg>
                </button>
            </div>
            <Menu ref={menu} />
        </div>
    )
}
