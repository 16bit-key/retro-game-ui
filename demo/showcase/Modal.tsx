import { useState } from 'react';
import { Button, Modal } from '../../src/index';
import type { ShowcaseCellMeta } from './shared';
import { Cell } from './shared';

export const meta: ShowcaseCellMeta = { category: 'windows', order: 90 };

export default function ModalCell() {
  const [modalOpen, setModalOpen] = useState(false);
  return (
    <Cell name="Modal">
      <Button onClick={() => setModalOpen(true)}>Open the modal</Button>
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Notice">
        <p>The screen behind is covered by an overlay.</p>
        <Button onClick={() => setModalOpen(false)}>Close</Button>
      </Modal>
    </Cell>
  );
}
