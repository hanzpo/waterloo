import * as T from "three";
import { shadowGrid, sunDirection } from "./daylight.ts";
import { carBeams } from "./car-lights.ts";
import { smallShadows } from "./graphics.ts";
import { mobileGraphics } from "./render-budget.ts";

const offset = new T.Vector3(...sunDirection);
const lightX = new T.Vector3(offset.z, 0, -offset.x).normalize();
const lightY = offset.clone().cross(lightX).normalize();

// Moves a light with the player. It snaps in the light's own XY plane, so
// stationary edges keep the same shadow texels.
function aim(
  light: T.DirectionalLight,
  p: { x: number; y: number; z: number },
  distance: number,
) {
  const { camera, mapSize } = light.shadow,
    step = (2 * camera.right) / mapSize.x,
    at = light.target.position;
  at.set(p.x, p.y, p.z);
  const along = at.dot(lightX),
    up = at.dot(lightY);
  at.addScaledVector(lightX, Math.round(along / step) * step - along);
  at.addScaledVector(lightY, Math.round(up / step) * step - up);
  light.position.copy(at).addScaledVector(offset, distance);
}

function frameShadow(
  { shadow }: T.DirectionalLight,
  span: number,
  near: number,
  far: number,
  resolution: number,
) {
  Object.assign(shadow.camera, {
    left: -span,
    right: span,
    top: span,
    bottom: -span,
    near,
    far,
  });
  shadow.camera.updateProjectionMatrix();
  shadow.mapSize.set(resolution, resolution);
}

function nearSun() {
  const sun = new T.DirectionalLight(0xffd49d, 5.6);
  const { span, resolution } = smallShadows ?? shadowGrid(mobileGraphics);
  sun.castShadow = true;
  sun.shadow.camera.layers.enable(1);
  frameShadow(sun, span, 0.5, mobileGraphics ? 129 : 165, resolution);
  sun.shadow.normalBias = 0.023;
  sun.shadow.radius = 2.15;
  sun.shadow.bias = -0.00015;
  sun.position.copy(offset);
  return sun;
}

// Casts the shadows of buildings farther away, and adds no light.
function farSun() {
  const sun = new T.DirectionalLight(0xffffff, 0);
  sun.castShadow = true;
  sun.shadow.autoUpdate = false;
  sun.shadow.camera.layers.set(1);
  frameShadow(sun, 170, 120, 560, 2048);
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.09;
  sun.shadow.radius = 1.6;
  sun.target.position.set(1e5, 0, 0);
  return sun;
}

export function sunlight(scene: T.Scene) {
  const near = nearSun(),
    far = mobileGraphics ? null : farSun();
  scene.add(new T.HemisphereLight(0xb6d2ff, 0x8a7a66, 0.2), near, near.target);
  if (far) scene.add(far, far.target);
  return {
    near,
    headlights: carBeams(scene, mobileGraphics),
    lights: far ? [near, far] : [near],
    redrawFar() {
      if (far) far.shadow.needsUpdate = true;
    },
    follow(p: { x: number; y: number; z: number }) {
      // The still shadows are redrawn each time the light moves, so let
      // the player walk a little way before it follows.
      if (near.target.position.distanceToSquared(p) > 6.25) aim(near, p, 1);
      if (!far) return;
      const at = far.target.position;
      if (Math.hypot(at.x - p.x, at.z - p.z) <= 36) return;
      aim(far, p, 5);
      far.shadow.needsUpdate = true;
    },
  };
}
