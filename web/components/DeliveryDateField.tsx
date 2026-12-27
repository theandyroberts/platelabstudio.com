'use client';

import { useRef, useState } from 'react';
import { CalendarBlank } from '@phosphor-icons/react';
import { displayDeliveryDate, parseDeliveryDate } from '@/lib/checkout/deliveryDate';
import styles from './Checkout.module.css';

export function DeliveryDateField() {
  const calendar = useRef<HTMLInputElement>(null);
  const [text, setText] = useState('');
  const [touched, setTouched] = useState(false);
  const iso = parseDeliveryDate(text);
  const invalid = touched && iso === null;

  return (
    <div className={styles.field}>
      <label htmlFor="delivery-date">Requested delivery date</label>
      <div className={styles.dateEntry}>
        <input
          id="delivery-date"
          name="delivery.neededBy"
          type="text"
          inputMode="numeric"
          autoComplete="off"
          placeholder="MM/DD/YYYY"
          value={text}
          aria-invalid={invalid}
          aria-describedby={invalid ? 'delivery-date-error' : undefined}
          onChange={event => { setText(event.target.value); setTouched(false); }}
          onBlur={() => {
            setTouched(true);
            if (iso !== null) setText(displayDeliveryDate(iso));
          }}
        />
        <div className={styles.datePicker}>
          <button
            type="button"
            aria-label="Choose delivery date from calendar"
            onClick={() => {
              const picker = calendar.current;
              if (picker?.showPicker) picker.showPicker();
              else picker?.click();
            }}
          >
            <CalendarBlank size={21} aria-hidden="true" />
          </button>
          {/* Native taps also open the platform picker on mobile Safari. */}
          <input
            ref={calendar}
            type="date"
            tabIndex={-1}
            aria-label="Delivery date calendar"
            value={iso ?? ''}
            onChange={event => { setText(displayDeliveryDate(event.target.value)); setTouched(false); }}
          />
        </div>
      </div>
      {invalid && <span id="delivery-date-error" className={styles.dateError}>Enter a valid date in MM/DD/YYYY format.</span>}
    </div>
  );
}
