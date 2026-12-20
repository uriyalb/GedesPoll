/**
 * The archive's official embed, shown as an opaque box.
 *
 * This component deliberately does nothing with the frame's content:
 * no contentWindow / DOM access, no postMessage, no autoplay permission.
 * The user presses Play inside the player. Zoom and position are plain CSS
 * on our own element (see .feed--fill .player in styles.css).
 *
 * If the archive later provides an authorized embed + player API, this is
 * the only file that needs to change to add playback control.
 */
interface Props {
  src: string;
  title: string;
}

export function ArchivePlayer({ src, title }: Props) {
  return (
    <iframe
      className="player"
      src={src}
      title={title}
      allow="encrypted-media; fullscreen"
      allowFullScreen
      referrerPolicy="strict-origin-when-cross-origin"
    />
  );
}
