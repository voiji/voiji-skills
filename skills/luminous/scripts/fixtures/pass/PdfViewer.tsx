export function PdfViewer({ src }: { src: string }) {
  const id = "pdf-" + Math.random().toString(36).slice(2);
  return <div id={id} className="viewer"><canvas /></div>;
}
