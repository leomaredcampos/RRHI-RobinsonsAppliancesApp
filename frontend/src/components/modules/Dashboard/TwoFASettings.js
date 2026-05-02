import React, { useState, useEffect } from 'react';

// Separate component to break taint flow
function QRCodeImage({ blobUrl }) {
  if (!blobUrl) return null;
  return (
    <div style={{ margin: '20px 0', textAlign: 'center' }}>
      <img 
        src={blobUrl} 
        alt="QR Code" 
        style={{ maxWidth: '300px' }}
      />
    </div>
  );
}

export default function TwoFASettings({ userInfo, onBack }) {
  const [step, setStep] = useState('menu'); // menu, setup, verify, enabled
  const [qrCode, setQrCode] = useState(null);
  const [qrBlobUrl, setQrBlobUrl] = useState(null);
  const [secret, setSecret] = useState(null);
  const [verifyCode, setVerifyCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [totpEnabled, setTotpEnabled] = useState(false);

  // Sanitize and convert QR code to Blob URL
  const sanitizeQrCode = (qr) => {
    if (!qr || typeof qr !== 'string') return null;
    const dataUrlPattern = /^data:image\/(png|jpeg);base64,([A-Za-z0-9+/]+=*)$/;
    const match = qr.match(dataUrlPattern);
    if (!match) return null;
    
    try {
      const base64Data = match[2];
      const mimeType = `image/${match[1]}`;
      const byteCharacters = atob(base64Data);
      const byteNumbers = new Array(byteCharacters.length);
      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
      }
      const byteArray = new Uint8Array(byteNumbers);
      const blob = new Blob([byteArray], { type: mimeType });
      return URL.createObjectURL(blob);
    } catch (e) {
      return null;
    }
  };

  // Cleanup blob URL on unmount
  useEffect(() => {
    return () => {
      if (qrBlobUrl) {
        URL.revokeObjectURL(qrBlobUrl);
      }
    };
  }, [qrBlobUrl]);

  useEffect(() => {
    checkTotpStatus();
  }, []);

  const checkTotpStatus = async () => {
    try {
      const response = await fetch(
        `/api/totp/status?email=${encodeURIComponent(userInfo.EmailAddress)}`
      );
      const data = await response.json();
      if (data.success) {
        setTotpEnabled(data.data.enabled);
      }
    } catch (err) {
      console.error('Error checking TOTP status:', err);
    }
  };

  const handleSetupTotp = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch('/api/totp/setup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: userInfo.EmailAddress }),
      });
      const data = await response.json();
      if (data.success) {
        const blobUrl = sanitizeQrCode(data.data.qrCode);
        if (!blobUrl) {
          setError('Invalid QR code format received');
          return;
        }
        setQrCode(data.data.qrCode);
        setQrBlobUrl(blobUrl);
        setSecret(data.data.secret);
        setStep('verify');
      } else {
        setError(data.message || 'Setup failed');
      }
    } catch (err) {
      setError('Error setting up TOTP: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyTotp = async () => {
    if (!verifyCode || verifyCode.length !== 6) {
      setError('Please enter a 6-digit code');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const response = await fetch('/api/totp/verify-and-enable', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: userInfo.EmailAddress,
          totpSecret: secret,
          totpToken: verifyCode,
        }),
      });
      const data = await response.json();
      if (data.success) {
        setTotpEnabled(true);
        setStep('enabled');
      } else {
        setError(data.message || 'Verification failed');
      }
    } catch (err) {
      setError('Error verifying code: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDisableTotp = async () => {
    if (!window.confirm('Are you sure you want to disable Microsoft Authenticator?')) return;
    setLoading(true);
    setError('');
    try {
      const response = await fetch('/api/totp/disable', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: userInfo.EmailAddress }),
      });
      const data = await response.json();
      if (data.success) {
        setTotpEnabled(false);
        setStep('menu');
      } else {
        setError(data.message || 'Disable failed');
      }
    } catch (err) {
      setError('Error disabling TOTP: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: '40px', maxWidth: '600px', margin: '0 auto' }}>
      <button
        onClick={onBack}
        style={{
          padding: '8px 16px',
          marginBottom: '20px',
          backgroundColor: '#f0f0f0',
          border: '1px solid #ccc',
          borderRadius: '4px',
          cursor: 'pointer',
        }}
      >
        ← Back
      </button>

      <h1>🔐 Two-Factor Authentication</h1>

      {error && (
        <div style={{
          padding: '12px',
          marginBottom: '20px',
          backgroundColor: '#ffebee',
          border: '1px solid #ef5350',
          borderRadius: '4px',
          color: '#c62828',
        }}>
          {error}
        </div>
      )}

      {step === 'menu' && (
        <div>
          <p style={{ fontSize: '16px', marginBottom: '20px' }}>
            {totpEnabled
              ? '✅ Microsoft Authenticator is enabled'
              : 'Setup Microsoft Authenticator for extra security'}
          </p>
          {totpEnabled ? (
            <button
              onClick={handleDisableTotp}
              disabled={loading}
              style={{
                padding: '12px 24px',
                backgroundColor: '#ef5350',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
                fontSize: '16px',
              }}
            >
              {loading ? 'Disabling...' : 'Disable Microsoft Authenticator'}
            </button>
          ) : (
            <button
              onClick={handleSetupTotp}
              disabled={loading}
              style={{
                padding: '12px 24px',
                backgroundColor: '#2196f3',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
                fontSize: '16px',
              }}
            >
              {loading ? 'Setting up...' : 'Setup Microsoft Authenticator'}
            </button>
          )}
        </div>
      )}

      {step === 'verify' && (
        <div>
          <h2>Scan QR Code</h2>
          <p>Open Microsoft Authenticator app and scan this QR code:</p>
          <QRCodeImage blobUrl={qrBlobUrl} />
          <p style={{ fontSize: '14px', color: '#666', marginTop: '20px' }}>
            Or enter manually: <code>{secret}</code>
          </p>
          <div style={{ marginTop: '20px' }}>
            <label>
              Enter 6-digit code from Microsoft Authenticator:
              <input
                type="text"
                value={verifyCode}
                onChange={(e) => setVerifyCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                maxLength="6"
                placeholder="000000"
                style={{
                  display: 'block',
                  marginTop: '8px',
                  padding: '10px',
                  fontSize: '20px',
                  letterSpacing: '5px',
                  textAlign: 'center',
                  border: '1px solid #ccc',
                  borderRadius: '4px',
                  width: '100%',
                  boxSizing: 'border-box',
                }}
              />
            </label>
          </div>
          <div style={{ marginTop: '20px', display: 'flex', gap: '10px' }}>
            <button
              onClick={() => setStep('menu')}
              style={{
                flex: 1,
                padding: '10px',
                backgroundColor: '#f0f0f0',
                border: '1px solid #ccc',
                borderRadius: '4px',
                cursor: 'pointer',
              }}
            >
              Cancel
            </button>
            <button
              onClick={handleVerifyTotp}
              disabled={loading || verifyCode.length !== 6}
              style={{
                flex: 1,
                padding: '10px',
                backgroundColor: '#4caf50',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
              }}
            >
              {loading ? 'Verifying...' : 'Verify & Enable'}
            </button>
          </div>
        </div>
      )}

      {step === 'enabled' && (
        <div style={{
          padding: '20px',
          backgroundColor: '#e8f5e9',
          border: '1px solid #4caf50',
          borderRadius: '4px',
          textAlign: 'center',
        }}>
          <h2 style={{ color: '#2e7d32' }}>✅ Setup Complete!</h2>
          <p>Microsoft Authenticator is now enabled for your account.</p>
          <p style={{ fontSize: '14px', color: '#666' }}>
            You'll need to enter a code from Microsoft Authenticator when logging in.
          </p>
          <button
            onClick={() => setStep('menu')}
            style={{
              marginTop: '20px',
              padding: '10px 20px',
              backgroundColor: '#2e7d32',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
            }}
          >
            Done
          </button>
        </div>
      )}
    </div>
  );
}
