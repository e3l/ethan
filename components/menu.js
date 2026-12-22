import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/router'

import { forwardRef, useEffect } from 'react'

import photo from './gallery/rapyuta/h.jpg'

import style from './menu.module.css'

const PAGES = [
    { href: '/', name: 'Home' },
    { href: '/portfolio', name: 'Portfolio' },
    { href: '/credits', name: 'Credits' },
]

// The full-screen menu on phones. Open it with `showModal()` on the ref.
const Menu = forwardRef(function Menu(props, ref) {
    const router = useRouter()
    const close = () => ref.current.close()

    // Links close the menu themselves; this covers the back button.
    useEffect(() => {
        const onRouteChange = () => ref.current?.close()
        router.events.on('routeChangeStart', onRouteChange)
        return () => router.events.off('routeChangeStart', onRouteChange)
    }, [router.events, ref])

    return (
        <dialog ref={ref} tabIndex={-1} className={style.menu} aria-label="Menu">
            <Image src={photo} alt="" fill sizes="100vw" placeholder="blur" className={style.photo} />

            <button type="button" className={style.close} aria-label="Close menu" onClick={close}>
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" /></svg>
            </button>

            <nav className={style.pages}>
                {PAGES.map(({ href, name }) => (
                    <Link key={href} href={href} onClick={close}
                        aria-current={router.pathname === href ? 'page' : undefined}>
                        {name}
                    </Link>
                ))}
            </nav>

            <div className={style.more}>
                <Link href="/palette" onClick={close}>about this site</Link>
                <a href="https://github.com/e3l" target="_blank" rel="noopener noreferrer">github ↗</a>
                <a href="https://www.linkedin.com/in/e3l/" target="_blank" rel="noopener noreferrer">linkedin ↗</a>
            </div>
        </dialog>
    )
})

export default Menu
