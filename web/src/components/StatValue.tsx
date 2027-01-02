interface StatValueProps {
  value: string | undefined;
}

/** 計測値。取れていないときは、値がないことを示す表示にする */
export function StatValue({ value }: StatValueProps) {
  if (value) return value;

  return (
    <span className="text-fg-muted">
      <span aria-hidden="true">—</span>
      <span className="sr-only">値なし</span>
    </span>
  );
}
