import { ContactEmailCard } from './HomeCards.jsx';
import FlightDialog from './FlightDialog.jsx';

export default function ContactDialog({ trigger, onClose }) {
  return <FlightDialog contact trigger={trigger} onClose={onClose} aria-labelledby="contact-dialog-title">
    {close => <>
      <ContactEmailCard headingId="contact-dialog-title" />
      <button type="button" class="contact-dialog-close" aria-label="Close contact" onClick={close} autoFocus>
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"><path d="M6 6l12 12M18 6L6 18" /></svg>
      </button>
    </>}
  </FlightDialog>;
}
