'use client';
import Link from 'next/link';
import { useState, useEffect, useRef } from 'react';
import { useReducedMotion } from 'motion/react';
import { ArrowUpRight, Pause, Play } from 'lucide-react';
import styles from './Hero.module.css';

export function Hero() {
  const reduced = useReducedMotion();
  const [enabled, setEnabled] = useState(false);
  const [paused, setPaused] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setEnabled(!media.matches && !(navigator.hardwareConcurrency > 0 && navigator.hardwareConcurrency <= 4));
    sync(); media.addEventListener('change', sync);
    return () => media.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    if (!enabled || reduced || !containerRef.current) return;
    const observer = new IntersectionObserver(([entry]) => {
      setPaused(!entry.isIntersecting);
    }, { rootMargin: '100px' });
    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, [enabled, reduced]);

  const swatches = ['stripe', 'check', 'ripple', 'fine'] as const;
  const rows = 2;
  const sheetsPerRow = 8;

  return (
    <section className={styles.hero} aria-labelledby="hero-heading">
      <div ref={containerRef} aria-hidden="true" className={styles.wall}>
        {[0, 1].map(row => (
          <div key={row} className={`${styles.row} ${row % 2 === 0 ? styles.driftLeft : styles.driftRight}`}>
            {Array.from({ length: sheetsPerRow }, (_, i) => (
              <div
                key={i}
                className={`${styles.sheet} ${styles[swatches[(i + row) % 4]]}`}
                style={{ animationDelay: `${(i * 0.8 + row * 2).toFixed(1)}s` }}
              />
            ))}
          </div>
        ))}
      </div>
      <div className={styles.veil} aria-hidden="true" />
      <div className={styles.copy}>
        <p className={styles.eyebrow}>Canvas Clothing &nbsp; / &nbsp; Textile studies</p>
        <h1 id="hero-heading" className={styles.title}>Give your bed<br/><span>a fresh look.</span></h1>
        <div className={styles.actions}>
          <Link className={styles.cta} href="/catalog">Explore Bedsheets <ArrowUpRight size={18} aria-hidden="true" /></Link>
          <a className={styles.guide} href="#size-guide">Size guide</a>
        </div>
      </div>
      <p className={styles.caption}>Fig. 01 &nbsp; / &nbsp; Weave in motion</p>
      {enabled && !reduced && (
        <button className={styles.toggle} onClick={() => setPaused(p => !p)} aria-label={paused ? 'Play background animation' : 'Pause background animation'}>
          {paused ? <Play size={16} /> : <Pause size={16} />}
        </button>
      )}
    </section>
  );
}
