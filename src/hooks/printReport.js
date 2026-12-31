// Opens the print dialog (choose "Save as PDF"). The page title becomes the PDF file name.
export default function printReport(name = 'report') {
  const old = document.title
  document.title = 'PhishGuard ' + name
  const restore = () => { document.title = old; window.removeEventListener('afterprint', restore) }
  window.addEventListener('afterprint', restore)
  window.print()
}
