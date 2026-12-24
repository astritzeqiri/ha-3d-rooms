/**
 * Wording and bar position for a room download.
 * `progress` is `{ index, count, loaded, total }`: room `index` of `count`,
 * with `loaded` of `total` bytes (total unknown for compressed transfers).
 * `stored` marks a room read from the copy kept on this device.
 */
export function loadProgress(progress) {
  const count = Math.max(1, progress?.count || 1),
    index = Math.min(count - 1, Math.max(0, progress?.index || 0)),
    loaded = Math.max(0, progress?.loaded || 0),
    total = progress?.total > 0 ? progress.total : undefined,
    part = total ? Math.min(1, loaded / total) : 0,
    megabytes = loaded / 1024 / 1024,
    size =
      megabytes >= 0.1
        ? ` · ${megabytes.toFixed(megabytes < 10 ? 1 : 0)} MB`
        : "";
  // One room without a known size has no meaningful position.
  const value = count > 1 || total ? (index + part) / count : undefined;
  // Nothing is being downloaded until the first byte arrives.
  if (progress?.stored || !loaded)
    return {
      value,
      text:
        count > 1
          ? `Opening room ${index + 1} of ${count}…`
          : "Opening your room…",
    };
  return {
    value,
    text:
      count > 1
        ? `Downloading room ${index + 1} of ${count}…${total ? "" : size}`
        : total
          ? `Downloading your room… ${Math.round(part * 100)}%`
          : `Downloading your room…${size}`,
  };
}

/**
 * Where each part of a load begins and ends on the one loading bar. What is
 * left at the end is the first frame, which cannot report its progress.
 */
const PARTS = { fetch: [0.02, 0.4], prepare: [0.4, 0.85] };

/** Bar position (0 to 1) when `part` of a load is `fraction` done. */
export function loadPosition(part, fraction) {
  const [from, to] = PARTS[part];
  return from + (to - from) * Math.min(1, Math.max(0, fraction || 0));
}
