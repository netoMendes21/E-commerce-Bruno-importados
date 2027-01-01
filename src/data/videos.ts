const files = import.meta.glob<string>("../../assets/videos/*.{webp,webm,mp4}", {
  eager: true, query: "?url", import: "default",
});

function clip(id: string, team: string, color: string) {
  const path = `../../assets/videos/${id}`;
  const poster = files[path + ".webp"];
  const webm = files[path + ".webm"];
  const mp4 = files[path + ".mp4"];
  if (!poster || !webm || !mp4) throw new Error(`Confira os arquivos WebP, WebM e MP4 de "${id}".`);
  return { id, team, color, poster, webm, mp4 };
}

export const clips = [
  clip("flamengo-vermelha", "Flamengo", "Vermelha"),
  clip("palmeiras-branca", "Palmeiras", "Branca"),
  clip("corinthians", "Corinthians", "Listrada"),
  clip("botafogo-branca", "Botafogo", "Branca"),
  clip("flamengo-rubro-negra", "Flamengo", "Rubro-negra"),
  clip("palmeiras-azul", "Palmeiras", "Azul"),
  clip("botafogo-listrada", "Botafogo", "Listrada"),
];
