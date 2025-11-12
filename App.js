import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import FuzzyText from "./FuzzyText";

function App() {
  const mountRef = useRef(null);

  useEffect(() => {
    const mount = mountRef.current;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    mount.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      60,
      window.innerWidth / window.innerHeight,
      0.1,
      100
    );
    camera.position.z = 10;

    const ambient = new THREE.AmbientLight(0xffffff, 1);
    scene.add(ambient);

    const light = new THREE.PointLight(0xffff33, 2, 30);
    light.position.set(0, 0, 10);
    scene.add(light);

    // ⚡ Crear textura con el emoji ⚡
    const createLightningTexture = () => {
      const canvas = document.createElement("canvas");
      const size = 256;
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext("2d");
      ctx.font = "200px Arial";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "#ffff33";
      ctx.shadowColor = "#ffff99";
      ctx.shadowBlur = 30;
      ctx.fillText("⚡", size / 2, size / 2);
      return new THREE.CanvasTexture(canvas);
    };

    const lightningTexture = createLightningTexture();

    const spriteMaterial = new THREE.SpriteMaterial({
      map: lightningTexture,
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
    });

    const lightningCount = 60;
    const lightningSprites = [];

    for (let i = 0; i < lightningCount; i++) {
      const sprite = new THREE.Sprite(spriteMaterial.clone());
      sprite.position.set(
        (Math.random() - 0.5) * 20,
        (Math.random() - 0.5) * 10,
        (Math.random() - 0.5) * 10
      );
      const scale = 0.6 + Math.random() * 1.5;
      sprite.scale.set(scale, scale, scale);
      sprite.material.opacity = 0.6 + Math.random() * 0.4;
      sprite.userData = {
        velocity: new THREE.Vector3(
          (Math.random() - 0.5) * 0.02,
          (Math.random() - 0.5) * 0.02,
          (Math.random() - 0.5) * 0.02
        ),
        rotationSpeed: (Math.random() - 0.5) * 0.02,
      };
      scene.add(sprite);
      lightningSprites.push(sprite);
    }

    // Animación
    const clock = new THREE.Clock();
    const animate = () => {
      const delta = clock.getDelta();
      const elapsed = clock.getElapsedTime();

      lightningSprites.forEach((sprite, i) => {
        sprite.position.addScaledVector(sprite.userData.velocity, delta * 60);

        // Movimiento tipo rebote
        ["x", "y", "z"].forEach((axis) => {
          const limit = axis === "z" ? 8 : 10;
          if (Math.abs(sprite.position[axis]) > limit) {
            sprite.position[axis] = Math.sign(sprite.position[axis]) * limit;
            sprite.userData.velocity[axis] *= -1;
          }
        });

        // Brillo pulsante
        const intensity = 0.6 + Math.sin(elapsed * 4 + i) * 0.3;
        sprite.material.opacity = intensity;
        sprite.material.rotation += sprite.userData.rotationSpeed;
      });

      light.intensity = 1.5 + Math.sin(elapsed * 3) * 0.5;
      renderer.render(scene, camera);
      requestAnimationFrame(animate);
    };

    animate();

    const handleResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener("resize", handleResize);

    return () => {
      mount.removeChild(renderer.domElement);
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  return (
    <div
      style={{
        position: "relative",
        width: "100vw",
        height: "100vh",
        background: "black",
        overflow: "hidden",
      }}
    >
      {/* Texto central */}
      <div
        style={{
          position: "absolute",
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          width: "90vw",
          maxWidth: "1200px",
          overflow: "hidden",
          zIndex: 2,
          pointerEvents: "none",
          display: "flex",
          justifyContent: "center",
          filter: "drop-shadow(0 0 25px #ffff66)",
        }}
      >
        <FuzzyText
          fontWeight={900}
          fontFamily="'Orbitron', sans-serif"
          color="#ffff33"
          baseIntensity={0.25}
          hoverIntensity={0.6}
        >
          ⚡ AV SOLUCIONES INFORMÁTICAS ⚡
        </FuzzyText>
      </div>

      {/* Fondo de rayos */}
      <div ref={mountRef} style={{ width: "100%", height: "100%" }} />
    </div>
  );
}

export default App;
