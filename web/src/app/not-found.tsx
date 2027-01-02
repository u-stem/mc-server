import Link from 'next/link';
import { Button } from '@/components/Button';
import { StatePanel } from '@/components/StatePanel';
import {
  LABEL_BACK_TO_DASHBOARD,
  MSG_PAGE_NOT_FOUND,
  MSG_PAGE_NOT_FOUND_DESC,
} from '@/lib/messages';

export default function NotFound() {
  return (
    <StatePanel
      icon={<span className="font-mono text-xl font-semibold">404</span>}
      title={MSG_PAGE_NOT_FOUND}
      description={MSG_PAGE_NOT_FOUND_DESC}
      actions={
        <Link href="/">
          <Button>{LABEL_BACK_TO_DASHBOARD}</Button>
        </Link>
      }
    />
  );
}
