import { useEffect, useRef } from 'react';

interface CyberBackgroundProps {
  role: 'student' | 'professor' | 'admin' | 'landing';
}

interface DistantTower {
  x: number;
  width: number;
  height: number;
  beaconRate: number;
}

interface MidgroundAcademy {
  name: string;
  xOffset: number; // Offset from screen horizontal center
  width: number;
  height: number;
  color: string; // RGB values for theme accent
  type: 'tower' | 'dome' | 'monolith' | 'plaza' | 'cylindrical';
}

interface HoverPod {
  x: number;
  lane: number;
  direction: number;
  speed: number;
  color: string;
  width: number;
  height: number;
  trail: { x: number; y: number }[];
}

interface AIDrone {
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  speed: number;
  scanAngle: number;
}

export default function CyberBackground({ role }: CyberBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  // Camera state tracking (smooth horizontal parallax)
  const cameraRef = useRef({ x: 0, y: 0, targetX: 0, targetY: 0 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let bgTowers: DistantTower[] = [];
    let academies: MidgroundAcademy[] = [];
    let hoverPods: HoverPod[] = [];
    let drones: AIDrone[] = [];

    let centerX = canvas.width / 2;

    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      centerX = canvas.width / 2;
      
      initCyberCity();
    };

    const initCyberCity = () => {
      // 1. Spawns 12 far background skyscraper silhouettes
      bgTowers = [];
      const bgCount = 12;
      const step = canvas.width / bgCount;
      for (let i = 0; i < bgCount; i++) {
        bgTowers.push({
          x: i * step + (Math.random() - 0.5) * 50,
          width: 50 + Math.random() * 50,
          height: 180 + Math.random() * 220,
          beaconRate: 0.003 + Math.random() * 0.003
        });
      }

      // 2. Define 8 highly detailed Midground Academies
      academies = [
        {
          name: 'CS QUANTUM TOWER',
          xOffset: -480,
          width: 75,
          height: 310,
          color: '6, 182, 212', // Cyan
          type: 'tower'
        },
        {
          name: 'BIOMETRIC DOME',
          xOffset: -320,
          width: 100,
          height: 100,
          color: '6, 182, 212', // Cyan
          type: 'dome'
        },
        {
          name: 'ENG GRID HALL',
          xOffset: -160,
          width: 85,
          height: 220,
          color: '99, 102, 241', // Indigo
          type: 'tower'
        },
        {
          name: 'COGNITIVE MONOLITH',
          xOffset: 0,
          width: 45,
          height: 350,
          color: '139, 92, 246', // Violet
          type: 'monolith'
        },
        {
          name: 'PLACEMENT PLAZA',
          xOffset: 160,
          width: 110,
          height: 180,
          color: '16, 185, 129', // Emerald
          type: 'plaza'
        },
        {
          name: 'EXAM LEDGER DOCK',
          xOffset: 320,
          width: 70,
          height: 270,
          color: '99, 102, 241', // Indigo
          type: 'cylindrical'
        },
        {
          name: 'RESEARCH LABS',
          xOffset: -240,
          width: 80,
          height: 190,
          color: '16, 185, 129', // Emerald
          type: 'plaza'
        },
        {
          name: 'AI RECTORATE',
          xOffset: 450,
          width: 60,
          height: 330,
          color: '6, 182, 212', // Cyan
          type: 'tower'
        }
      ];

      // 3. Spawns 16 speed-trail hover-pods (metropolis transport traffic)
      hoverPods = [];
      const podColors = ['6, 182, 212', '99, 102, 241', '139, 92, 246', '16, 185, 129'];
      for (let i = 0; i < 16; i++) {
        hoverPods.push({
          x: Math.random() * canvas.width,
          lane: i % 3, // Three horizontal highway lanes
          direction: Math.random() > 0.5 ? 1 : -1,
          speed: 1.5 + Math.random() * 2.2,
          color: podColors[i % podColors.length]!,
          width: 12,
          height: 2.5,
          trail: []
        });
      }

      // 4. Spawns 3 autonomous scanning AI Drone Scouts
      drones = [];
      for (let i = 0; i < 3; i++) {
        drones.push({
          x: 100 + Math.random() * (canvas.width - 200),
          y: 80 + Math.random() * 140,
          targetX: Math.random() * canvas.width,
          targetY: 80 + Math.random() * 140,
          speed: 0.5 + Math.random() * 0.8,
          scanAngle: Math.random() * Math.PI
        });
      }
    };

    const getRoleColors = () => {
      switch (role) {
        case 'professor':
          return {
            primary: '139, 92, 246',    // Violet
            secondary: '99, 102, 241',  // Indigo
            accent: '168, 85, 247',     // Purple
            ambient: 'rgba(139, 92, 246, 0.012)'
          };
        case 'admin':
          return {
            primary: '244, 63, 94',     // Rose
            secondary: '245, 158, 11',   // Amber
            accent: '239, 68, 68',      // Red
            ambient: 'rgba(244, 63, 94, 0.012)'
          };
        case 'student':
        case 'landing':
        default:
          return {
            primary: '6, 182, 212',     // Cyan
            secondary: '99, 102, 241',  // Indigo
            accent: '16, 185, 129',     // Emerald
            ambient: 'rgba(6, 182, 212, 0.012)'
          };
      }
    };

    // Live Render Loop
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const roleColors = getRoleColors();

      // Ambient glow backing
      ctx.fillStyle = roleColors.ambient;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const time = Date.now() * 0.001;

      // Parallax camera matrix coordinates
      const camera = cameraRef.current;
      camera.x += (camera.targetX - camera.x) * 0.06;
      camera.y += (camera.targetY - camera.y) * 0.06;

      const screenH = canvas.height;

      // =========================================================
      // DRAW 1. DEEP SKY NEBULA ATMOSPHERE
      // =========================================================
      const radNebula = ctx.createRadialGradient(
        centerX + camera.x * 0.1, screenH * 0.3 + camera.y * 0.1, 0,
        centerX + camera.x * 0.1, screenH * 0.3 + camera.y * 0.1, Math.max(canvas.width, canvas.height) * 0.6
      );
      radNebula.addColorStop(0, `rgba(${roleColors.primary}, 0.04)`);
      radNebula.addColorStop(0.5, `rgba(${roleColors.secondary}, 0.01)`);
      radNebula.addColorStop(1.0, 'rgba(0,0,0,0)');
      ctx.fillStyle = radNebula;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // =========================================================
      // DRAW 2. DISTANT SILHOUETTE SKYLINE (Parallax Z = 0.2)
      // =========================================================
      ctx.fillStyle = 'rgba(11, 12, 18, 0.45)';
      bgTowers.forEach((tower) => {
        const drawX = tower.x + camera.x * 0.2;
        ctx.fillRect(drawX, screenH - tower.height, tower.width, tower.height);

        // Blinking aviation warning beacon at rooftop
        const pulse = Math.sin(Date.now() * tower.beaconRate + tower.x) > 0.4;
        if (pulse) {
          ctx.fillStyle = 'rgba(239, 68, 68, 0.85)'; // Neon Red warning light
          ctx.beginPath();
          ctx.arc(drawX + tower.width / 2, screenH - tower.height, 2, 0, Math.PI * 2);
          ctx.fill();
          
          ctx.fillStyle = 'rgba(11, 12, 18, 0.45)'; // Re-toggle tower fill
        }
      });

      // =========================================================
      // DRAW 3. ROOFTOP SKY-BRIDGES (Parallax Z = 0.5)
      // =========================================================
      // Connecting cables transferring light dashes between adjacent rooftops
      ctx.strokeStyle = `rgba(${roleColors.primary}, 0.08)`;
      ctx.lineWidth = 0.8;
      ctx.setLineDash([4, 8]);
      ctx.lineDashOffset = -time * 25;

      for (let i = 0; i < academies.length - 1; i++) {
        const fromA = academies[i]!;
        const toA = academies[i + 1]!;

        const fromX = centerX + fromA.xOffset + fromA.width / 2 + camera.x * 0.5;
        const fromY = screenH - fromA.height;
        const toX = centerX + toA.xOffset + toA.width / 2 + camera.x * 0.5;
        const toY = screenH - toA.height;

        ctx.beginPath();
        ctx.moveTo(fromX, fromY);
        ctx.lineTo(toX, toY);
        ctx.stroke();
      }
      ctx.setLineDash([]); // Reset line dashes

      // =========================================================
      // DRAW 4. MIDGROUND CYBER COLLEGE ACADEMIES (Parallax Z = 0.5)
      // =========================================================
      academies.forEach((dep) => {
        const drawX = centerX + dep.xOffset + camera.x * 0.5;
        const drawY = screenH - dep.height;

        // Base structural solid backing silhouette
        ctx.fillStyle = 'rgba(9, 9, 14, 0.9)';
        ctx.fillRect(drawX, drawY, dep.width, dep.height);

        // Core outline filament
        ctx.strokeStyle = `rgba(${dep.color}, 0.28)`;
        ctx.lineWidth = 0.8;
        ctx.strokeRect(drawX, drawY, dep.width, dep.height);

        // Subtly render architectural window grids or dome facets
        if (dep.type === 'tower') {
          // Dense arrays of tiny glowing windows
          const cols = Math.floor(dep.width / 12);
          const rows = Math.floor(dep.height / 15);
          
          for (let r = 2; r < rows - 1; r++) {
            for (let c = 1; c < cols; c++) {
              const winX = drawX + c * 12;
              const winY = drawY + r * 15;

              // Soft random breathing glow for glowing window nodes
              const glowPhase = Math.sin(time * 1.5 + winX + winY) > 0.1;
              ctx.fillStyle = glowPhase 
                ? `rgba(${dep.color}, 0.55)` 
                : `rgba(${dep.color}, 0.08)`;

              ctx.fillRect(winX - 1.5, winY - 2, 3, 4);
            }
          }
        } 
        else if (dep.type === 'dome') {
          // Half ellipse architectural framework
          ctx.strokeStyle = `rgba(${dep.color}, 0.25)`;
          ctx.beginPath();
          ctx.ellipse(
            drawX + dep.width / 2, screenH, 
            dep.width / 2, dep.height, 
            0, Math.PI, 0
          );
          ctx.stroke();

          // Concentric structural ribs inside dome
          for (let r = 0.2; r < 1.0; r += 0.25) {
            ctx.strokeStyle = `rgba(${dep.color}, 0.08)`;
            ctx.beginPath();
            ctx.ellipse(
              drawX + dep.width / 2, screenH, 
              (dep.width / 2) * r, dep.height * r, 
              0, Math.PI, 0
            );
            ctx.stroke();
          }
        }
        else if (dep.type === 'monolith') {
          // Dark Obelisk shape
          ctx.fillStyle = 'rgba(7, 7, 10, 0.98)';
          ctx.beginPath();
          ctx.moveTo(drawX + dep.width / 2, drawY);
          ctx.lineTo(drawX + dep.width, screenH);
          ctx.lineTo(drawX, screenH);
          ctx.closePath();
          ctx.fill();

          ctx.strokeStyle = `rgba(${dep.color}, 0.45)`;
          ctx.lineWidth = 1.0;
          ctx.beginPath();
          ctx.moveTo(drawX + dep.width / 2, drawY);
          ctx.lineTo(drawX + dep.width, screenH);
          ctx.moveTo(drawX + dep.width / 2, drawY);
          ctx.lineTo(drawX, screenH);
          ctx.stroke();

          // Orbital neon circular ring floating around the monolith
          const ringRad = dep.width * 0.9;
          const ringY = drawY + dep.height * 0.4;
          const ringSway = Math.sin(time) * 5;

          ctx.strokeStyle = `rgba(${dep.color}, 0.45)`;
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.ellipse(
            drawX + dep.width / 2, ringY + ringSway, 
            ringRad, ringRad * 0.2, 
            Math.PI / 8, 0, Math.PI * 2
          );
          ctx.stroke();
        }
        else if (dep.type === 'plaza') {
          // Double tower plazas with horizontal layout columns
          ctx.fillStyle = `rgba(${dep.color}, 0.025)`;
          ctx.fillRect(drawX + 4, drawY + 4, dep.width - 8, dep.height - 8);

          // Horizontal floor dividers
          ctx.strokeStyle = `rgba(${dep.color}, 0.12)`;
          ctx.lineWidth = 0.5;
          for (let hVal = drawY + 20; hVal < screenH; hVal += 25) {
            ctx.beginPath();
            ctx.moveTo(drawX, hVal);
            ctx.lineTo(drawX + dep.width, hVal);
            ctx.stroke();
          }

          // Slow sweeping laser scanning bar
          const scanY = drawY + ((Math.sin(time) + 1.0) / 2.0) * dep.height;
          ctx.strokeStyle = `rgba(${dep.color}, 0.75)`;
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(drawX, scanY);
          ctx.lineTo(drawX + dep.width, scanY);
          ctx.stroke();
        }
        else if (dep.type === 'cylindrical') {
          // Round tower silhouette with circular rings
          ctx.strokeStyle = `rgba(${dep.color}, 0.15)`;
          ctx.lineWidth = 0.6;
          for (let hVal = drawY + 15; hVal < screenH; hVal += 35) {
            ctx.beginPath();
            ctx.ellipse(
              drawX + dep.width / 2, hVal, 
              dep.width / 2, 4, 
              0, 0, Math.PI * 2
            );
            ctx.stroke();
          }

          // Vertical structural bars
          ctx.strokeStyle = `rgba(${dep.color}, 0.35)`;
          ctx.beginPath();
          ctx.moveTo(drawX + dep.width / 2 - 10, drawY);
          ctx.lineTo(drawX + dep.width / 2 - 10, screenH);
          ctx.moveTo(drawX + dep.width / 2 + 10, drawY);
          ctx.lineTo(drawX + dep.width / 2 + 10, screenH);
          ctx.stroke();
        }

        // Academy Monospace Tags
        ctx.fillStyle = 'rgba(255, 255, 255, 0.42)';
        ctx.font = '6px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(dep.name, drawX + dep.width / 2, drawY - 9);
      });

      // =========================================================
      // DRAW 5. FLOATING HOLOGRAPHIC BILLBOARDS
      // =========================================================
      const drawBillboard = (x: number, y: number, w: number, h: number, drawChart: (bx: number, by: number, bw: number, bh: number) => void) => {
        ctx.fillStyle = 'rgba(9, 13, 22, 0.75)';
        ctx.fillRect(x, y, w, h);

        ctx.strokeStyle = 'rgba(6, 182, 212, 0.28)';
        ctx.lineWidth = 0.8;
        ctx.strokeRect(x, y, w, h);

        // Tech crosshairs in corner
        ctx.fillStyle = 'rgba(6, 182, 212, 0.7)';
        ctx.fillRect(x - 1, y - 1, 3, 1);
        ctx.fillRect(x - 1, y - 1, 1, 3);
        ctx.fillRect(x + w - 2, y - 1, 3, 1);
        ctx.fillRect(x + w - 1, y - 1, 1, 3);

        drawChart(x, y, w, h);
      };

      // Billboard 1: CS grid sine wave
      const bb1X = centerX - 350 + camera.x * 0.5;
      const bb1Y = screenH - 390;
      drawBillboard(bb1X, bb1Y, 65, 35, (bx, by, bw, bh) => {
        ctx.strokeStyle = 'rgba(6, 182, 212, 0.65)';
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        let first = true;
        for (let vx = 3; vx < bw - 3; vx++) {
          const vy = bh / 2 + Math.sin(time * 3 + vx * 0.18) * 8;
          if (first) {
            ctx.moveTo(bx + vx, by + vy);
            first = false;
          } else {
            ctx.lineTo(bx + vx, by + vy);
          }
        }
        ctx.stroke();

        ctx.fillStyle = 'rgba(255,255,255,0.3)';
        ctx.font = '4.5px monospace';
        ctx.fillText('GP CORE SCAN', bx + bw/2, by + 6);
      });

      // Billboard 2: Placement bar charts
      const bb2X = centerX + 180 + camera.x * 0.5;
      const bb2Y = screenH - 250;
      drawBillboard(bb2X, bb2Y, 70, 40, (bx, by, bw, bh) => {
        ctx.fillStyle = 'rgba(16, 185, 129, 0.55)';
        const bars = 4;
        const bWidth = 6;
        for (let b = 0; b < bars; b++) {
          const bH = 10 + Math.abs(Math.sin(time + b)) * 18;
          ctx.fillRect(bx + 12 + b * 13, by + bh - bH - 4, bWidth, bH);
        }

        ctx.fillStyle = 'rgba(255,255,255,0.3)';
        ctx.font = '4.5px monospace';
        ctx.fillText('PLACEMENT %', bx + bw/2, by + 7);
      });

      // =========================================================
      // DRAW 6. HORIZONTAL HIGHWAY LANES & HOVER-PODS (Parallax Z = 1.0)
      // =========================================================
      const highwayY = screenH - 65;
      const laneSpace = 18;

      // 3 Highway lines
      ctx.strokeStyle = `rgba(${roleColors.primary}, 0.08)`;
      ctx.lineWidth = 1.2;
      for (let l = 0; l < 3; l++) {
        const laneY = highwayY + l * laneSpace;
        ctx.beginPath();
        ctx.moveTo(0, laneY);
        ctx.lineTo(canvas.width, laneY);
        ctx.stroke();
      }

      // Render Hover-Pods traveling traffic lanes
      hoverPods.forEach((pod) => {
        const laneY = highwayY + pod.lane * laneSpace;

        // Translate horizontal coordinates
        pod.x += pod.speed * pod.direction;
        if (pod.direction === 1 && pod.x > canvas.width + 50) {
          pod.x = -50;
        } else if (pod.direction === -1 && pod.x < -50) {
          pod.x = canvas.width + 50;
        }

        const drawX = pod.x + camera.x * 1.0;
        const drawY = laneY - pod.height / 2;

        // Update trail coordinates
        pod.trail.push({ x: drawX, y: drawY });
        if (pod.trail.length > 8) {
          pod.trail.shift();
        }

        // Draw fading particle trail
        pod.trail.forEach((trailPos, tIdx) => {
          const alpha = (tIdx / pod.trail.length) * 0.45;
          ctx.fillStyle = `rgba(${pod.color}, ${alpha})`;
          ctx.fillRect(trailPos.x, trailPos.y, pod.width, pod.height);
        });

        // Vehicle Pod core
        ctx.fillStyle = `rgba(${pod.color}, 0.95)`;
        ctx.fillRect(drawX, drawY, pod.width, pod.height);
      });

      // =========================================================
      // DRAW 7. PATHFINDER AI DRONE SCOUTS (Parallax Z = 0.7)
      // =========================================================
      drones.forEach((drone) => {
        // Move towards target coordinate
        const dx = drone.targetX - drone.x;
        const dy = drone.targetY - drone.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist > 10) {
          drone.x += (dx / dist) * drone.speed;
          drone.y += (dy / dist) * drone.speed;
        } else {
          // Choose new random coordinate target
          drone.targetX = Math.random() * canvas.width;
          drone.targetY = 80 + Math.random() * 140;
        }

        const drawX = drone.x + camera.x * 0.7;
        const drawY = drone.y + camera.y * 0.7;

        // Sway searchlight cone angle back and forth
        drone.scanAngle = Math.sin(time * 0.8 + drone.x) * 0.35;

        // Render Volumetric Conical Searchlight radiating downwards
        const coneH = screenH - 120 - drawY;
        const coneSpread = Math.tan(0.4) * coneH;
        
        // Offset searchlight center based on scanAngle
        const targetCenterX = drawX + Math.sin(drone.scanAngle) * coneH;

        const gradSearch = ctx.createLinearGradient(drawX, drawY, targetCenterX, screenH - 120);
        gradSearch.addColorStop(0, `rgba(${roleColors.primary}, 0.18)`);
        gradSearch.addColorStop(0.7, `rgba(${roleColors.primary}, 0.03)`);
        gradSearch.addColorStop(1.0, 'rgba(0,0,0,0)');

        ctx.fillStyle = gradSearch;
        ctx.beginPath();
        ctx.moveTo(drawX, drawY);
        ctx.lineTo(targetCenterX - coneSpread, screenH - 120);
        ctx.lineTo(targetCenterX + coneSpread, screenH - 120);
        ctx.closePath();
        ctx.fill();

        // Draw Drone Node
        ctx.fillStyle = `rgba(${roleColors.primary}, 0.95)`;
        ctx.beginPath();
        ctx.arc(drawX, drawY, 3, 0, Math.PI * 2);
        ctx.fill();

        // Micro-outline circles
        ctx.strokeStyle = `rgba(${roleColors.primary}, 0.35)`;
        ctx.lineWidth = 0.5;
        ctx.beginPath();
        ctx.arc(drawX, drawY, 8, 0, Math.PI * 2);
        ctx.stroke();

        // Print Drone Active scanner overlay text
        ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
        ctx.font = '4.5px monospace';
        ctx.fillText('AI SCOUT SCANNING', drawX, drawY - 7);
      });

      animId = requestAnimationFrame(draw);
    };

    const handleMouseMove = (e: MouseEvent) => {
      const originX = window.innerWidth / 2;
      const originY = window.innerHeight / 2;
      
      // Horizontal and vertical parallax targets
      cameraRef.current.targetX = (e.clientX - originX) * 0.08;
      cameraRef.current.targetY = (e.clientY - originY) * 0.08;
    };

    const handleMouseLeave = () => {
      cameraRef.current.targetX = 0;
      cameraRef.current.targetY = 0;
    };

    window.addEventListener('resize', resizeCanvas);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseleave', handleMouseLeave);

    resizeCanvas();
    draw();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resizeCanvas);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, [role]);

  return (
    <canvas 
      ref={canvasRef} 
      className="fixed inset-0 w-full h-full z-0 pointer-events-none block"
    />
  );
}
