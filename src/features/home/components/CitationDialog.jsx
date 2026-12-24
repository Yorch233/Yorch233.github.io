import '@ui-sdk/web/tabs';
import Tabs from '@/components/ui/Tabs.jsx';
import { useEffect, useRef, useState } from 'preact/hooks';
import { CITATION_FORMATS, formatCitation } from '@/features/home/citations.js';
import UiIcon from '@/components/ui/UiIcon.jsx';
import FlightDialog from './FlightDialog.jsx';

export default function CitationDialog({ paper, trigger, onClose }) {
  const requestId = useRef(0);
  const [format, setFormat] = useState('bib');
  const [status, setStatus] = useState('');
  const [copied, setCopied] = useState(false);
  const copyTimer = useRef(0);
  const text = formatCitation(paper, format);
  const cancelCopy = () => {
    requestId.current++;
    window.clearTimeout(copyTimer.current);
  };
  useEffect(() => cancelCopy, []);
  const select = id => { cancelCopy(); setCopied(false); setFormat(id); setStatus(''); };
  const copy = async () => {
    const request = ++requestId.current;
    window.clearTimeout(copyTimer.current);
    setCopied(false);
    setStatus('Copying…');
    try {
      await navigator.clipboard.writeText(text);
      if (request !== requestId.current) return;
      setStatus('Copied!');
      setCopied(true);
      copyTimer.current = window.setTimeout(() => setCopied(false), 1400);
      document.dispatchEvent(new CustomEvent('copy:done'));
    } catch {
      if (request !== requestId.current) return;
      setStatus('Copy unavailable. Select the citation below and copy it manually.');
    }
  };
  return <FlightDialog trigger={trigger} onClose={onClose} onClosing={cancelCopy}
    aria-labelledby="citation-title" aria-describedby="citation-paper">
    {close => <>
      <header class="citation-header"><h2 id="citation-title">Cite this paper</h2>
        <button type="button" class="citation-close" aria-label="Close citations" onClick={close} autoFocus><UiIcon id="close" tone="text" /></button></header>
      <p id="citation-paper" class="citation-paper">{paper.title}</p>
      <Tabs id="cite" label="Citation format" items={CITATION_FORMATS} initial="bib" onChange={select}>
        {id => <pre>{formatCitation(paper, id)}</pre>}
      </Tabs>
      <footer class="citation-footer"><span role="status" class="citation-status">{status}</span>
        <button type="button" class={`citation-copy copy-button${copied ? ' is-copied' : ''}`} data-glass-color="blue" disabled={status === 'Copying…'}
          aria-label={'Copy ' + CITATION_FORMATS.find(item => item.id === format).label + ' citation'} onClick={copy}>
          <span class="copy-button-icon" aria-hidden="true">
            <span class="copy-button-glyph copy-button-glyph-copy"><UiIcon id="copy" /></span>
            <span class="copy-button-glyph copy-button-glyph-check"><UiIcon id="check" /></span>
          </span>
          <span class="copy-button-label" aria-hidden="true">
            <span class="copy-button-label-copy">Copy</span>
            <span class="copy-button-label-done">Copied</span>
          </span>
        </button></footer>
    </>}
  </FlightDialog>;
}
