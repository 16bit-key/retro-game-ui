import { useState } from 'react';
import { BottomSheet, Button, Modal, Popconfirm, Snackbar, Tooltip, Window } from '../../src/index';
import type { DemoSectionMeta } from './shared';

export const meta: DemoSectionMeta = { order: 200 };

export default function OverlaysSection() {
  const [modalOpen, setModalOpen] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [snackOpen, setSnackOpen] = useState(false);
  const [deleted, setDeleted] = useState(0);
  return (
    <section className="demo-section">
      <h2>Layered display (modal, sheet, notification, description, confirmation)</h2>
      <Window title="Overlay on top">
        <div className="demo-stack">
          <Button onClick={() => setModalOpen(true)}>Open the modal</Button>
          <Button onClick={() => setSheetOpen(true)}>Open the sheet</Button>
          <Button onClick={() => setSnackOpen(true)}>Send notification</Button>
          <Tooltip content="The description appears here">
            <Button>View the description</Button>
          </Tooltip>
          <Popconfirm title="Are you sure you want to discard it?" onConfirm={() => setDeleted((n) => n + 1)}>
            <Button>Discard</Button>
          </Popconfirm>
          <span>Times discarded: {deleted}</span>
        </div>
      </Window>
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Notice">
        <p>The screen behind is covered by an overlay.</p>
        <Button onClick={() => setModalOpen(false)}>Close</Button>
      </Modal>
      <BottomSheet open={sheetOpen} onClose={() => setSheetOpen(false)} title="Command">
        <p>A sheet that rises from the bottom.</p>
        <Button onClick={() => setSheetOpen(false)}>Close</Button>
      </BottomSheet>
      <Snackbar
        open={snackOpen}
        position="bottom"
        action={{ label: 'Put back', onClick: () => setSnackOpen(false) }}
        onClose={() => setSnackOpen(false)}
      >
        Obtained an item
      </Snackbar>
    </section>
  );
}
