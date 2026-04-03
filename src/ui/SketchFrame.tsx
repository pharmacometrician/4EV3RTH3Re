import { useEffect, useState } from 'react';

interface SketchFrameProps {
  code: string;
  onError?: (message: string) => void;
}

function buildIframeDocument(sketchCode: string): string {
  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { overflow: hidden; background: #000000; }
    canvas { display: block; background: #000000; }
  </style>
</head>
<body>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/p5.js/1.11.2/p5.min.js"><\/script>
  <script>
    window.onerror = function(msg) {
      window.parent.postMessage({ type: 'sketch-error', message: msg }, '*');
    };
    try {
      ${sketchCode}
    } catch(e) {
      window.parent.postMessage({ type: 'sketch-error', message: e.message }, '*');
    }
  <\/script>
</body>
</html>`;
}

export function SketchFrame({ code, onError }: SketchFrameProps) {
  const [srcDoc, setSrcDoc] = useState(() => buildIframeDocument(code));

  // Rebuild srcdoc whenever sketch code changes
  useEffect(() => {
    setSrcDoc(buildIframeDocument(code));
  }, [code]);

  // Listen for runtime errors reported from inside the iframe
  useEffect(() => {
    const handler = (event: MessageEvent) => {
      if (event.data?.type === 'sketch-error' && onError) {
        onError(event.data.message as string);
      }
    };
    window.addEventListener('message', handler);
    return () => window.removeEventListener('message', handler);
  }, [onError]);

  return (
    <iframe
      srcDoc={srcDoc}
      sandbox="allow-scripts"
      title="4EV sketch"
      style={{
        width: '100%',
        height: '100%',
        border: 'none',
        display: 'block',
      }}
    />
  );
}
