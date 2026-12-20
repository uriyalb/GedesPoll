import { useState, type FormEvent } from 'react';
import type { Video, VideoInput } from '../types';
import { EMPTY_FORM, formatTime, validate, type FormErrors, type FormValues } from './validate';

interface Props {
  initial?: Video;
  onSubmit: (input: VideoInput) => void;
  onCancel: () => void;
}

const FIELDS: {
  name: keyof FormValues;
  label: string;
  hint?: string;
  multiline?: boolean;
  ltr?: boolean;
  required?: boolean;
}[] = [
  {
    name: 'pageUrl',
    label: 'קישור לדף הסרטון בארכיון',
    hint: 'הקישור שנפתח בלחיצה על "צפייה בארכיון". זה לא קישור הטמעה.',
    ltr: true,
    required: true,
  },
  { name: 'title', label: 'כותרת', required: true },
  { name: 'description', label: 'תיאור קצר של מה שרואים', multiline: true },
  { name: 'year', label: 'שנה' },
  { name: 'credit', label: 'קרדיט' },
  {
    name: 'embedUrl',
    label: 'קישור הטמעה רשמי (לא חובה)',
    hint: 'רק קישור שהארכיון סיפק להטמעה. אפשר להדביק את קוד ה־iframe המלא והכתובת תחולץ ממנו.',
    multiline: true,
    ltr: true,
  },
  {
    name: 'startTime',
    label: 'זמן התחלה (לא חובה)',
    hint: 'למשל 1:00. נשלח כפרמטר בכתובת ההטמעה, ויעבוד רק אם נגן הארכיון תומך בזה.',
    ltr: true,
  },
  {
    name: 'posterUrl',
    label: 'תמונת פוסטר (לא חובה)',
    hint: 'רק תמונה שאושרה לשימוש. בלי תמונה יוצג רקע חלק.',
    ltr: true,
  },
];

export function VideoForm({ initial, onSubmit, onCancel }: Props) {
  const [values, setValues] = useState<FormValues>(() =>
    initial
      ? {
          pageUrl: initial.pageUrl,
          title: initial.title,
          description: initial.description,
          year: initial.year ?? '',
          credit: initial.credit ?? '',
          embedUrl: initial.embedUrl ?? '',
          posterUrl: initial.posterUrl ?? '',
          startTime: initial.startSeconds ? formatTime(initial.startSeconds) : '',
        }
      : EMPTY_FORM,
  );
  const [errors, setErrors] = useState<FormErrors>({});

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const result = validate(values);
    setErrors(result.errors);
    if (result.input) onSubmit(result.input);
  }

  return (
    <form className="video-form" onSubmit={handleSubmit} noValidate>
      <h2>{initial ? 'עריכת סרטון' : 'סרטון חדש'}</h2>
      {FIELDS.map((f) => {
        const id = `field-${f.name}`;
        const common = {
          id,
          name: f.name,
          value: values[f.name],
          dir: f.ltr ? ('ltr' as const) : undefined,
          'aria-invalid': !!errors[f.name],
          'aria-describedby': `${id}-help`,
        };
        return (
          <div className="field" key={f.name}>
            <label htmlFor={id}>
              {f.label}
              {f.required ? ' *' : ''}
            </label>
            {f.multiline ? (
              <textarea
                {...common}
                rows={3}
                onChange={(e) => setValues({ ...values, [f.name]: e.target.value })}
              />
            ) : (
              <input
                {...common}
                type="text"
                inputMode={f.name === 'startTime' ? 'text' : f.ltr ? 'url' : f.name === 'year' ? 'numeric' : undefined}
                onChange={(e) => setValues({ ...values, [f.name]: e.target.value })}
              />
            )}
            <p className={errors[f.name] ? 'field-help field-help--error' : 'field-help'} id={`${id}-help`}>
              {errors[f.name] ?? f.hint ?? ''}
            </p>
          </div>
        );
      })}
      <div className="form-actions">
        <button className="btn btn--primary" type="submit">
          שמירה
        </button>
        <button className="btn" type="button" onClick={onCancel}>
          ביטול
        </button>
      </div>
    </form>
  );
}
