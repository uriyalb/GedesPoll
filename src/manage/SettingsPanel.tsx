import { MAX_PRELOAD, MAX_ZOOM } from '../settings/settings';
import { useSettings } from '../settings/settingsStore';

/** Every change is saved at once and reaches an open viewer tab live. */
export function SettingsPanel() {
  const { settings, setSettings, resetSettings } = useSettings();

  const slider = (
    id: string,
    label: string,
    value: number,
    min: number,
    max: number,
    step: number,
    onChange: (n: number) => void,
    display: string,
  ) => (
    <div className="field">
      <label htmlFor={id}>
        {label} <span className="field-value">{display}</span>
      </label>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={!settings.fill}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </div>
  );

  return (
    <section className="settings" aria-labelledby="settings-title">
      <h2 id="settings-title">הגדרות הנגן</h2>

      <label className="check">
        <input
          type="checkbox"
          checked={settings.autoOpen}
          onChange={(e) => setSettings({ autoOpen: e.target.checked })}
        />
        <span>
          פתיחת הנגן המוטמע אוטומטית
          <small>כשכבוי, הנגן נטען רק אחרי לחיצה על "הצגת נגן מוטמע".</small>
        </span>
      </label>

      <label className="check">
        <input type="checkbox" checked={settings.fill} onChange={(e) => setSettings({ fill: e.target.checked })} />
        <span>
          מילוי המסך (זום)
          <small>תמונה רוחבית ממלאת את גובה המסך, והצדדים נחתכים.</small>
        </span>
      </label>

      {slider('set-zoom', 'זום נוסף', settings.zoom, 1, MAX_ZOOM, 0.05, (zoom) => setSettings({ zoom }), `×${settings.zoom.toFixed(2)}`)}
      {slider('set-ox', 'הזזה אופקית', settings.offsetX, -50, 50, 1, (offsetX) => setSettings({ offsetX }), `${settings.offsetX}%`)}
      {slider('set-oy', 'הזזה אנכית', settings.offsetY, -50, 50, 1, (offsetY) => setSettings({ offsetY }), `${settings.offsetY}%`)}
      <p className="field-help">
        האפליקציה לא יודעת איפה הווידאו נמצא בתוך הדף המוטמע. אם מוצג דף שלם של הארכיון, כוונו את הזום
        וההזזה עד שהווידאו במרכז.
      </p>

      <div className="field">
        <label htmlFor="set-preload">טעינה מראש של נגנים בכרטיסים הבאים</label>
        <select
          id="set-preload"
          value={settings.preloadCount}
          onChange={(e) => setSettings({ preloadCount: Number(e.target.value) })}
        >
          {Array.from({ length: MAX_PRELOAD + 1 }, (_, n) => (
            <option key={n} value={n}>
              {n === 0 ? 'בלי טעינה מראש' : `${n} הבאים`}
            </option>
          ))}
        </select>
        <p className="field-help">
          טעינה מראש פירושה שהדפדפן התחיל לטעון את דף ההטמעה, לא שהווידאו עצמו כבר נטען או יתחיל מיד.
        </p>
      </div>

      <div className="field">
        <label htmlFor="set-start">שם הפרמטר לזמן התחלה בכתובת ההטמעה</label>
        <input
          id="set-start"
          type="text"
          dir="ltr"
          value={settings.startParam}
          onChange={(e) => setSettings({ startParam: e.target.value })}
        />
        <p className="field-help">
          זמן ההתחלה של כל סרטון נקבע בעריכת הסרטון ונשלח כפרמטר בכתובת (למשל t=60). זה יעבוד רק אם נגן
          הארכיון תומך בפרמטר כזה. לא אומת מול JFC.
        </p>
      </div>

      <button className="btn btn--small" type="button" onClick={resetSettings}>
        איפוס הגדרות
      </button>
    </section>
  );
}
