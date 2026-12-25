import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/router'

import { useEffect, useState } from 'react'

import photo from './gallery/rapyuta/h.jpg'

import style from './menu.module.css'

const PAGES = [
    { href: '/', name: 'Home' },
    { href: '/portfolio', name: 'Portfolio' },
    { href: '/credits', name: 'Credits' },
]

// A dialog disappears as soon as it closes, so fade it out first.
export async function closeMenu(menu) {
    if (!menu.open) return

    const duration = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 300
    const fade = menu.animate({ opacity: 0 }, { duration, easing: 'ease', fill: 'forwards' })
    await fade.finished
    menu.close()
    fade.cancel()
}

// The full-screen menu on phones. `menu` is a ref to its dialog.
export default function Menu({ menu }) {
    const { pathname, prefetch } = useRouter()
    const [preload, setPreload] = useState(false)
    const close = () => closeMenu(menu.current)
    const onCancel = (event) => {
        event.preventDefault()
        close()
    }

    // Once the page itself has loaded, get the photo and the other pages ready.
    useEffect(() => {
        if (!matchMedia('(max-width: 48rem)').matches) return

        const start = () => {
            setPreload(true)
            PAGES.forEach(({ href }) => prefetch(href))
        }
        if (document.readyState === 'complete') start()
        else window.addEventListener('load', start, { once: true })
        return () => window.removeEventListener('load', start)
    }, [prefetch])

    // pages/_app.js closes the menu when the page changes. A link to the
    // current page doesn't change it, so it closes the menu itself.
    const onLinkClick = (event) => {
        if (event.currentTarget.pathname === pathname) close()
    }

    return (
        <dialog ref={menu} tabIndex={-1} className={style.menu} aria-label="Menu" onCancel={onCancel}>
            <Image src={photo} alt="" fill sizes="100vw" placeholder="blur" className={style.photo}
                loading={preload ? 'eager' : 'lazy'} fetchPriority="low" />

            <button type="button" className={style.close} aria-label="Close menu" onClick={close}>
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" /></svg>
            </button>

            <nav className={style.pages}>
                {PAGES.map(({ href, name }) => (
                    <Link key={href} href={href} onClick={onLinkClick}
                        aria-current={pathname === href ? 'page' : undefined}>
                        {name}
                    </Link>
                ))}
            </nav>

            <div className={style.more}>
                <Link href="/palette" onClick={onLinkClick}>about this site</Link>
                <a href="https://github.com/e3l" target="_blank" rel="noopener noreferrer">github ↗</a>
                <a href="https://www.linkedin.com/in/e3l/" target="_blank" rel="noopener noreferrer">linkedin ↗</a>
            </div>
        </dialog>
    )
}
