import { useState } from "react";
import clsx from "clsx";
import styles from "./Disclaimer.module.css";

type DisclaimerOverlayProps = {
  isMobile: boolean;
};

export function DisclaimerOverlay({ isMobile }: DisclaimerOverlayProps) {
  const [isOpen, setIsOpen] = useState(false);

  if (isMobile && !isOpen) {
    return (
      <div className={styles.container}>
        <button onClick={() => setIsOpen(true)} className={styles.toggleButton}>
          i
        </button>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div
        className={clsx(styles.content, {
          [styles.contentMobile]: isMobile,
          [styles.contentDesktop]: !isMobile,
        })}
      >
        <p
          className={clsx(styles.text, {
            [styles.textMobile]: isMobile,
            [styles.textDesktop]: !isMobile,
          })}
        >
          Mengacu pada jadwal imsakiyah 1447H untuk wilayah Yogyakarta oleh
          Muhammadiyah. Data diambil dari{" "}
          <a
            href="https://web.suaramuhammadiyah.id/wp-content/uploads/2026/01/Imsakiyah-1447-H_yogyakarta.pdf"
            target="_blank"
            rel="noopener noreferrer"
            className={clsx(styles.link, {
              [styles.linkMobile]: isMobile,
              [styles.linkDesktop]: !isMobile,
            })}
          >
            laman berikut.
          </a>
        </p>

        {isMobile && (
          <button
            onClick={() => setIsOpen(false)}
            className={styles.closeButton}
          >
            Tutup
          </button>
        )}
      </div>
    </div>
  );
}
