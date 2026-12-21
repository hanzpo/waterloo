import { DoubleSide } from "three";
import { texture } from "./build.js";

let signs, frames, cafe;

export function finishCaroline(mesh, name, textures) {
  const m = mesh.material;
  if (name === "Caroline • printed") {
    m.map = signs ??= texture("art/caroline-signs");
    m.map.flipY = false;
  } else if (name === "Caroline • frames") {
    m.map = frames ??= texture("art/caroline-windows");
    m.map.flipY = false;
    m.metalness = 0.123;
    m.roughness = 0.453;
    m.envMapIntensity = 0.91;
  } else if (
    name === "Caroline • Waterloo stock" ||
    name === "Caroline • carved return"
  ) {
    const brick = (mesh.material = textures.buff.clone());
    brick.normalScale.setScalar(0.291);
    brick.color.setRGB(1.21, 1.25, 1.26);
    if (name === "Caroline • carved return") brick.color.multiplyScalar(0.81);
  } else if (name === "Caroline • limestone" || name === "Caroline • render") {
    const facing = (mesh.material = textures.pebbled.clone());
    if (name === "Caroline • limestone") facing.color.setRGB(1.31, 1.27, 1.189);
    else facing.color.setRGB(1.629, 1.354, 1.19);
    facing.normalScale.setScalar(0.094);
  } else if (name === "Caroline • cafe print") {
    m.map = cafe ??= texture("art/caroline-cafe");
    m.map.flipY = false;
    m.emissiveMap = m.map;
    m.emissive.set(0xffeadb);
    m.emissiveIntensity = 0.152;
  } else if (name === "Caroline • clear cafe") {
    const pane = (mesh.material = textures.insideGlass.clone());
    pane.color.set(0x84979a);
    pane.side = DoubleSide;
    pane.depthWrite = false;
    pane.forceSinglePass = true;
    pane.opacity = 0.23;
    mesh.castShadow = false;
  } else if (name === "Caroline • neon") {
    m.emissive.set(0xffdfad);
    m.emissiveIntensity = 1.73;
  } else if (name === "Caroline • charcoal") {
    const siding = (mesh.material = textures.pebbled.clone());
    siding.color.setRGB(0.147, 0.158, 0.197);
    siding.normalScale.setScalar(0.092);
  } else if (name === "Caroline • slate") {
    const roof = (mesh.material = textures.shingle.clone());
    roof.color.setRGB(0.626, 1.064, 1.633);
    roof.normalScale.setScalar(0.28);
  } else if (name === "Caroline • red clay") {
    const brick = (mesh.material = textures.brick.clone());
    brick.color.setRGB(1.58, 1.17, 0.99);
    brick.normalScale.setScalar(0.297);
  } else if (
    name === "Caroline • pale ash" ||
    name === "Caroline • smoked oak"
  ) {
    const timber = (mesh.material = textures.wood.clone());
    timber.color.copy(m.color).multiplyScalar(4.25);
    timber.emissive.copy(m.color);
    timber.emissiveIntensity = 0.124;
    timber.normalScale.setScalar(0.148);
  } else if (name === "Caroline • cocoa" || name === "Caroline • espresso") {
    m.emissive.copy(m.color);
    m.emissiveIntensity = 0.29;
  } else if (name === "Caroline • oak") {
    const wood = (mesh.material = textures.wood.clone());
    wood.color.setRGB(1.27, 0.997, 0.773);
    wood.normalScale.setScalar(0.208);
  }
}
