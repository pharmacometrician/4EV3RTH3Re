import { useState, useCallback } from 'react';
import { SketchFrame } from './SketchFrame';
import { MoodInput } from './MoodInput';
import { ReactionBar } from './ReactionBar';
import { generateSketch, applyReaction } from '../agent';
import type { Mood, AgentState, Reaction } from '../types';
import './App.css';

// Shown before the user submits their first mood
const IDLE_SKETCH = `
let angleX = 0;
let angleY = 0;
let particles = [];
const NUM_PARTICLES = 800;
const RADIUS = 180;

function setup() {
  createCanvas(windowWidth, windowHeight, WEBGL);
  colorMode(HSB, 360, 100, 100, 100);
  noStroke();

  // Distribute particles evenly on a sphere using golden angle
  let goldenAngle = PI * (3 - sqrt(5));
  for (let i = 0; i < NUM_PARTICLES; i++) {
    let y = 1 - (i / (NUM_PARTICLES - 1)) * 2;
    let r = sqrt(1 - y * y);
    let theta = goldenAngle * i;
    particles.push({
      x: cos(theta) * r,
      y: y,
      z: sin(theta) * r,
      hue: map(i, 0, NUM_PARTICLES, 180, 300),
      size: random(2, 5),
      phase: random(TWO_PI),
    });
  }
}

function draw() {
  background(0, 0, 6, 18);

  // Subtle ambient light + directional glow
  ambientLight(20, 20, 30);
  pointLight(260, 60, 90, 100, -200, 300, 400);

  angleX += 0.004;
  angleY += 0.007;
  rotateX(angleX);
  rotateY(angleY);

  let t = frameCount * 0.015;

  for (let p of particles) {
    let pulse = 1 + sin(t + p.phase) * 0.06;
    let px = p.x * RADIUS * pulse;
    let py = p.y * RADIUS * pulse;
    let pz = p.z * RADIUS * pulse;

    push();
    translate(px, py, pz);
    let brightness = map(pz, -RADIUS, RADIUS, 55, 100);
    fill(p.hue, 65, brightness, 88);
    sphere(p.size);
    pop();
  }
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}
`;

export function App() {
  const [mood, setMood] = useState<Mood | null>(null);
  const [sketchCode, setSketchCode] = useState<string>(IDLE_SKETCH);
  const [agentState, setAgentState] = useState<AgentState | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleMood = useCallback(async (incoming: Mood) => {
    setError(null);
    setLoading(true);
    setMood(incoming);

    try {
      // New mood resets session state
      const { code, nextState } = await generateSketch(incoming, null);
      setSketchCode(code);
      setAgentState(nextState);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Generation failed');
    } finally {
      setLoading(false);
    }
  }, []);

  const handleReaction = useCallback(async (reaction: Reaction) => {
    if (!agentState || !mood) return;
    setError(null);
    setLoading(true);

    try {
      const stateWithReaction = applyReaction(agentState, reaction);
      const { code, nextState } = await generateSketch(mood, stateWithReaction);
      setSketchCode(code);
      setAgentState(nextState);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Generation failed');
    } finally {
      setLoading(false);
    }
  }, [agentState, mood]);

  return (
    <div className="app">
      <div className="sketch-pane">
        <SketchFrame
          code={sketchCode}
          onError={(msg) => setError(msg)}
        />
      </div>

      <div className="overlay">
        <header className="brand">
          4EV3RTH3Re
          {loading && <span className="generating"> generating...</span>}
        </header>

        {error && <div className="error-banner">{error}</div>}

        <div className="controls">
          {mood && (
            <div className="current-mood">
              mood: <span>{mood}</span>
            </div>
          )}
          {agentState && (
            <ReactionBar onReact={handleReaction} disabled={loading} />
          )}
          <MoodInput onSubmit={handleMood} disabled={loading} />
        </div>
      </div>
    </div>
  );
}
