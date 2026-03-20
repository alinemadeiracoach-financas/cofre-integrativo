// Premium images for Cofre Integrativo app
export const PREMIUM_IMAGES = {
  woman1: 'https://d2xsxph8kpxj0f.cloudfront.net/310519663375249839/S8FbbSDsSTynDvoipqRNiX/woman-finance-1-RQ9aUBPUNv7FuDdFSAVrCy.webp',
  woman2: 'https://d2xsxph8kpxj0f.cloudfront.net/310519663375249839/S8FbbSDsSTynDvoipqRNiX/woman-finance-2-TnKmGdYveVmK6X6EP5u8H4.webp',
  woman3: 'https://d2xsxph8kpxj0f.cloudfront.net/310519663375249839/S8FbbSDsSTynDvoipqRNiX/woman-finance-3-apsDy99NAoSMRGK3TFsuEa.webp',
  woman4: 'https://d2xsxph8kpxj0f.cloudfront.net/310519663375249839/S8FbbSDsSTynDvoipqRNiX/woman-finance-4-Kw5DHBUd4da49cH4Phxmz7.webp',
  woman5: 'https://d2xsxph8kpxj0f.cloudfront.net/310519663375249839/S8FbbSDsSTynDvoipqRNiX/woman-finance-5-HW7fgxy2aWUERV9akzLeoS.webp',
};

export const getRandomWomanImage = () => {
  const images = Object.values(PREMIUM_IMAGES);
  return images[Math.floor(Math.random() * images.length)];
};

export const getWomanImageByIndex = (index: number) => {
  const images = Object.values(PREMIUM_IMAGES);
  return images[index % images.length];
};
