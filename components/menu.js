import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/router'

import { forwardRef, useEffect, useState } from 'react'

import photo from './gallery/rapyuta/h.jpg'

import style from './menu.module.css'

const PAGES = [
    { href: '/', name: 'Home' },
    { href: '/portfolio', name: 'Portfolio' },
    { href: '/credits', name: 'Credits' },
]

// Safari can't fade out a closing dialog with CSS alone.
export async function closeMenu(menu) {
    if (!menu.open) return

    const duration = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 300
    const fade = menu.animate({ opacity: 0 }, { duration, easing: 'ease', fill: 'forwards' })
    await fade.finished
    menu.close()
    fade.cancel()
}

// The full-screen menu on phones. Open it with `showModal()` on the ref.
const Menu = forwardRef(function Menu(props, ref) {
    const { pathname, prefetch } = useRouter()
    const [preload, setPreload] = useState(false)
    const close = () => closeMenu(ref.current)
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
    const linkTo = (href) => ({ href, onClick: pathname === href ? close : undefined })

    return (
        <dialog ref={ref} tabIndex={-1} className={style.menu} aria-label="Menu" onCancel={onCancel}>
            <Image src={photo} alt="" fill sizes="100vw" placeholder="blur" className={style.photo}
                loading={preload ? 'eager' : 'lazy'} fetchPriority="low" />

            <button type="button" className={style.close} aria-label="Close menu" onClick={close}>
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" /></svg>
            </button>

            <nav className={style.pages}>
                {PAGES.map(({ href, name }) => (
                    <Link key={href} {...linkTo(href)}
                        aria-current={pathname === href ? 'page' : undefined}>
                        {name}
                    </Link>
                ))}
            </nav>

            <div className={style.more}>
                <Link {...linkTo('/palette')}>about this site</Link>
                <a href="https://github.com/e3l" target="_blank" rel="noopener noreferrer">github ↗</a>
                <a href="https://www.linkedin.com/in/e3l/" target="_blank" rel="noopener noreferrer">linkedin ↗</a>
            </div>
        </dialog>
    )
})

export default Menu
