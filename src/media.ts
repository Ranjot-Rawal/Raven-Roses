const assetUrl = (path: string) => `${import.meta.env.BASE_URL}${path.replace(/^\/+/, "")}`;

export const media = {
  crest: assetUrl("assets/crest.jpg"),
  hero: assetUrl("assets/raven-roses-hero.png"),
  editorial: assetUrl("assets/editorial.jpg"),
  houseAtelier: assetUrl("assets/Atelier.webp"),
  detailEmbroidery: assetUrl("assets/embroidery.webp"),
};
