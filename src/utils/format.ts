export function formatDateTime(timestamp: number): string {
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(timestamp));
}

export function formatSlotRange(startTime: number, endTime: number): string {
  const start = new Date(startTime);
  const end = new Date(endTime);

  const datePart = new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  }).format(start);

  const timeFormatter = new Intl.DateTimeFormat('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  });

  return `${datePart} · ${timeFormatter.format(start)} – ${timeFormatter.format(end)}`;
}

export function formatSessionDateParts(startTime: number): {
  weekday: string;
  date: string;
  time: string;
} {
  const dateObj = new Date(startTime);
  return {
    weekday: new Intl.DateTimeFormat('en-US', { weekday: 'long' }).format(
      dateObj
    ),
    date: new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }).format(dateObj),
    time: new Intl.DateTimeFormat('en-US', {
      hour: 'numeric',
      minute: '2-digit',
    }).format(dateObj),
  };
}

export function formatTimeUntilSession(
  startTime: number,
  now = Date.now()
): { label: string; isPastOrStarted: boolean } {
  const diffMs = startTime - now;
  const absMinutes = Math.round(Math.abs(diffMs) / 60_000);

  if (diffMs <= 0) {
    if (absMinutes < 60) {
      return {
        label:
          absMinutes <= 1
            ? 'Started just now'
            : `Started ${absMinutes}m ago`,
        isPastOrStarted: true,
      };
    }
    const hours = Math.floor(absMinutes / 60);
    const mins = absMinutes % 60;
    return {
      label:
        hours >= 24
          ? `Started ${Math.floor(hours / 24)}d ago`
          : mins > 0
            ? `Started ${hours}h ${mins}m ago`
            : `Started ${hours}h ago`,
      isPastOrStarted: true,
    };
  }

  if (absMinutes < 60) {
    return {
      label: `Starts in ${Math.max(1, absMinutes)}m`,
      isPastOrStarted: false,
    };
  }
  const hours = Math.floor(absMinutes / 60);
  const mins = absMinutes % 60;
  if (hours < 24) {
    return {
      label: mins > 0 ? `Starts in ${hours}h ${mins}m` : `Starts in ${hours}h`,
      isPastOrStarted: false,
    };
  }
  const days = Math.floor(hours / 24);
  const remHours = hours % 24;
  return {
    label: remHours > 0 ? `Starts in ${days}d ${remHours}h` : `Starts in ${days}d`,
    isPastOrStarted: false,
  };
}

export function toDateTimeLocalValue(timestamp: number): string {
  const date = new Date(timestamp);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(
    date.getDate()
  )}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}
