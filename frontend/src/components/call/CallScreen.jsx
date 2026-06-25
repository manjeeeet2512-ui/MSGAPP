import React, { useEffect, useRef } from 'react';
import { useCall } from '../../context/CallContext';

const CallScreen = () => {
  const {
    callState, callType, remoteUser, isMuted, isVideoOff, callDuration,
    localVideoRef, remoteVideoRef,
    acceptCall, rejectCall, endCall, toggleMute, toggleVideo,
  } = useCall();

  if (callState === 'idle') return null;

  const CallAvatar = ({ user, label }) => (
    <div style={{ textAlign: 'center' }}>
      {user?.avatar
        ? <img src={user.avatar} alt={user?.name} style={{ width: 96, height: 96, borderRadius: '50%', objectFit: 'cover', border: '3px solid rgba(99,102,241,0.5)', marginBottom: 16 }} />
        : <div style={{
            width: 96, height: 96, borderRadius: '50%', margin: '0 auto 16px',
            background: 'linear-gradient(135deg, var(--primary), var(--secondary))',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 40, color: 'white', fontWeight: 700,
          }}>{user?.name?.[0] || '?'}</div>
      }
      <div style={{ fontSize: 24, fontWeight: 700, color: 'white', marginBottom: 6 }}>{user?.name || 'Unknown'}</div>
      {label && <div style={{ fontSize: 14, color: 'rgba(255,255,255,0.6)' }}>{label}</div>}
    </div>
  );

  /* ─── Incoming Call ─── */
  if (callState === 'incoming') {
    return (
      <div className="call-overlay">
        <div style={{
          background: 'linear-gradient(180deg, rgba(99,102,241,0.2) 0%, transparent 100%)',
          borderRadius: 32, padding: '48px 64px', textAlign: 'center',
          border: '1px solid rgba(99,102,241,0.2)',
        }}>
          <div style={{ fontSize: 14, color: 'rgba(255,255,255,0.5)', marginBottom: 24, textTransform: 'uppercase', letterSpacing: '0.1em' }}>
            Incoming Call{callType === 'video' ? 'Video' : 'Voice'} Call
          </div>
          <CallAvatar user={remoteUser} label={null} />
          <div style={{ fontSize: 14, color: 'rgba(255,255,255,0.5)', marginTop: 8, marginBottom: 40 }}>
            {callType === 'video' ? '📹 Video' : '📞 Voice'} call
          </div>
          <div className="call-controls">
            <div style={{ textAlign: 'center' }}>
              <button className="call-btn call-btn-end" onClick={rejectCall}>📵</button>
              <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.5)', marginTop: 8 }}>Decline</div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <button className="call-btn call-btn-accept" onClick={acceptCall}>📞</button>
              <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.5)', marginTop: 8 }}>Accept</div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  /* ─── Outgoing Call ─── */
  if (callState === 'calling') {
    return (
      <div className="call-overlay">
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 14, color: 'rgba(255,255,255,0.5)', marginBottom: 24, textTransform: 'uppercase', letterSpacing: '0.1em' }}>
            Calling…
          </div>
          <CallAvatar user={remoteUser} label="Ringing…" />
          <div style={{ display: 'flex', gap: 6, justifyContent: 'center', marginTop: 20, marginBottom: 40 }}>
            {[0, 0.3, 0.6].map((d, i) => (
              <div key={i} style={{
                width: 8, height: 8, borderRadius: '50%', background: 'var(--primary-light)',
                animation: `typingBounce 1.5s ease-in-out ${d}s infinite`,
              }} />
            ))}
          </div>
          <div className="call-controls">
            <div style={{ textAlign: 'center' }}>
              <button className="call-btn call-btn-end" onClick={endCall}>📵</button>
              <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.5)', marginTop: 8 }}>Cancel</div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  /* ─── Active Voice Call ─── */
  if (callState === 'active' && callType === 'voice') {
    return (
      <div className="call-overlay">
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 13, color: 'var(--success)', marginBottom: 24, fontWeight: 600 }}>
            ● Connected · {callDuration}
          </div>
          <CallAvatar user={remoteUser} label={null} />
          <audio ref={remoteVideoRef} autoPlay style={{ display: 'none' }} />
          <div className="call-controls" style={{ marginTop: 40 }}>
            <div style={{ textAlign: 'center' }}>
              <button className={`call-btn call-btn-mute ${isMuted ? 'active' : ''}`} onClick={toggleMute}>
                {isMuted ? '🔇' : '🎙️'}
              </button>
              <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.5)', marginTop: 8 }}>
                {isMuted ? 'Unmute' : 'Mute'}
              </div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <button className="call-btn call-btn-end" onClick={endCall}>📵</button>
              <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.5)', marginTop: 8 }}>End Call</div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <button className="call-btn call-btn-mute">🔊</button>
              <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.5)', marginTop: 8 }}>Speaker</div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  /* ─── Active Video Call ─── */
  if (callState === 'active' && callType === 'video') {
    return (
      <div className="call-overlay" style={{ padding: 0, justifyContent: 'flex-start' }}>
        {/* Remote video (full screen) */}
        <div style={{ position: 'absolute', inset: 0, background: '#0a0a1a' }}>
          <video ref={remoteVideoRef} autoPlay playsInline style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        </div>

        {/* Remote user name */}
        <div style={{ position: 'absolute', top: 20, left: 24, zIndex: 10 }}>
          <div style={{ color: 'white', fontWeight: 700, fontSize: 18, textShadow: '0 2px 8px rgba(0,0,0,0.7)' }}>
            {remoteUser?.name}
          </div>
          <div style={{ color: 'var(--success)', fontSize: 13, fontWeight: 600 }}>
            ● {callDuration}
          </div>
        </div>

        {/* Local video PiP */}
        <div className="local-video-pip">
          <video ref={localVideoRef} autoPlay muted playsInline style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          {isVideoOff && (
            <div style={{
              position: 'absolute', inset: 0, background: 'var(--bg-secondary)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <span style={{ fontSize: 32 }}>📷</span>
            </div>
          )}
        </div>

        {/* Controls */}
        <div style={{
          position: 'absolute', bottom: 24, left: '50%', transform: 'translateX(-50%)',
          zIndex: 10,
        }}>
          <div className="call-controls">
            <div style={{ textAlign: 'center' }}>
              <button className={`call-btn call-btn-mute ${isMuted ? 'active' : ''}`} onClick={toggleMute}>
                {isMuted ? '🔇' : '🎙️'}
              </button>
              <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.6)', marginTop: 6 }}>{isMuted ? 'Unmute' : 'Mute'}</div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <button className="call-btn call-btn-end" onClick={endCall}>📵</button>
              <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.6)', marginTop: 6 }}>End</div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <button className={`call-btn call-btn-mute ${isVideoOff ? 'active' : ''}`} onClick={toggleVideo}>
                {isVideoOff ? '📷' : '📹'}
              </button>
              <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.6)', marginTop: 6 }}>{isVideoOff ? 'Start Video' : 'Stop Video'}</div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return null;
};

export default CallScreen;
