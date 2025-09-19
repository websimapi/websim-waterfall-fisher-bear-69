let recorder = null, chunks = [], stream = null;

export function startRecording(canvas, fps = 30) {
  try {
    stopRecordingSync();
    stream = canvas?.captureStream?.(fps);
    chunks = [];
    recorder = new MediaRecorder(stream, { mimeType: 'video/webm;codecs=vp9,opus' });
    recorder.ondataavailable = (e) => { if (e.data && e.data.size) chunks.push(e.data); };
    recorder.start();
  } catch (e) { console.warn('Recorder start failed:', e); }
}

function stopRecordingSync() {
  try { if (recorder && recorder.state !== 'inactive') recorder.stop(); } catch {}
  try { stream?.getTracks?.().forEach(t => t.stop()); } catch {}
  recorder = null; stream = null;
}

export function stopRecording() {
  return new Promise((resolve) => {
    const rec = recorder;
    if (!rec) return resolve(null);
    const onStop = () => {
      rec.removeEventListener('stop', onStop);
      const blob = new Blob(chunks, { type: 'video/webm' });
      chunks = [];
      try { stream?.getTracks?.().forEach(t => t.stop()); } catch {}
      recorder = null; stream = null;
      resolve(blob);
    };
    rec.addEventListener('stop', onStop);
    try { rec.stop(); } catch { onStop(); }
  });
}