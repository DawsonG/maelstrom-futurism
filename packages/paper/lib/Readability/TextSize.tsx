import type { ReactNode } from 'react';
import styles from './TextSize.module.scss';

// interface TextSizeProps {}

const TextSize = (): ReactNode => (
  <div className={styles.textSize}>
    <span>Text Size</span>
    <div className={styles.textSizeBar}>
      <button type="button" className={styles.smallerButton} aria-label="Smaller text">
        A
      </button>
      <button type="button" className={styles.largerButton} aria-label="Larger text">
        A
      </button>
    </div>
  </div>
);

export default TextSize;
