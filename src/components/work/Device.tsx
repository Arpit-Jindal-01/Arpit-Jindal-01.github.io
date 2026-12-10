import type { DeviceKind } from "./devices";
import styles from "./device.module.css";

type Props = {
  kind: Exclude<DeviceKind, "picture">;
  title?: string;
  url?: string;
  /** width / height of the screen area */
  ratio?: number;
  children: React.ReactNode;
  tools?: React.ReactNode;
  screenRef?: React.Ref<HTMLDivElement>;
  screenProps?: React.HTMLAttributes<HTMLDivElement>;
};

/** A browser, desktop window, terminal or phone drawn around a live screen area. */
export function Device({ kind, title, url, ratio, children, tools, screenRef, screenProps }: Props) {
  if (kind === "phone") {
    return (
      <div className={styles.phone}>
        <span className={styles.island} aria-hidden="true" />
        <div ref={screenRef} className={styles.phoneScreen} {...screenProps}>
          {children}
        </div>
        {tools && <div className={styles.phoneTools}>{tools}</div>}
      </div>
    );
  }
  return (
    <div className={styles.window} data-kind={kind}>
      <div className={styles.bar}>
        <span className={styles.lights} aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        {kind === "browser" ? (
          <span className={styles.address}>
            {url ? (
              <>
                <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
                  <path d="M5 7V5a3 3 0 0 1 6 0v2M4 7h8v6H4z" fill="none" stroke="currentColor" strokeWidth="1.4" />
                </svg>
                <span>{url}</span>
              </>
            ) : (
              <span className={styles.noUrl}>{title}</span>
            )}
          </span>
        ) : (
          <span className={styles.title}>{title}</span>
        )}
        <span className={styles.tools}>{tools}</span>
      </div>
      <div ref={screenRef} className={styles.screen} style={ratio ? { aspectRatio: String(ratio) } : undefined} {...screenProps}>
        {children}
      </div>
    </div>
  );
}
