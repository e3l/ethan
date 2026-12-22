import "overlayscrollbars/css/OverlayScrollbars.css";
import '../styles/globals.css';

import Footer from '../components/footer';
import { closeMenu } from '../components/menu';
import Navbar from '../components/navbar';

import Head from 'next/head';

import { AnimatePresence, motion } from 'framer-motion';

import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/next";

import OverlayScrollbars from 'overlayscrollbars';
import { OverlayScrollbarsComponent } from 'overlayscrollbars-react';
import { useEffect, useRef } from 'react';

import { bebas, roboto } from '../util/fonts';
import { usePageScrollbar } from '../util/scroll';

function MyApp({ Component, pageProps, router }) {
  const menu = useRef(null);

  const container = {
    hidden: {
      opacity: 0
    },
    show: {
      opacity: 1
    },
    // The open menu fades out in place of the page it covers.
    exit: () => ({
      opacity: menu.current.open ? [0, 0] : 0
    })
  };

  useEffect(() => {
    OverlayScrollbars(document.querySelectorAll('body'), { className: "os-theme-light deviant-scrollbars", overflowBehavior: { x: "hidden" }, scrollbars: { clickScrolling: true } });
  }, []);

  useEffect(() => {
    closeMenu(menu.current);
  }, [router.route]);

  usePageScrollbar();

  return (
    <div className={`parent ${bebas.variable} ${roboto.variable}`}>
      <Head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>

      <Navbar menu={menu} />

      <OverlayScrollbarsComponent
        options={{ overflowBehavior: { x: "hidden" } }}>
        <AnimatePresence exitBeforeEnter
          onExitComplete={() => {
            if (typeof window !== 'undefined') {
              OverlayScrollbars(document.querySelector("body")).scroll({ y: 0 });
            }
          }}>
          <motion.div
            key={router.route + 'yet'}
            variants={container}
            initial="hidden"
            animate="show"
            exit="exit"
            transition={{ duration: 0.3 }}>
            <main
              className="content">
              <Component {...pageProps} key={router.route} />
            </main>
            <Footer />
          </motion.div>
        </AnimatePresence>
      </OverlayScrollbarsComponent>

      <Analytics />
      <SpeedInsights />
    </div>
  )
}

export default MyApp
