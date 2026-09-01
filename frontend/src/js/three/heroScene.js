import * as THREE from 'three';

export function initHeroScene(canvasId) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;

  const width = canvas.clientWidth || 500;
  const height = canvas.clientHeight || 500;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
  camera.position.z = 6;

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setSize(width, height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  // Lighting (Performance Orange & Graphite ambient)
  const ambientLight = new THREE.AmbientLight(0xF5F3EA, 0.7);
  scene.add(ambientLight);

  const orangeLight = new THREE.DirectionalLight(0xFF6B2C, 3);
  orangeLight.position.set(5, 5, 5);
  scene.add(orangeLight);

  const backLight = new THREE.DirectionalLight(0x2A2E2A, 2);
  backLight.position.set(-5, -5, -2);
  scene.add(backLight);

  // Group for rotating emblem
  const mainGroup = new THREE.Group();
  scene.add(mainGroup);

  // 3D Metallic Shield / Diamond Emblem Geometry
  const shieldShape = new THREE.Shape();
  shieldShape.moveTo(0, 1.4);
  shieldShape.lineTo(1.1, 0.8);
  shieldShape.lineTo(0.9, -0.9);
  shieldShape.lineTo(0, -1.5);
  shieldShape.lineTo(-0.9, -0.9);
  shieldShape.lineTo(-1.1, 0.8);
  shieldShape.closePath();

  const extrudeSettings = {
    depth: 0.25,
    bevelEnabled: true,
    bevelSegments: 5,
    steps: 2,
    bevelSize: 0.08,
    bevelThickness: 0.08
  };

  const shieldGeo = new THREE.ExtrudeGeometry(shieldShape, extrudeSettings);
  shieldGeo.center();

  // Dark Carbon Metallic Shield Material
  const shieldMat = new THREE.MeshStandardMaterial({
    color: 0x1B1E1B,
    metalness: 0.85,
    roughness: 0.25,
  });

  const shieldMesh = new THREE.Mesh(shieldGeo, shieldMat);
  mainGroup.add(shieldMesh);

  // Performance Orange / Gold Inner Orbit Ring
  const ringGeo = new THREE.TorusGeometry(1.6, 0.03, 16, 100);
  const ringMat = new THREE.MeshStandardMaterial({
    color: 0xFF6B2C,
    metalness: 0.9,
    roughness: 0.1,
    emissive: 0x441500
  });

  const ringMesh = new THREE.Mesh(ringGeo, ringMat);
  ringMesh.rotation.x = Math.PI / 3;
  mainGroup.add(ringMesh);

  // Orbiting Athletic Lime & Gold Particle Stars
  const particleCount = 70;
  const particleGeo = new THREE.BufferGeometry();
  const particlePositions = new Float32Array(particleCount * 3);

  for (let i = 0; i < particleCount * 3; i += 3) {
    particlePositions[i] = (Math.random() - 0.5) * 10;
    particlePositions[i + 1] = (Math.random() - 0.5) * 10;
    particlePositions[i + 2] = (Math.random() - 0.5) * 6;
  }

  particleGeo.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));

  const particleMat = new THREE.PointsMaterial({
    color: 0xB8F34A,
    size: 0.07,
    transparent: true,
    opacity: 0.85
  });

  const particleSystem = new THREE.Points(particleGeo, particleMat);
  scene.add(particleSystem);

  let mouseX = 0;
  let mouseY = 0;

  window.addEventListener('mousemove', (e) => {
    mouseX = (e.clientX / window.innerWidth - 0.5) * 0.5;
    mouseY = (e.clientY / window.innerHeight - 0.5) * 0.5;
  });

  let clock = new THREE.Clock();

  function animate() {
    requestAnimationFrame(animate);
    const elapsedTime = clock.getElapsedTime();

    mainGroup.rotation.y = elapsedTime * 0.4 + mouseX;
    mainGroup.rotation.x = Math.sin(elapsedTime * 0.5) * 0.1 - mouseY;

    ringMesh.rotation.z = elapsedTime * 0.6;
    particleSystem.rotation.y = elapsedTime * 0.05;

    renderer.render(scene, camera);
  }

  animate();

  window.addEventListener('resize', () => {
    if (!canvas.parentElement) return;
    const w = canvas.parentElement.clientWidth;
    const h = canvas.parentElement.clientHeight || 500;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  });
}
