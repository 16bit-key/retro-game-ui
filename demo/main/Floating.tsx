import { useState } from 'react';
import { Button, Lightbox, Menubar, Popover, Spotlight, Tour, Window } from '../../src/index';
import type { DemoSectionMeta } from './shared';
import { wideSwatch } from './shared';
import { useSharedState } from '../useSharedState';

export const meta: DemoSectionMeta = { order: 210 };

export default function FloatingSection() {
  const [picked, setPicked] = useSharedState('picked', 'None');
  const [spotlightOpen, setSpotlightOpen] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [tourOpen, setTourOpen] = useState(false);
  const spotlightOptions = [
    { value: 'attack', label: 'Fight' },
    { value: 'magic', label: 'Magic' },
    { value: 'item', label: 'Items' },
    { value: 'flee', label: 'Run away', disabled: true },
  ];
  const menubarItems = [
    {
      value: 'file',
      label: 'File',
      items: [
        { value: 'new', label: 'Newly' },
        { value: 'save', label: 'Save' },
        { value: 'quit', label: 'Finish', disabled: true },
      ],
    },
    {
      value: 'edit',
      label: 'Edit',
      items: [
        { value: 'undo', label: 'Restore' },
        { value: 'redo', label: 'Retry' },
      ],
    },
  ];
  const lightboxItems = [
    { src: wideSwatch('#4060c0'), alt: 'Blue picture', caption: 'Blue picture' },
    { src: wideSwatch('#c06040'), alt: 'Red picture', caption: 'Red picture' },
  ];
  const tourSteps = [
    { target: 'demo-tour-a', title: 'Introduction', content: 'The guide starts here.' },
    { target: 'demo-tour-b', content: 'Next is the command search button.', placement: 'top' as const },
  ];
  return (
    <section className="demo-section">
      <h2>Layered display (popover, menu bar, guide, search, image)</h2>
      <Window title="Open">
        <div className="demo-stack">
          <Popover trigger={<Button>Click to open</Button>} aria-label="Description">
            Popover contents
          </Popover>
          <Popover trigger={<Button>Opens when hovered</Button>} openOn="hover" placement="right" aria-label="Hint">
            Show hint
          </Popover>
          <Menubar aria-label="Menu bar" items={menubarItems} onSelect={(m, i) => setPicked(`${m}/${i}`)} />
          <span>Chosen item: {picked}</span>
          <div>
            <Button id="demo-tour-a" onClick={() => setTourOpen(true)}>
              Start the guide
            </Button>{' '}
            <Button id="demo-tour-b" onClick={() => setSpotlightOpen(true)}>
              Command search
            </Button>{' '}
            <Button onClick={() => setLightboxOpen(true)}>Open the image</Button>
          </div>
        </div>
      </Window>
      <Tour steps={tourSteps} open={tourOpen} onClose={() => setTourOpen(false)} />
      <Spotlight
        options={spotlightOptions}
        open={spotlightOpen}
        onClose={() => setSpotlightOpen(false)}
        onSelect={(v) => setPicked(v)}
      />
      <Lightbox items={lightboxItems} open={lightboxOpen} onClose={() => setLightboxOpen(false)} />
    </section>
  );
}
