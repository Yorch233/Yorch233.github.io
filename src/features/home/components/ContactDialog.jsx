import { ContactEmailCard } from './HomeCards.jsx';
import UiIcon from '@/components/ui/UiIcon.jsx';
import FlightDialog from './FlightDialog.jsx';

export default function ContactDialog({ trigger, onClose }) {
  return <FlightDialog contact trigger={trigger} onClose={onClose} aria-labelledby="contact-dialog-title">
    {close => <>
      <ContactEmailCard headingId="contact-dialog-title" />
      <button type="button" class="contact-dialog-close" aria-label="Close contact" onClick={close} autoFocus>
        <UiIcon id="close" tone="text" />
      </button>
    </>}
  </FlightDialog>;
}
