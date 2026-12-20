/**
 * The archive's official embed, shown as an opaque box.
 *
 * This component deliberately does nothing with the frame's content:
 * no contentWindow / DOM access, no postMessage, no autoplay permission.
 * The user presses Play inside the player.
 *
 * If the archive later provides an authorized embed + player API, this is
 * the only file that needs to change to add playback control.
 */
interface Props {
  src: string;
  title: string;
  /** false = mounted (page loading) but not shown and not tappable. */
  visible: boolean;
}

export function ArchivePlayer({ src, title, visible }: Props) {
  return (
    <iframe
      className={visible ? 'player' : 'player player--hidden'}
      src={src}
      title={title}
      allow="encrypted-media"
      referrerPolicy="strict-origin-when-cross-origin"
      aria-hidden={!visible}
      tabIndex={visible ? 0 : -1}
    />
  );
}
