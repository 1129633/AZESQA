
import React, { useRef, useEffect } from 'react';
import { AudioVisualizerProps } from '../types';

const Visualizer: React.FC<AudioVisualizerProps> = ({ isListening, isThinking, audioData }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let particles: { x: number; y: number; size: number; speed: number; angle: number }[] = [];

    const initParticles = () => {
      particles = Array.from({ length: 40 }).map(() => ({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        size: Math.random() * 2 + 1,
        speed: Math.random() * 0.5 + 0.1,
        angle: Math.random() * Math.PI * 2,
      }));
    };

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const centerX = canvas.width / 2;
      const centerY = canvas.height / 2;

      // Draw background particles
      particles.forEach(p => {
        p.x += Math.cos(p.angle) * p.speed;
        p.y += Math.sin(p.angle) * p.speed;
        if (p.x < 0 || p.x > canvas.width) p.angle = Math.PI - p.angle;
        if (p.y < 0 || p.y > canvas.height) p.angle = -p.angle;

        ctx.fillStyle = isListening ? 'rgba(34, 211, 238, 0.3)' : 'rgba(168, 85, 247, 0.2)';
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      });

      // Central Orb
      const baseRadius = isThinking ? 60 + Math.sin(Date.now() / 200) * 10 : 50;
      
      // Calculate volume adjustment from audio data
      // Fixed: Replaced Math.max with spread operator (which caused type error) with a loop
      let maxVolume = 0;
      if (audioData && audioData.length > 0) {
        for (let i = 0; i < audioData.length; i++) {
          if (audioData[i] > maxVolume) {
            maxVolume = audioData[i];
          }
        }
      }
      const volumeAdjust = maxVolume * 100;
      const radius = baseRadius + volumeAdjust;

      const gradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, radius * 2);
      if (isListening) {
        gradient.addColorStop(0, 'rgba(34, 211, 238, 0.8)');
        gradient.addColorStop(0.5, 'rgba(34, 211, 238, 0.3)');
        gradient.addColorStop(1, 'rgba(34, 211, 238, 0)');
      } else {
        gradient.addColorStop(0, 'rgba(168, 85, 247, 0.6)');
        gradient.addColorStop(0.5, 'rgba(168, 85, 247, 0.2)');
        gradient.addColorStop(1, 'rgba(168, 85, 247, 0)');
      }

      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(centerX, centerY, radius * 2, 0, Math.PI * 2);
      ctx.fill();

      // Core white orb
      ctx.fillStyle = isListening ? '#ecfeff' : '#faf5ff';
      ctx.beginPath();
      ctx.arc(centerX, centerY, radius * 0.4, 0, Math.PI * 2);
      ctx.fill();

      animationFrameId = requestAnimationFrame(draw);
    };

    initParticles();
    draw();
    return () => cancelAnimationFrame(animationFrameId);
  }, [isListening, isThinking, audioData]);

  return (
    <div className="relative w-full h-full flex items-center justify-center">
      <canvas 
        ref={canvasRef} 
        width={400} 
        height={400} 
        className="max-w-full max-h-full"
      />
    </div>
  );
};

export default Visualizer;
