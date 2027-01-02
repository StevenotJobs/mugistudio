import styles from "./site-signature.module.css";

export default function SiteSignature({
  tone = "peach",
}: {
  tone?: "peach" | "ink";
}) {
  return (
    <div
      className={`${styles.signature} ${tone === "ink" ? styles.ink : ""}`}
    >
      <div className={styles.copyright}>
        <span
          role="img"
          aria-label="Copyright"
          className={styles.copyrightMark}
        />
        <span className={styles.year}>2027</span>
      </div>
      <div
        role="img"
        aria-label="Steve Mugi wordmark"
        className={styles.wordmark}
      />
    </div>
  );
}
