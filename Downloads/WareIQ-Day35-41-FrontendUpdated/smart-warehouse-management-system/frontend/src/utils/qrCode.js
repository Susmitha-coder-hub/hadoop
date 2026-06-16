import QRCode from "qrcode";

export const createQrSvg = (text, scale = 10, border = 4) => {
  const qr = QRCode.create(text, {
    errorCorrectionLevel: "M",
    margin: border,
  });

  const viewSize = qr.modules.size + border * 2;
  const rects = [];

  for (let row = 0; row < qr.modules.size; row += 1) {
    for (let col = 0; col < qr.modules.size; col += 1) {
      if (qr.modules.get(row, col)) {
        rects.push(`<rect x="${col + border}" y="${row + border}" width="1" height="1"/>`);
      }
    }
  }

  return `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${viewSize * scale}" height="${viewSize * scale}" viewBox="0 0 ${viewSize} ${viewSize}" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="#fff"/><g fill="#000">${rects.join("")}</g></svg>`
  )}`;
};
