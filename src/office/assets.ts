import { Color, DoubleSide, FrontSide, Mesh, MeshBasicMaterial, SRGBColorSpace, TextureLoader, type Object3D, type Texture } from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";

export type Time = "day" | "night";

type Manifest = {
  atlases: Record<Time, string[]>;
  officeViewShiftX: number;
  glass: Record<Time, { color: string; opacity: number }>;
  nodes: Record<string, { atlas: number | null; box: { min: [number, number, number]; max: [number, number, number] } }>;
};

const fadeSeconds = 1.2;

/** The model, one material per node, and the light maps of the day and the night. */
export async function loadRoom(first: Time, onProgress: (done: number) => void) {
  const manifest: Manifest = await fetch("/models/manifest.json").then((r) => r.json());
  const textures: Partial<Record<Time, Promise<Texture[]>>> = {};
  let done = 0;
  const count = <T,>(value: T) => {
    onProgress(++done / (manifest.atlases[first].length + 1));
    return value;
  };
  const atlases = (time: Time) =>
    (textures[time] ??= Promise.all(
      manifest.atlases[time].map(async (file) => {
        const texture = await new TextureLoader().loadAsync(`/models/${file}`);
        texture.flipY = false;
        texture.colorSpace = SRGBColorSpace;
        texture.anisotropy = 4;
        return count(texture);
      }),
    ).catch((error: unknown) => {
      delete textures[time];
      throw error;
    }));

  const [gltf, maps] = await Promise.all([new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync("/models/office.glb").then(count), atlases(first)]);

  // Each atlas can fade to a second one while the light changes.
  const fades = maps.map(() => ({ nextMap: { value: null as Texture | null }, blend: { value: 0 } }));
  const glass = new MeshBasicMaterial({ transparent: true, depthWrite: false, side: FrontSide, toneMapped: false, ...manifest.glass[first] });
  const materials: MeshBasicMaterial[] = [glass];
  const nodes = Object.entries(manifest.nodes).map(([name, { atlas }]) => {
    let material = glass;
    if (atlas !== null) {
      material = new MeshBasicMaterial({ map: maps[atlas], side: DoubleSide, toneMapped: false });
      material.onBeforeCompile = (shader) => {
        Object.assign(shader.uniforms, fades[atlas]);
        shader.fragmentShader = `uniform sampler2D nextMap;\nuniform float blend;\n${shader.fragmentShader.replace(
          "#include <map_fragment>",
          "#include <map_fragment>\ndiffuseColor.rgb = mix(diffuseColor.rgb, texture2D(nextMap, vMapUv).rgb * diffuse, blend);",
        )}`;
      };
      materials.push(material);
    }
    const object = gltf.scene.getObjectByName(name)!;
    object.traverse((child: Object3D) => {
      if (child instanceof Mesh) child.material = material;
    });
    return { name, object, material: atlas === null ? null : material, atlas };
  });

  let shown = first;
  let wanted = first;
  let fade: { start: number; maps: Texture[]; color: Color; opacity: number } | null = null;
  let disposed = false;

  const finish = () => {
    if (!fade) return;
    const { maps: next } = fade;
    nodes.forEach(({ material, atlas }) => material && (material.map = next[atlas!]));
    fades.forEach((f) => (f.blend.value = 0));
    glass.color.set(manifest.glass[shown].color);
    glass.opacity = manifest.glass[shown].opacity;
    fade = null;
  };

  return {
    manifest,
    scene: gltf.scene,
    nodes,
    async show(time: Time) {
      wanted = time;
      const next = await atlases(time);
      if (disposed || wanted !== time || shown === time) return;
      finish();
      shown = time;
      fades.forEach((f, i) => (f.nextMap.value = next[i]));
      fade = { start: performance.now(), maps: next, color: glass.color.clone(), opacity: glass.opacity };
    },
    /** Advances a running fade. True while another frame is needed. */
    step() {
      if (!fade) return false;
      const t = Math.min(1, (performance.now() - fade.start) / (fadeSeconds * 1000));
      const to = manifest.glass[shown];
      fades.forEach((f) => (f.blend.value = t));
      glass.color.lerpColors(fade.color, new Color(to.color), t);
      glass.opacity = fade.opacity + (to.opacity - fade.opacity) * t;
      if (t === 1) finish();
      return true;
    },
    dispose() {
      disposed = true;
      gltf.scene.traverse((child) => child instanceof Mesh && child.geometry.dispose());
      materials.forEach((m) => m.dispose());
      Object.values(textures).forEach((set) => void set.then((list) => list.forEach((t) => t.dispose())).catch(() => {}));
    },
  };
}

export type RoomAssets = Awaited<ReturnType<typeof loadRoom>>;
