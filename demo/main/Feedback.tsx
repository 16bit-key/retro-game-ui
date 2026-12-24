import { useState } from 'react';
import { Banner, Button, EmptyState, LoadingOverlay, ProgressCircular, Result, Skeleton, Spinner, Window } from '../../src/index';
import type { DemoSectionMeta } from './shared';

export const meta: DemoSectionMeta = { order: 190 };

export default function FeedbackSection() {
  const [bannerShown, setBannerShown] = useState(true);
  return (
    <section className="demo-section">
      <h2>Feedback (announcement, result, loading)</h2>
      <Window title="Notify">
        <div className="demo-stack">
          {bannerShown && (
            <Banner
              tone="warning"
              title="Maintenance notice"
              icon="!"
              actions={
                <>
                  <Button>Details</Button>
                  <Button onClick={() => setBannerShown(false)}>Later</Button>
                </>
              }
              onClose={() => setBannerShown(false)}
            >
              The Star Fortress will be temporarily closed soon.
            </Banner>
          )}
          {!bannerShown && <Button onClick={() => setBannerShown(true)}>Show the announcement banner again</Button>}
          <Banner tone="danger" title="Communication error">
            Unable to connect to the server.
          </Banner>
          <EmptyState
            icon="∅"
            title="No items"
            description="The item bag is empty."
            actions={<Button>Go looking</Button>}
          />
          <Result tone="success" title="Saved" description="Saved the adventure log." actions={<Button>Continue</Button>} />
          <Result tone="danger" title="Failed to save" description="Please try again." />
          <Result tone="warning" title="Capacity is running low" />
          <Result tone="info" title="A new chapter has opened" />
        </div>
      </Window>
      <Window title="Loading">
        <div className="demo-stack">
          <div className="demo-row">
            <Spinner />
            <Spinner size={40} />
            <ProgressCircular value={65} showValue />
            <ProgressCircular value={90} tone="danger" showValue />
            <ProgressCircular value={40} half tone="warning" showValue />
            <ProgressCircular />
            <ProgressCircular half />
          </div>
          <Skeleton variant="text" lines={3} />
          <div className="demo-row">
            <Skeleton variant="circle" />
            <Skeleton width={160} height={24} />
            <Skeleton width={160} height={24} animated={false} />
          </div>
          <div style={{ position: 'relative', minHeight: 96 }}>
            <p>This is the content of the covered area.</p>
            <LoadingOverlay>Loading…</LoadingOverlay>
          </div>
        </div>
      </Window>
    </section>
  );
}
