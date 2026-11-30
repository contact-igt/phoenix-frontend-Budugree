'use client';

import { motion } from 'framer-motion';
import { MapPin, Ruler, ExternalLink, Play } from 'lucide-react';
import SectionHeading from '../SectionHeading/SectionHeading';
import { BRANCHES, BUDIGERE_BRANCH } from '@/app/data/constants';
import styles from './styles.module.css';

export default function Locations() {

    return (
        <section id="locations" className={styles.section}>
            <div className={styles.container}>
                <SectionHeading subtitle="Phoenix Fitness locations across Bengaluru">
                    Explore Our <span className={styles.highlight}>Other Branches</span>
                </SectionHeading>
                <div className={styles.grid}>
                    {BRANCHES.filter(branch => branch.id !== BUDIGERE_BRANCH.id).map((branch, i) => (
                        <motion.div
                            key={branch.id}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.6, delay: i * 0.1 }}
                            className={styles.card}
                        >
                            <div className={styles.header}>
                                <div className={styles.iconWrapper}>
                                    <MapPin size={24} />
                                </div>
                                <div className={styles.size}>
                                    <Ruler size={18} /> {branch.size}
                                </div>
                            </div>
                            <h4 className={styles.title}>{branch.name}</h4>
                            <p className={styles.address}>{branch.address}</p>
                            <div className={styles.ctaGroup}>
                                <a href="https://offers.phoenix-fitness.co/" className={styles.cta}>
                                    View Pricing <Play size={16} className={styles.playIcon} />
                                </a>
                                <a
                                    href={branch.mapsUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className={styles.ctaLocation}
                                >
                                    View Location <ExternalLink size={14} />
                                </a>
                            </div>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
}
