import { useEffect, useRef, useState } from 'react';
import { Modal } from './ui.jsx';
import { canScanWithCamera, lookupProduct } from '../lib/barcode.js';

// Scan : la caméra n'est demandée qu'au moment où l'utilisateur lance le scan.
// Dans tous les cas, la saisie manuelle du code reste disponible.
export default function Scanner({ onFound, onManual, onClose }) {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const timerRef = useRef(null);
  const [cameraState, setCameraState] = useState('idle'); // idle | starting | scanning | denied | unsupported
  const [cameraMsg, setCameraMsg] = useState('');
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [notFound, setNotFound] = useState('');

  useEffect(() => {
    return () => stopCamera();
  }, []);

  function stopCamera() {
    clearInterval(timerRef.current);
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
  }

  async function startCamera() {
    if (!canScanWithCamera()) {
      setCameraState('unsupported');
      setCameraMsg('La lecture par caméra n’est pas disponible sur ce navigateur. Saisissez le code à la main.');
      return;
    }
    setCameraState('starting');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      streamRef.current = stream;
      const video = videoRef.current;
      video.srcObject = stream;
      await video.play();
      setCameraState('scanning');
      const detector = new window.BarcodeDetector({
        formats: ['ean_13', 'ean_8', 'upc_a', 'upc_e'],
      });
      timerRef.current = setInterval(async () => {
        if (!streamRef.current || !videoRef.current) return;
        try {
          const found = await detector.detect(videoRef.current);
          if (found.length > 0) {
            stopCamera();
            handleCode(found[0].rawValue);
          }
        } catch {
          // Image pas encore prête : on réessaie au prochain tour.
        }
      }, 400);
    } catch (err) {
      stopCamera();
      if (err && (err.name === 'NotAllowedError' || err.name === 'SecurityError')) {
        setCameraState('denied');
        setCameraMsg('L’accès à la caméra a été refusé. Vous pouvez saisir le code à la main.');
      } else {
        setCameraState('denied');
        setCameraMsg('La caméra n’est pas accessible. Saisissez le code à la main.');
      }
    }
  }

  async function handleCode(raw) {
    const clean = String(raw || '').replace(/\D/g, '');
    if (clean.length < 8) {
      setNotFound('Ce code semble incomplet. Vérifiez les chiffres.');
      return;
    }
    setBusy(true);
    setNotFound('');
    try {
      const product = await lookupProduct(clean);
      if (product) {
        onFound({ name: product.name, category: product.category, barcode: clean });
      } else {
        setNotFound('Produit introuvable dans la base. Saisissez-le à la main, c’est rapide.');
        setBusy(false);
      }
    } catch {
      setNotFound('Recherche impossible (pas de connexion ?). Saisissez le produit à la main.');
      setBusy(false);
    }
  }

  return (
    <Modal title="Scanner un produit" onClose={() => { stopCamera(); onClose(); }}>
      <div className="scanner">
        {cameraState === 'scanning' || cameraState === 'starting' ? (
          <div className="scanner-view">
            <video ref={videoRef} playsInline muted aria-label="Aperçu de la caméra" />
            <p className="hint">Placez le code-barres dans le cadre.</p>
          </div>
        ) : (
          <button type="button" className="btn primary block" onClick={startCamera} disabled={busy}>
            📷 Utiliser la caméra
          </button>
        )}

        {cameraMsg && <p className="notice">{cameraMsg}</p>}

        <form
          className="form"
          onSubmit={(e) => {
            e.preventDefault();
            handleCode(code);
          }}
        >
          <div className="field">
            <label htmlFor="barcode-input">Ou saisissez le code-barres</label>
            <div className="input-row">
              <input
                id="barcode-input"
                inputMode="numeric"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="ex. 3017620422003"
              />
              <button type="submit" className="btn ghost" disabled={busy || !code.trim()}>
                Rechercher
              </button>
            </div>
          </div>
        </form>

        {busy && <p className="notice" role="status">Recherche du produit…</p>}
        {notFound && (
          <div className="notice" role="status">
            <p>{notFound}</p>
            <button type="button" className="btn ghost" onClick={() => onManual(code.replace(/\D/g, ''))}>
              Saisir le produit à la main
            </button>
          </div>
        )}
      </div>
    </Modal>
  );
}
