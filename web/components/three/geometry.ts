import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

export type Point = [number, number, number];
export const pi = Math.PI;
export const vec = (p: Point) => new T.Vector3(...p);
export const metal = (color: string, metalness = 0.55, roughness = 0.29) =>
  new T.MeshStandardMaterial({ color, metalness, roughness, side: T.DoubleSide });

// Batch fixed parts by finish within each assembly so bolts and spokes cost no extra draws.
export class Assembly {
  group = new T.Group();
  private batches = new Map<T.Material, T.BufferGeometry[]>();
  add(mat: T.Material, geo: T.BufferGeometry, p: Point = [0, 0, 0], angles: Point = [0, 0, 0]) {
    geo
      .rotateX(angles[0])
      .rotateY(angles[1])
      .rotateZ(angles[2])
      .translate(...p);
    const flat = geo.index ? geo.toNonIndexed() : geo;
    if (!(mat as T.MeshStandardMaterial).map) flat.deleteAttribute("uv");
    if (!flat.attributes.normal) flat.computeVertexNormals();
    if (!this.batches.has(mat)) this.batches.set(mat, []);
    this.batches.get(mat)!.push(flat);
  }
  box(mat: T.Material, p: Point, d: Point, r = 0, angles: Point = [0, 0, 0]) {
    this.add(mat, r ? new RoundedBoxGeometry(...d, 2, r) : new T.BoxGeometry(...d), p, angles);
  }
  rod(mat: T.Material, a: Point, b: Point, r: number, r2 = r, n = 18) {
    const d = vec(b).sub(vec(a));
    const g = new T.CylinderGeometry(r2, r, d.length(), n);
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()));
    this.add(mat, g, vec(a).lerp(vec(b), 0.5).toArray());
  }
  line(mat: T.Material, pts: Point[], r = 0.004, n = Math.max(12, pts.length * 2)) {
    this.add(mat, new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(vec)), n, r, 6, false));
  }
  finish() {
    this.batches.forEach((geos, material) => {
      const geometry = mergeGeometries(geos);
      this.group.add(new T.Mesh(geometry, material));
      geos.forEach((g) => g.dispose());
    });
    this.batches.clear();
    return this.group;
  }
}
