import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, Settings, Activity } from 'lucide-react';

const VitalSignsMonitor = () => {
  const [isRunning, setIsRunning] = useState(false);
  const [selectedRhythm, setSelectedRhythm] = useState('normal_sinus');
  const [heartRate, setHeartRate] = useState(72);
  const [spo2, setSpo2] = useState(98);
  const [systolic, setSystolic] = useState(120);
  const [diastolic, setDiastolic] = useState(80);
  const [temperature, setTemperature] = useState(98.6);
  
  const canvasRef = useRef(null);
  const animationRef = useRef(null);
  const timeRef = useRef(0);

  // Rhythm patterns and configurations
  const rhythms = {
    normal_sinus: {
      name: 'Normal Sinus Rhythm',
      hrRange: [60, 100],
      pattern: 'normal',
      irregularity: 0
    },
    sinus_arrhythmia: {
      name: 'Sinus Arrhythmia',
      hrRange: [55, 95],
      pattern: 'normal',
      irregularity: 0.3
    },
    sinus_bradycardia: {
      name: 'Sinus Bradycardia',
      hrRange: [40, 55],
      pattern: 'normal',
      irregularity: 0
    },
    svt: {
      name: 'Supraventricular Tachycardia',
      hrRange: [150, 220],
      pattern: 'narrow_complex',
      irregularity: 0
    },
    vtach: {
      name: 'Ventricular Tachycardia',
      hrRange: [150, 250],
      pattern: 'wide_complex',
      irregularity: 0.1
    },
    vfib: {
      name: 'Ventricular Fibrillation',
      hrRange: [150, 300],
      pattern: 'chaotic',
      irregularity: 1
    },
    torsades: {
      name: 'Torsades de Pointes',
      hrRange: [200, 280],
      pattern: 'torsades',
      irregularity: 0.2
    },
    hyperkalemia_mild: {
      name: 'Hyperkalemia (Mild)',
      hrRange: [60, 90],
      pattern: 'peaked_t',
      irregularity: 0
    },
    hyperkalemia_severe: {
      name: 'Hyperkalemia (Severe)',
      hrRange: [40, 70],
      pattern: 'sine_wave',
      irregularity: 0.2
    },
    first_degree_block: {
      name: '1st Degree AV Block',
      hrRange: [50, 80],
      pattern: 'prolonged_pr',
      irregularity: 0
    },
    second_degree_block: {
      name: '2nd Degree AV Block',
      hrRange: [40, 60],
      pattern: 'dropped_beats',
      irregularity: 0.4
    },
    third_degree_block: {
      name: '3rd Degree AV Block',
      hrRange: [25, 45],
      pattern: 'complete_block',
      irregularity: 0.1
    },
    asystole: {
      name: 'Asystole',
      hrRange: [0, 0],
      pattern: 'flat',
      irregularity: 0
    }
  };

  // Generate EKG waveform based on rhythm type
  const generateEKGWaveform = (canvas, time, rhythm) => {
    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;
    const centerY = height / 2;
    
    // Clear canvas
    ctx.clearRect(0, 0, width, height);
    
    // Draw grid
    ctx.strokeStyle = '#0f4c3a';
    ctx.lineWidth = 0.5;
    
    // Vertical lines
    for (let x = 0; x < width; x += 20) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
    
    // Horizontal lines
    for (let y = 0; y < height; y += 20) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }
    
    // Draw EKG waveform
    ctx.strokeStyle = '#00ff41';
    ctx.lineWidth = 2;
    ctx.beginPath();
    
    const speed = 2;
    const currentRhythm = rhythms[rhythm];
    
    for (let x = 0; x < width; x++) {
      let y = centerY;
      const t = (time + x) * speed;
      
      // Generate waveform based on pattern
      if (currentRhythm.pattern === 'normal') {
        y += generateNormalSinus(t, currentRhythm.irregularity);
      } else if (currentRhythm.pattern === 'peaked_t') {
        y += generatePeakedT(t);
      } else if (currentRhythm.pattern === 'narrow_complex') {
        y += generateNarrowComplex(t);
      } else if (currentRhythm.pattern === 'wide_complex') {
        y += generateWideComplex(t);
      } else if (currentRhythm.pattern === 'chaotic') {
        y += generateChaotic(t);
      } else if (currentRhythm.pattern === 'torsades') {
        y += generateTorsades(t);
      } else if (currentRhythm.pattern === 'sine_wave') {
        y += generateSineWave(t);
      } else if (currentRhythm.pattern === 'prolonged_pr') {
        y += generateProlongedPR(t);
      } else if (currentRhythm.pattern === 'dropped_beats') {
        y += generateDroppedBeats(t);
      } else if (currentRhythm.pattern === 'complete_block') {
        y += generateCompleteBlock(t);
      } else if (currentRhythm.pattern === 'flat') {
        y += generateFlat(t);
      } else {
        y += generateNormalSinus(t, 0);
      }
      
      if (x === 0) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
    }
    
    ctx.stroke();
  };

  // Normal sinus rhythm with UPRIGHT T-waves
  const generateNormalSinus = (t, irregularity) => {
    const beatInterval = 60 / heartRate * 100;
    const phase = (t % beatInterval) / beatInterval;
    const irregular = irregularity > 0 ? Math.sin(t * 0.01) * irregularity * 20 : 0;
    
    if (phase < 0.1) return Math.sin(phase * Math.PI * 10) * 5; // P wave
    if (phase < 0.2) return 0; // PR segment
    if (phase < 0.25) return -Math.sin((phase - 0.2) * Math.PI * 20) * 100; // Q wave
    if (phase < 0.3) return Math.sin((phase - 0.25) * Math.PI * 20) * 120; // R wave
    if (phase < 0.35) return -Math.sin((phase - 0.3) * Math.PI * 20) * 20; // S wave
    if (phase < 0.5) return 0; // ST segment
    if (phase >= 0.5 && phase < 0.7) {
      // T wave - FIXED to be upright (negative values go up in canvas coordinates)
      const tPhase = (phase - 0.5) / 0.2;
      return -Math.sin(tPhase * Math.PI) * 25; // UPRIGHT T-wave
    }
    return irregular;
  };

  // Hyperkalemia with tall peaked T-waves
  const generatePeakedT = (t) => {
    const beatInterval = 60 / heartRate * 100;
    const phase = (t % beatInterval) / beatInterval;
    
    if (phase < 0.1) return Math.sin(phase * Math.PI * 10) * 5; // P wave
    if (phase < 0.2) return 0; // PR segment
    if (phase < 0.25) return -Math.sin((phase - 0.2) * Math.PI * 20) * 100; // Q wave
    if (phase < 0.3) return Math.sin((phase - 0.25) * Math.PI * 20) * 120; // R wave
    if (phase < 0.35) return -Math.sin((phase - 0.3) * Math.PI * 20) * 20; // S wave
    if (phase < 0.5) return 0; // ST segment
    if (phase >= 0.5 && phase < 0.7) {
      // Peaked T wave - tall and upright
      const tPhase = (phase - 0.5) / 0.2;
      return -Math.sin(tPhase * Math.PI) * 70; // TALL PEAKED upright T-wave
    }
    return 0;
  };

  const generateNarrowComplex = (t) => {
    const beatInterval = 60 / heartRate * 100;
    const phase = (t % beatInterval) / beatInterval;
    
    if (phase < 0.15) return Math.sin(phase * Math.PI * 6.67) * 80;
    if (phase < 0.25) return -Math.sin((phase - 0.15) * Math.PI * 10) * 15;
    if (phase < 0.4) return Math.sin((phase - 0.25) * Math.PI * 6.67) * 20;
    return 0;
  };

  const generateWideComplex = (t) => {
    const beatInterval = 60 / heartRate * 100;
    const phase = (t % beatInterval) / beatInterval;
    
    if (phase < 0.3) return Math.sin(phase * Math.PI * 3.33) * 100;
    if (phase < 0.6) return -Math.sin((phase - 0.3) * Math.PI * 3.33) * 40;
    return Math.sin(t * 0.1) * 5;
  };

  const generateChaotic = (t) => {
    return (Math.random() - 0.5) * 120 + Math.sin(t * 0.3) * 30;
  };

  const generateTorsades = (t) => {
    const beatInterval = 60 / heartRate * 100;
    const phase = (t % beatInterval) / beatInterval;
    
    // Characteristic "twisting" amplitude that changes over time
    const twistCycle = Math.sin(t * 0.02) * 0.5 + 0.5; // Slow oscillation between 0 and 1
    const amplitude = (twistCycle * 120) + 20; // Varies between 20 and 140
    
    // Create polymorphic ventricular complexes
    const baseWave = Math.sin(phase * Math.PI * 4) * amplitude;
    const twist = Math.sin(t * 0.05 + phase * Math.PI * 8) * (amplitude * 0.3);
    
    return baseWave + twist + (Math.random() - 0.5) * 15;
  };

  const generateSineWave = (t) => {
    const beatInterval = 60 / heartRate * 100;
    return Math.sin((t / beatInterval) * Math.PI * 2) * 60;
  };

  const generateProlongedPR = (t) => {
    const beatInterval = 60 / heartRate * 100;
    const phase = (t % beatInterval) / beatInterval;
    
    if (phase < 0.1) return Math.sin(phase * Math.PI * 10) * 5;
    if (phase < 0.3) return 0; // Prolonged PR interval
    if (phase < 0.35) return -Math.sin((phase - 0.3) * Math.PI * 20) * 100;
    if (phase < 0.4) return Math.sin((phase - 0.35) * Math.PI * 20) * 120;
    if (phase < 0.45) return -Math.sin((phase - 0.4) * Math.PI * 20) * 20;
    if (phase < 0.6) return 0;
    if (phase < 0.8) return -Math.sin((phase - 0.6) * Math.PI * 5) * 25; // Upright T-wave
    return 0;
  };

  const generateDroppedBeats = (t) => {
    const beatInterval = 60 / heartRate * 100;
    const beatNumber = Math.floor(t / beatInterval);
    
    // Drop every 3rd or 4th beat
    if (beatNumber % 3 === 0 || beatNumber % 4 === 0) {
      return Math.sin(t * 0.01) * 2; // Just noise
    }
    
    return generateNormalSinus(t, 0);
  };

  const generateCompleteBlock = (t) => {
    const pInterval = 60 / 75 * 100; // P waves at 75 bpm
    const qrsInterval = 60 / heartRate * 100; // QRS at escape rate
    
    const pPhase = (t % pInterval) / pInterval;
    const qrsPhase = (t % qrsInterval) / qrsInterval;
    
    let wave = 0;
    
    // P waves
    if (pPhase < 0.1) wave += Math.sin(pPhase * Math.PI * 10) * 5;
    
    // Independent QRS complexes
    if (qrsPhase < 0.05) wave += -Math.sin(qrsPhase * Math.PI * 20) * 100;
    else if (qrsPhase < 0.1) wave += Math.sin((qrsPhase - 0.05) * Math.PI * 20) * 120;
    else if (qrsPhase < 0.15) wave += -Math.sin((qrsPhase - 0.1) * Math.PI * 20) * 20;
    
    return wave;
  };

  const generateFlat = (t) => {
    return Math.sin(t * 0.05) * 2; // Minimal artifact
  };

  // Animation loop
  useEffect(() => {
    if (isRunning && canvasRef.current) {
      const animate = () => {
        timeRef.current += 1;
        generateEKGWaveform(canvasRef.current, timeRef.current, selectedRhythm);
        animationRef.current = requestAnimationFrame(animate);
      };
      animate();
    } else if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
    }

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [isRunning, selectedRhythm, heartRate]);

  // Update vital signs based on selected rhythm
  useEffect(() => {
    const rhythm = rhythms[selectedRhythm];
    const [minHR, maxHR] = rhythm.hrRange;
    setHeartRate(minHR === 0 ? 0 : Math.floor(Math.random() * (maxHR - minHR + 1)) + minHR);
    
    // Adjust other vitals based on rhythm
    if (selectedRhythm === 'asystole') {
      setSpo2(0);
      setSystolic(0);
      setDiastolic(0);
    } else if (selectedRhythm.includes('vtach') || selectedRhythm === 'vfib') {
      setSpo2(Math.floor(Math.random() * 10) + 85);
      setSystolic(Math.floor(Math.random() * 30) + 70);
      setDiastolic(Math.floor(Math.random() * 20) + 40);
    } else {
      setSpo2(Math.floor(Math.random() * 4) + 96);
      setSystolic(Math.floor(Math.random() * 40) + 110);
      setDiastolic(Math.floor(Math.random() * 20) + 70);
    }
  }, [selectedRhythm]);

  const toggleMonitor = () => {
    setIsRunning(!isRunning);
  };

  return (
    <div className="min-h-screen bg-black text-green-400 p-4 font-mono">
      {/* Header */}
      <div className="flex justify-between items-center mb-6 border-b border-green-800 pb-4">
        <div className="flex items-center gap-3">
          <Activity className="w-8 h-8" />
          <h1 className="text-2xl font-bold">MEDICAL VITAL SIGNS MONITOR</h1>
        </div>
        <div className="flex items-center gap-4">
          <select
            value={selectedRhythm}
            onChange={(e) => setSelectedRhythm(e.target.value)}
            className="bg-gray-900 border border-green-600 rounded px-3 py-2 text-green-400"
          >
            {Object.entries(rhythms).map(([key, rhythm]) => (
              <option key={key} value={key}>
                {rhythm.name}
              </option>
            ))}
          </select>
          <button
            onClick={toggleMonitor}
            className={`flex items-center gap-2 px-4 py-2 rounded transition-colors ${
              isRunning
                ? 'bg-red-600 hover:bg-red-700'
                : 'bg-green-600 hover:bg-green-700'
            }`}
          >
            {isRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            {isRunning ? 'PAUSE' : 'START'}
          </button>
        </div>
      </div>

      {/* Main Monitor Display */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* EKG Display */}
        <div className="lg:col-span-2 bg-gray-900 border border-green-600 rounded-lg p-4">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold">EKG RHYTHM - {rhythms[selectedRhythm].name}</h2>
            <div className="text-right">
              <div className="text-3xl font-bold">{heartRate}</div>
              <div className="text-sm">BPM</div>
            </div>
          </div>
          <canvas
            ref={canvasRef}
            width={800}
            height={300}
            className="w-full bg-black border border-green-700 rounded"
          />
        </div>

        {/* Vital Signs Panel */}
        <div className="space-y-4">
          {/* Heart Rate */}
          <div className="bg-gray-900 border border-green-600 rounded-lg p-4">
            <h3 className="text-lg font-semibold mb-2">HEART RATE</h3>
            <div className="text-4xl font-bold text-center">
              {heartRate}
              <span className="text-lg ml-2">BPM</span>
            </div>
          </div>

          {/* SpO2 */}
          <div className="bg-gray-900 border border-blue-600 rounded-lg p-4 text-blue-400">
            <h3 className="text-lg font-semibold mb-2">OXYGEN SATURATION</h3>
            <div className="text-4xl font-bold text-center">
              {spo2}
              <span className="text-lg ml-2">%</span>
            </div>
          </div>

          {/* Blood Pressure */}
          <div className="bg-gray-900 border border-red-600 rounded-lg p-4 text-red-400">
            <h3 className="text-lg font-semibold mb-2">BLOOD PRESSURE</h3>
            <div className="text-4xl font-bold text-center">
              {systolic}/{diastolic}
              <div className="text-lg">mmHg</div>
            </div>
          </div>

          {/* Temperature */}
          <div className="bg-gray-900 border border-yellow-600 rounded-lg p-4 text-yellow-400">
            <h3 className="text-lg font-semibold mb-2">TEMPERATURE</h3>
            <div className="text-4xl font-bold text-center">
              {temperature}°
              <span className="text-lg ml-2">F</span>
            </div>
          </div>
        </div>
      </div>

      {/* Status Bar */}
      <div className="mt-6 flex justify-between items-center text-sm border-t border-green-800 pt-4">
        <div>Status: {isRunning ? 'MONITORING' : 'STANDBY'}</div>
        <div>Rhythm: {rhythms[selectedRhythm].name}</div>
        <div>Simulator Mode: TRAINING</div>
      </div>
    </div>
  );
};

export default VitalSignsMonitor;