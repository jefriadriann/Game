export const names = ["Jalan kaki", "Sepeda", "Motor", "Mobil"];
export function driveable(x, z, id) {
  const margin = id === 3 ? 0.92 : 0.44;
  if (Math.abs(z - 2) <= 2.18 - margin || Math.abs(z - 18) <= 2.25 - margin)
    return true;
  if (z < 2 || z > 18) return false;
  return [11, 31].some(
    (n) => Math.abs(Math.abs(x) - n - ((z - 2) * 3) / 16) <= 2.1 - margin,
  );
}
export function mount(g, id) {
  if (g.room != null || !names[id]) return false;
  if (id && !driveable(g.x, g.z, id)) {
    const lane = g.z < 10 ? 2 : 18;
    if (Math.abs(g.z - lane) > 3.25) return false;
    g.z = lane;
  }
  g.ride = id;
  return true;
}
