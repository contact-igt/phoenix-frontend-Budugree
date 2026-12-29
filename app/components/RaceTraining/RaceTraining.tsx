import {
  ArrowDown,
  Dumbbell,
  Footprints,
  MoveUpRight,
  PersonStanding,
  RotateCw,
  Users,
} from 'lucide-react';
import styles from './styles.module.css';

const stations = [
  { name: 'Ski Erg', amount: '1,000 m', icon: MoveUpRight },
  { name: 'Sled Push', amount: '50 m', icon: ArrowDown },
  { name: 'Sled Pull', amount: '50 m', icon: MoveUpRight },
  { name: 'Burpee Broad Jumps', amount: '80 m', icon: PersonStanding },
  { name: 'Rowing', amount: '1,000 m', icon: RotateCw },
  { name: 'Farmers Carry', amount: '200 m', icon: Dumbbell },
  { name: 'Sandbag Lunges', amount: '100 m', icon: Footprints },
  { name: 'Wall Balls', amount: '100 reps', icon: Dumbbell },
];

const trainingBenefits = [
  { title: 'Run stronger', description: 'Build your pace across all 8 km.' },
  { title: 'Master the stations', description: 'Get technique coaching on sleds, carries, lunges and wall balls.' },
  { title: 'Take off tired legs', description: 'Practice going straight from a station into the next run.' },
  { title: 'Know your numbers', description: 'Finish with a time and a clear list of what to improve.' },
];

const teamOptions = [
  { label: 'Go solo', icon: PersonStanding },
  { label: 'Pair up', icon: Users },
  { label: 'Bring a team of four', icon: Users },
];

export default function RaceTraining() {
  return (
    <section className={styles.section} aria-labelledby="race-training-title">
      <div className={styles.overview}>
        <div className={styles.container}>
          <div className={styles.raceBanner}>
            <span className={styles.flagStrip} aria-hidden="true" />
            <span>Race Simulations Now at Phoenix</span>
            <span className={styles.flagStrip} aria-hidden="true" />
          </div>

          <header className={styles.intro}>
            <div className={styles.introCopy}>
              <p className={styles.eyebrow}>Phoenix Fitness Race Simulation</p>
              <h2 className={styles.title} id="race-training-title">
                Feel <span className={styles.outline}>Race Day</span><br />
                Before <span>Race Day</span>
              </h2>
            </div>
            <div className={styles.raceStats} aria-label="Race simulation format">
              <div className={styles.raceStat}><strong>8 <small>km</small></strong><span>Running</span></div>
              <div className={styles.raceStat}><strong>8</strong><span>Workout stations</span></div>
              <div className={styles.raceStat}><strong>1</strong><span>Clock</span></div>
            </div>
          </header>

          <p className={styles.format}>Run 1 km. Hit a station. Repeat 8 times.</p>

          <div className={styles.stationGrid}>
            {stations.map((station, index) => {
              const Icon = station.icon;
              return (
                <article className={styles.station} key={station.name}>
                  <div className={styles.stationRun}>Run 1 km</div>
                  <div className={styles.stationBody}>
                    <Icon className={styles.stationIcon} aria-hidden="true" />
                    <h3 className={styles.stationName}>{station.name}</h3>
                    <p className={styles.stationAmount}>{station.amount}</p>
                    <span className={styles.stationNumber} aria-hidden="true">{index + 1}</span>
                  </div>
                </article>
              );
            })}
          </div>

          <div className={styles.reserveRow}>
            <a className={styles.primaryButton} href="#hero-form">Reserve my slot</a>
          </div>
        </div>
      </div>

      <div className={styles.ready}>
        <div className={`${styles.container} ${styles.readyLayout}`}>
          <div className={styles.readyCopy}>
            <h2 className={styles.readyTitle}>
              Don&apos;t just enter.<br /><span>Arrive ready.</span>
            </h2>
            <p className={styles.readySubtitle}>Build up to race day with coached race training.</p>
            <div className={styles.benefitGrid}>
              {trainingBenefits.map((benefit) => (
                <article className={styles.benefit} key={benefit.title}>
                  <h3>{benefit.title}</h3>
                  <p>{benefit.description}</p>
                </article>
              ))}
            </div>
          </div>

          <aside className={styles.enrolCard}>
            <h3>First-timers and experienced racers are both welcome.</h3>
            <ul className={styles.teamOptions}>
              {teamOptions.map((option, index) => {
                const Icon = option.icon;
                return (
                  <li key={option.label}>
                    <span>{option.label}</span>
                    <span className={styles.teamIcons} aria-label={option.label}>
                      {Array.from({ length: index === 0 ? 1 : index === 1 ? 2 : 4 }).map((_, iconIndex) => (
                        <Icon key={iconIndex} aria-hidden="true" />
                      ))}
                    </span>
                  </li>
                );
              })}
            </ul>
            <a className={`${styles.primaryButton} ${styles.enrolButton}`} href="#hero-form">Enrol now</a>
          </aside>
        </div>
        <div className={`${styles.container} ${styles.contactBar}`}>
          <h3>Contact us for pricing</h3>
          <div className={styles.contactActions}>
            <a className={styles.secondaryButton} href="https://wa.me/919886665597">WhatsApp us</a>
            <a className={styles.primaryButton} href="tel:+919886665597">Call now</a>
          </div>
        </div>
      </div>
    </section>
  );
}
