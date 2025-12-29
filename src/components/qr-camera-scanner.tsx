import { useEffect, useRef, useState } from 'react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { X, Camera, AlertCircle, Keyboard } from 'lucide-react';
import jsQR from 'jsqr';
import { toast } from 'sonner@2.0.3';
import { Input } from './ui/input';

interface QRCameraScannerProps {
  onScan: (data: string) => void;
  onClose: () => void;
}

export function QRCameraScanner({ onScan, onClose }: QRCameraScannerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [scanning, setScanning] = useState(false);
  const [error, setError] = useState<string>('');
  const [showManualEntry, setShowManualEntry] = useState(false);
  const [manualInput, setManualInput] = useState('');
  const animationFrameRef = useRef<number>();

  useEffect(() => {
    startCamera();
    return () => {
      stopCamera();
    };
  }, []);

  const startCamera = async () => {
    try {
      setError(''); // Clear any previous errors
      
      // Check if getUserMedia is available
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setError('Camera access is not supported in this browser. Please use a modern browser like Chrome, Firefox, or Safari.');
        toast.error('Camera Not Supported', {
          description: 'Please use a modern browser',
          duration: 4000
        });
        return;
      }

      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' } // Use back camera on mobile
      });
      
      setStream(mediaStream);
      setError(''); // Clear error on success
      
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
        videoRef.current.play();
        setScanning(true);
        scanQRCode();
      }
    } catch (err: any) {
      console.error('Error accessing camera:', err);
      
      // Provide specific error messages
      let errorMessage = 'Unable to access camera. ';
      
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        errorMessage += 'Camera permission was denied. Please enable camera access in your browser settings.';
        toast.error('Camera Permission Denied', {
          description: 'Please enable camera access in your browser settings',
          duration: 5000
        });
      } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
        errorMessage += 'No camera found on this device.';
        toast.error('No Camera Found', {
          description: 'No camera detected on your device',
          duration: 4000
        });
      } else if (err.name === 'NotReadableError' || err.name === 'TrackStartError') {
        errorMessage += 'Camera is already in use by another application.';
        toast.error('Camera In Use', {
          description: 'Please close other apps using the camera',
          duration: 4000
        });
      } else {
        errorMessage += 'Please check your camera permissions and try again.';
        toast.error('Camera Access Error', {
          description: 'Unable to access camera',
          duration: 4000
        });
      }
      
      setError(errorMessage);
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
    }
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
    }
  };

  const scanQRCode = () => {
    if (!videoRef.current || !canvasRef.current || !scanning) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const context = canvas.getContext('2d');

    if (!context) return;

    if (video.readyState === video.HAVE_ENOUGH_DATA) {
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      context.drawImage(video, 0, 0, canvas.width, canvas.height);
      
      const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
      const code = jsQR(imageData.data, imageData.width, imageData.height);

      if (code && code.data) {
        // QR code detected!
        setScanning(false);
        stopCamera();
        onScan(code.data);
        return;
      }
    }

    // Continue scanning
    animationFrameRef.current = requestAnimationFrame(scanQRCode);
  };

  return (
    <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4">
      <Card className="bg-white max-w-2xl w-full p-6 relative">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => {
            stopCamera();
            onClose();
          }}
          className="absolute top-4 right-4 z-10"
        >
          <X className="w-5 h-5" />
        </Button>

        <div className="space-y-4">
          <div className="text-center">
            <div className="flex items-center justify-center gap-2 mb-2">
              <Camera className="w-6 h-6 text-orange-600" />
              <h2 className="text-xl">Scan QR Code</h2>
            </div>
            <p className="text-sm text-gray-600">
              Position the QR code within the camera view
            </p>
          </div>

          {error ? (
            <div className="bg-red-50 border border-red-200 rounded-lg p-6 space-y-4">
              <div className="flex items-start gap-3">
                <AlertCircle className="w-6 h-6 text-red-600 flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <h3 className="font-semibold text-red-900 mb-2">Camera Access Issue</h3>
                  <p className="text-sm text-red-800 mb-4">{error}</p>
                  
                  <div className="bg-white rounded-lg p-4 text-sm space-y-2 mb-4">
                    <p className="font-semibold text-gray-900">💡 How to enable camera access:</p>
                    <ul className="list-disc list-inside text-gray-700 space-y-1 ml-2">
                      <li>Click the camera icon in your browser's address bar</li>
                      <li>Select "Allow" when prompted for camera permission</li>
                      <li>Refresh the page if needed</li>
                      <li>Or manually enter the QR number instead</li>
                    </ul>
                  </div>
                  
                  <div className="flex gap-2">
                    <Button
                      onClick={startCamera}
                      className="bg-orange-600 hover:bg-orange-700 gap-2"
                      size="sm"
                    >
                      <Camera className="w-4 h-4" />
                      Try Again
                    </Button>
                    <Button
                      onClick={() => {
                        stopCamera();
                        onClose();
                      }}
                      variant="outline"
                      size="sm"
                    >
                      Close
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="relative bg-black rounded-lg overflow-hidden" style={{ aspectRatio: '4/3' }}>
              <video
                ref={videoRef}
                className="w-full h-full object-cover"
                playsInline
                muted
              />
              <canvas
                ref={canvasRef}
                className="hidden"
              />
              
              {/* Scanning overlay */}
              {scanning && (
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-64 h-64 border-4 border-orange-500 rounded-lg relative animate-pulse">
                    <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-orange-500"></div>
                    <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-orange-500"></div>
                    <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-orange-500"></div>
                    <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-orange-500"></div>
                  </div>
                </div>
              )}
            </div>
          )}

          <div className="text-center text-sm text-gray-500">
            <p>📱 Point your camera at the QR code on the pass</p>
          </div>

          <div className="flex justify-center">
            <Button
              onClick={() => setShowManualEntry(true)}
              variant="outline"
              size="sm"
            >
              <Keyboard className="w-4 h-4" />
              Manual Entry
            </Button>
          </div>

          {showManualEntry && (
            <div className="mt-4">
              <Input
                value={manualInput}
                onChange={(e) => setManualInput(e.target.value)}
                placeholder="Enter QR code number"
                className="w-full"
              />
              <div className="flex justify-end mt-2">
                <Button
                  onClick={() => {
                    onScan(manualInput);
                    onClose();
                  }}
                  className="bg-orange-600 hover:bg-orange-700"
                  size="sm"
                >
                  Submit
                </Button>
              </div>
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}