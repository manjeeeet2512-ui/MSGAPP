import React, { createContext, useContext, useState, useRef, useEffect, useCallback } from 'react';
import { getSocket } from '../utils/socket';
import { useAuth } from './AuthContext';
import toast from 'react-hot-toast';

const CallContext = createContext(null);

const ICE_SERVERS = {
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
  ],
};

export const CallProvider = ({ children }) => {
  const { user } = useAuth();
  const [callState, setCallState] = useState('idle'); // idle | calling | incoming | active
  const [callType, setCallType] = useState('voice'); // voice | video
  const [remoteUser, setRemoteUser] = useState(null);
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);
  const [callDuration, setCallDuration] = useState(0);

  const peerRef = useRef(null);
  const localStreamRef = useRef(null);
  const remoteStreamRef = useRef(null);
  const localVideoRef = useRef(null);
  const remoteVideoRef = useRef(null);
  const durationRef = useRef(null);

  useEffect(() => {
    const socket = getSocket();
    if (!socket) return;

    const onIncoming = ({ callerId, callerInfo, callType: ct, offer }) => {
      setRemoteUser({ ...callerInfo, _id: callerId });
      setCallType(ct);
      setCallState('incoming');
      // Store offer for answer
      peerRef.current = { pendingOffer: offer };
    };

    const onAccepted = async ({ answer }) => {
      if (peerRef.current?.setRemoteDescription) {
        await peerRef.current.setRemoteDescription(new RTCSessionDescription(answer));
      }
      setCallState('active');
      startTimer();
    };

    const onRejected = () => {
      toast('Call declined', { icon: '📵' });
      cleanup();
    };

    const onEnded = () => {
      toast('Call ended', { icon: '📞' });
      cleanup();
    };

    const onIceCandidate = ({ candidate }) => {
      peerRef.current?.addIceCandidate?.(new RTCIceCandidate(candidate));
    };

    const onUnavailable = () => {
      toast.error('User is offline or unavailable');
      cleanup();
    };

    socket.on('call:incoming', onIncoming);
    socket.on('call:accepted', onAccepted);
    socket.on('call:rejected', onRejected);
    socket.on('call:ended', onEnded);
    socket.on('call:ice-candidate', onIceCandidate);
    socket.on('call:unavailable', onUnavailable);

    return () => {
      socket.off('call:incoming', onIncoming);
      socket.off('call:accepted', onAccepted);
      socket.off('call:rejected', onRejected);
      socket.off('call:ended', onEnded);
      socket.off('call:ice-candidate', onIceCandidate);
      socket.off('call:unavailable', onUnavailable);
    };
  }, [user]);

  const startTimer = () => {
    setCallDuration(0);
    durationRef.current = setInterval(() => setCallDuration((d) => d + 1), 1000);
  };

  const cleanup = () => {
    clearInterval(durationRef.current);
    localStreamRef.current?.getTracks().forEach((t) => t.stop());
    peerRef.current?.close?.();
    peerRef.current = null;
    localStreamRef.current = null;
    setCallState('idle');
    setRemoteUser(null);
    setCallDuration(0);
    setIsMuted(false);
    setIsVideoOff(false);
  };

  const initiateCall = useCallback(async (targetUser, type = 'voice') => {
    const socket = getSocket();
    if (!socket) return;

    setRemoteUser(targetUser);
    setCallType(type);
    setCallState('calling');

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: true,
        video: type === 'video',
      });
      localStreamRef.current = stream;
      if (localVideoRef.current) localVideoRef.current.srcObject = stream;

      const peer = new RTCPeerConnection(ICE_SERVERS);
      peerRef.current = peer;

      stream.getTracks().forEach((t) => peer.addTrack(t, stream));

      peer.onicecandidate = ({ candidate }) => {
        if (candidate) socket.emit('call:ice-candidate', { targetUserId: targetUser._id, candidate });
      };

      peer.ontrack = ({ streams: [remoteStream] }) => {
        remoteStreamRef.current = remoteStream;
        if (remoteVideoRef.current) remoteVideoRef.current.srcObject = remoteStream;
      };

      const offer = await peer.createOffer();
      await peer.setLocalDescription(offer);

      socket.emit('call:initiate', {
        targetUserId: targetUser._id,
        callType: type,
        offer,
        callerInfo: { name: user.name, avatar: user.avatar },
      });
    } catch (err) {
      toast.error('Could not access microphone/camera');
      cleanup();
    }
  }, [user]);

  const acceptCall = useCallback(async () => {
    const socket = getSocket();
    if (!socket || !peerRef.current?.pendingOffer) return;

    const pendingOffer = peerRef.current.pendingOffer;

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: true,
        video: callType === 'video',
      });
      localStreamRef.current = stream;
      if (localVideoRef.current) localVideoRef.current.srcObject = stream;

      const peer = new RTCPeerConnection(ICE_SERVERS);
      peerRef.current = peer;

      stream.getTracks().forEach((t) => peer.addTrack(t, stream));

      peer.onicecandidate = ({ candidate }) => {
        if (candidate) socket.emit('call:ice-candidate', { targetUserId: remoteUser._id, candidate });
      };

      peer.ontrack = ({ streams: [remoteStream] }) => {
        remoteStreamRef.current = remoteStream;
        if (remoteVideoRef.current) remoteVideoRef.current.srcObject = remoteStream;
      };

      await peer.setRemoteDescription(new RTCSessionDescription(pendingOffer));
      const answer = await peer.createAnswer();
      await peer.setLocalDescription(answer);

      socket.emit('call:accept', { callerId: remoteUser._id, answer });
      setCallState('active');
      startTimer();
    } catch (err) {
      toast.error('Could not accept call');
      cleanup();
    }
  }, [callType, remoteUser]);

  const rejectCall = useCallback(() => {
    const socket = getSocket();
    socket?.emit('call:reject', { callerId: remoteUser?._id });
    cleanup();
  }, [remoteUser]);

  const endCall = useCallback(() => {
    const socket = getSocket();
    socket?.emit('call:end', { targetUserId: remoteUser?._id });
    cleanup();
  }, [remoteUser]);

  const toggleMute = () => {
    if (localStreamRef.current) {
      localStreamRef.current.getAudioTracks().forEach((t) => (t.enabled = isMuted));
      setIsMuted(!isMuted);
    }
  };

  const toggleVideo = () => {
    if (localStreamRef.current) {
      localStreamRef.current.getVideoTracks().forEach((t) => (t.enabled = isVideoOff));
      setIsVideoOff(!isVideoOff);
    }
  };

  const formatDuration = (secs) => {
    const m = Math.floor(secs / 60).toString().padStart(2, '0');
    const s = (secs % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  return (
    <CallContext.Provider value={{
      callState, callType, remoteUser, isMuted, isVideoOff,
      callDuration: formatDuration(callDuration),
      localVideoRef, remoteVideoRef,
      initiateCall, acceptCall, rejectCall, endCall,
      toggleMute, toggleVideo,
    }}>
      {children}
    </CallContext.Provider>
  );
};

export const useCall = () => {
  const ctx = useContext(CallContext);
  if (!ctx) throw new Error('useCall must be inside CallProvider');
  return ctx;
};
