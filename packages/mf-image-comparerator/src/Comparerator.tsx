import type { ReactElement } from 'react';
import styles from './Comparerator.module.scss';

interface CompareratorProps {
  leftImage: string;
  rightImage: string;
}

const Comparerator = (_props: CompareratorProps): ReactElement => {
  return <div className={styles.container}></div>;
};

export default Comparerator;
