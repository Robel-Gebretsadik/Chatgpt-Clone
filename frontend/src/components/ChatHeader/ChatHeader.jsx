import { ChevronDown, Menu } from 'lucide-react';
import styles from './ChatHeader.module.css';

export default function ChatHeader({ user, onOpenSidebar }) {
  const initials = user?.name
    ? user.name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()
    : 'U';

  return (
    <header className={styles.header}>
      <div className={styles.left}>
        {/* Hamburger — only visible on mobile */}
        <button className={styles.menuBtn} onClick={onOpenSidebar} title='Open menu'>
          <Menu size={20} />
        </button>
        <span>ChatGPT</span>
        <ChevronDown size={16} />
      </div>
      <div className={styles.right}>
        <div className={styles.avatar} title={user?.name}>{initials}</div>
      </div>
    </header>
  );
}
