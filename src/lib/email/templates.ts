export function escapeHtml(value: string) {
  return value.replace(
    /[&<>"']/g,
    (character) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[character]!,
  );
}
export function emailTemplate(title: string, text: string, link?: { label: string; url: string }) {
  return `<!doctype html><html><head><meta name="viewport" content="width=device-width, initial-scale=1"></head><body style="margin:0;background:#f5f5f3;font-family:Arial,sans-serif;color:#242522"><main style="max-width:600px;margin:32px auto;background:#fff;padding:32px"><h1 style="font-size:26px">${escapeHtml(title)}</h1><p style="line-height:1.7;white-space:pre-line">${escapeHtml(text)}</p>${link ? `<p><a style="display:inline-block;padding:14px 24px;background:#242522;color:white" href="${escapeHtml(link.url)}">${escapeHtml(link.label)}</a></p>` : ""}<hr style="border:0;border-top:1px solid #ddd"><p style="font-size:13px;color:#656560">This is a transactional message from the studio website.</p></main></body></html>`;
}
