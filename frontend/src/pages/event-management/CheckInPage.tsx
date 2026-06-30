import { useState, useEffect, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { checkInApi, registrationApi } from '@/services';
import { formatDate, getStatusColor } from '@/lib/utils';
import toast from 'react-hot-toast';

declare global {
  interface Window {
    Html5Qrcode: any;
  }
}

export default function CheckInPage() {
  const { id } = useParams<{ id: string }>();
  const queryClient = useQueryClient();
  const [mode, setMode] = useState<'scanner' | 'manual' | 'list'>('list');
  const [scannerResult, setScannerResult] = useState<any>(null);
  const [manualEmail, setManualEmail] = useState('');
  const scannerRef = useRef<any>(null);
  const [html5QrLoaded, setHtml5QrLoaded] = useState(false);

  const { data: attendance } = useQuery({
    queryKey: ['attendance-stats', id],
    queryFn: () => checkInApi.getAttendanceStats(id!),
    enabled: !!id,
    refetchInterval: 10000,
  });

  const { data: checkins } = useQuery({
    queryKey: ['checkins', id],
    queryFn: () => checkInApi.getEventCheckIns(id!),
    enabled: !!id,
    refetchInterval: 15000,
  });

  useEffect(() => {
    const script = document.createElement('script');
    script.src = 'https://unpkg.com/html5-qrcode';
    script.onload = () => setHtml5QrLoaded(true);
    document.body.appendChild(script);
    return () => { document.body.removeChild(script); };
  }, []);

  const startScanner = async () => {
    if (!html5QrLoaded) return;
    try {
      const html5QrCode = new window.Html5Qrcode('reader');
      scannerRef.current = html5QrCode;
      await html5QrCode.start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 250, height: 250 } },
        async (decodedText: string) => {
          await html5QrCode.stop();
          setScannerResult(decodedText);
          try {
            const result = await checkInApi.verifyQR(decodedText);
            setScannerResult(result);
          } catch (err: any) {
            toast.error('Invalid QR code');
            setScannerResult(null);
          }
        },
        () => {}
      );
    } catch (err) {
      toast.error('Camera access denied');
    }
  };

  const handleCheckIn = async (registrationId: string) => {
    try {
      const result = await checkInApi.checkIn(registrationId, { isLateEntry: false });
      toast.success(result.duplicate ? 'Already checked in' : 'Check-in successful');
      queryClient.invalidateQueries({ queryKey: ['checkins', id] });
      queryClient.invalidateQueries({ queryKey: ['attendance-stats', id] });
      setScannerResult(null);
      setMode('list');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Check-in failed');
    }
  };

  const stopScanner = () => {
    if (scannerRef.current) {
      scannerRef.current.stop().catch(() => {});
      scannerRef.current = null;
    }
    setScannerResult(null);
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-heading font-bold">Check-in</h1>
          <p className="text-white/40">Scan QR codes to verify attendance</p>
        </div>
      </div>

      {/* Attendance Stats */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="glass-card p-4 text-center">
          <p className="text-3xl font-bold text-primary-400">{attendance?.checkedIn || 0}</p>
          <p className="text-xs text-white/40">Checked In</p>
        </div>
        <div className="glass-card p-4 text-center">
          <p className="text-3xl font-bold">{attendance?.total || 0}</p>
          <p className="text-xs text-white/40">Total Registered</p>
        </div>
        <div className="glass-card p-4 text-center">
          <p className="text-3xl font-bold text-success">{attendance?.attendanceRate || 0}%</p>
          <p className="text-xs text-white/40">Rate</p>
        </div>
      </div>

      {/* Mode buttons */}
      <div className="flex gap-3 mb-6">
        <button onClick={() => { setMode('scanner'); startScanner(); }}
          className={`btn-${mode === 'scanner' ? 'primary' : 'secondary'}`}>📷 Scan QR</button>
        <button onClick={() => setMode('list')}
          className={`btn-${mode === 'list' ? 'primary' : 'secondary'}`}>📋 Check-ins</button>
      </div>

      {/* Scanner */}
      {mode === 'scanner' && (
        <div className="glass-card p-6">
          {!scannerResult ? (
            <>
              <div id="reader" className="w-full max-w-sm mx-auto" />
              <button onClick={stopScanner} className="btn-danger mt-4 w-full">Stop Scanner</button>
            </>
          ) : (
            <div className="text-center">
              <div className={`w-20 h-20 rounded-full mx-auto mb-4 flex items-center justify-center text-3xl
                ${scannerResult.duplicate ? 'bg-warning-500/20' : 'bg-success-500/20'}`}>
                {scannerResult.duplicate ? '⚠️' : '✅'}
              </div>
              <h3 className="text-xl font-semibold mb-2">{scannerResult.user?.firstName} {scannerResult.user?.lastName}</h3>
              <p className="text-white/40 mb-1">{scannerResult.ticket?.name}</p>
              <p className="text-sm text-white/30 mb-4">{scannerResult.event?.title}</p>
              {scannerResult.duplicate ? (
                <p className="text-warning mb-4">Already checked in at {formatDate(scannerResult.checkIn?.checkInTime)}</p>
              ) : (
                <button onClick={() => handleCheckIn(scannerResult.id)} className="btn-primary">
                  Confirm Check-in
                </button>
              )}
              <button onClick={() => setScannerResult(null)} className="btn-secondary mt-3 w-full">Scan Another</button>
            </div>
          )}
        </div>
      )}

      {/* Check-in List */}
      {mode === 'list' && (
        <div className="glass-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-white/40 border-b border-white/5">
                  <th className="text-left py-3 px-4">Attendee</th>
                  <th className="text-left py-3 px-4">Ticket</th>
                  <th className="text-center py-3 px-4">Method</th>
                  <th className="text-center py-3 px-4">Late</th>
                  <th className="text-right py-3 px-4">Time</th>
                </tr>
              </thead>
              <tbody>
                {checkins?.checkIns?.map((ci: any) => (
                  <tr key={ci.id} className="border-b border-white/5 hover:bg-white/5">
                    <td className="py-3 px-4">
                      <span className="font-medium">{ci.user?.firstName} {ci.user?.lastName}</span>
                    </td>
                    <td className="py-3 px-4 text-white/60">{ci.registration?.ticket?.name}</td>
                    <td className="text-center py-3 px-4">
                      <span className="chip text-xs bg-primary-500/20 text-primary-300">{ci.method}</span>
                    </td>
                    <td className="text-center py-3 px-4">
                      {ci.isLateEntry ? <span className="text-warning">⚠️</span> : <span className="text-success">✓</span>}
                    </td>
                    <td className="text-right py-3 px-4 text-white/40">{formatDate(ci.checkInTime)}</td>
                  </tr>
                ))}
                {(!checkins?.checkIns || checkins.checkIns.length === 0) && (
                  <tr><td colSpan={5} className="text-center py-8 text-white/40">No check-ins yet</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
