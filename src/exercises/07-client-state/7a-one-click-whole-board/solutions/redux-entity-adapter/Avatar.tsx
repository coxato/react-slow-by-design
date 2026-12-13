import styles from './SprintBoard.module.css';

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');
}

export function Avatar({ memberId, name }: { memberId: string; name: string }) {
  const hue = (Number(memberId.replace(/\D/g, '')) * 47) % 360;
  return (
    <span className={styles.avatar} style={{ background: `hsl(${hue} 55% 45%)` }} aria-hidden="true">
      {initials(name)}
    </span>
  );
}
