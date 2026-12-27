declare module "virtual:greenstem-pack" {
  const pack: import("@/lib/offline/pack").OfflinePack;
  export default pack;
}
declare module "virtual:greenstem-images" {
  const images: Record<string, string>;
  export default images;
}
