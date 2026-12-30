import { useState } from 'react';
import { css } from '@emotion/react';
import { Button } from '@maelstrom-futurism/button';
import { Alert, type AlertVariant, useToast } from '@maelstrom-futurism/feedback';
import { Container } from '@maelstrom-futurism/layout';

import CodeView from '../components/CodeView';

const variants: AlertVariant[] = ['info', 'success', 'warning', 'alert'];

const stackStyle = css`
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-bottom: 40px;
`;

const rowStyle = css`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 40px;
`;

const FeedbackPage = () => {
  const [isDismissed, setIsDismissed] = useState(false);
  const { toast } = useToast();

  return (
    <Container>
      <h1>Alert &amp; Toast</h1>
      <p>
        Use <code>Alert</code> for a message that belongs to a place on the page, and a toast to confirm something that
        just happened.
      </p>
      <p>
        Found in <code>@maelstrom-futurism/feedback</code> and <code>maelstrom-futurism</code>.
      </p>

      <h2>Alert</h2>
      <CodeView>{`<Alert variant="info | success | warning | alert" title="Title">Message</Alert>`}</CodeView>
      <div css={stackStyle}>
        {variants.map(variant => (
          <Alert key={variant} variant={variant} title={variant}>
            This is the <code>{variant}</code> variant.
          </Alert>
        ))}
      </div>

      <h2>Dismissing and actions</h2>
      <p>
        <code>onDismiss</code> adds a dismiss button. What happens next is up to you.
      </p>
      <CodeView>{`<Alert
    variant="warning"
    actions={<Button size="sm">Set up recovery</Button>}
    onDismiss={() => setIsDismissed(true)}
>
    You haven't set up account recovery.
</Alert>`}</CodeView>
      <div css={stackStyle}>
        {isDismissed ? (
          <div>
            <Button size="sm" onClick={() => setIsDismissed(false)}>
              Show it again
            </Button>
          </div>
        ) : (
          <Alert
            variant="warning"
            actions={<Button size="sm">Set up recovery</Button>}
            onDismiss={() => setIsDismissed(true)}
          >
            You haven&apos;t set up account recovery.
          </Alert>
        )}
      </div>

      <h2>Toast</h2>
      <p>
        Put one <code>ToastProvider</code> near the root of your app, then call <code>toast</code> from anywhere below
        it. Toasts dismiss themselves after five seconds, and wait while hovered or focused.
      </p>
      <p>
        While a modal is open the browser makes everything outside it inert. Toasts still show above the modal, but
        can&apos;t be clicked and may not be announced until it closes, so show errors for a modal&apos;s form inside
        it.
      </p>
      <CodeView>{`<ToastProvider placement="bottom-right">
    <App />
</ToastProvider>

const { toast, dismiss } = useToast();

toast("Saved");
toast({ variant: "alert", title: "Upload failed", message: "Try again.", duration: Infinity });`}</CodeView>
      <div css={rowStyle}>
        <Button onClick={() => toast('Saved')}>Simple toast</Button>
        <Button onClick={() => toast({ variant: 'success', title: 'Published', message: 'Chapter 3 is live.' })}>
          Success toast
        </Button>
        <Button
          onClick={() =>
            toast({
              variant: 'alert',
              title: 'Upload failed',
              message: 'Try again.',
              duration: Number.POSITIVE_INFINITY,
            })
          }
        >
          Error that stays
        </Button>
      </div>
    </Container>
  );
};

export default FeedbackPage;
