import Link from 'next/link'

import Spacer from './spacer.js'

import style from './footer.module.css'

export default function Footer() {
    return (
        <div className={style.container}>
            <div className={style.footer}>
                <div>
                    <Link href='/palette' scroll={false}>
                        about this site
                    </Link>
                    <Spacer />
                    <a href='https://open.spotify.com/user/n0tjyxgsgs?si=d3217a5cd07842f1' target="_blank" rel="noopener noreferrer">my spotify</a>
                    <span className="wide-only"><Spacer /></span>
                    <br className="phone-only" />
                    e3liang [at] stanford [dot] edu
                </div>
                <div>c 2026</div>
            </div>
        </div>
    )
}