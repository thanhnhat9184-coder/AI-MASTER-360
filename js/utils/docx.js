/**
 * AI MASTER 360 - Genuine Client-Side OOXML (.docx) Generator
 * Pure JavaScript ZIP (STORE + CRC32) + valid WordprocessingML XML.
 * Formats authentic Vietnamese Decree 30/2020/NĐ-CP A4 margins & Times New Roman 14pt.
 * Zero external libraries or network calls — 100% private & local.
 */
import { DOC_TYPES } from '../data/docTemplates.js';
import { downloadBlob } from './export.js';

// Precompute standard IEEE 802.3 CRC32 table
const CRC_TABLE = new Uint32Array(256);
for (let i = 0; i < 256; i++) {
  let c = i;
  for (let k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
  CRC_TABLE[i] = c >>> 0;
}

function crc32(bytes) {
  let c = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) c = CRC_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

/**
 * Builds a valid ZIP binary archive (method 0 / STORE) from { name, data: Uint8Array }[]
 */
export function buildZipBytes(entries) {
  const encoder = new TextEncoder();
  const localParts = [];
  const centralParts = [];
  let offset = 0;

  for (const entry of entries) {
    const nameBytes = encoder.encode(entry.name);
    const data = entry.data instanceof Uint8Array ? entry.data : encoder.encode(String(entry.data));
    const crc = crc32(data);
    const size = data.length;

    // Local file header (30 bytes + name)
    const lh = new Uint8Array(30 + nameBytes.length);
    const lv = new DataView(lh.buffer);
    lv.setUint32(0, 0x04034b50, true); // signature
    lv.setUint16(4, 20, true); // version needed
    lv.setUint16(6, 0x0800, true); // UTF-8 filename flag
    lv.setUint16(8, 0, true); // STORE
    lv.setUint16(10, 0, true); // time
    lv.setUint16(12, 0x5421, true); // date
    lv.setUint32(14, crc, true);
    lv.setUint32(18, size, true);
    lv.setUint32(22, size, true);
    lv.setUint16(26, nameBytes.length, true);
    lv.setUint16(28, 0, true);
    lh.set(nameBytes, 30);

    localParts.push(lh, data);

    // Central directory header (46 bytes + name)
    const ch = new Uint8Array(46 + nameBytes.length);
    const cv = new DataView(ch.buffer);
    cv.setUint32(0, 0x02014b50, true);
    cv.setUint16(4, 20, true);
    cv.setUint16(6, 20, true);
    cv.setUint16(8, 0x0800, true);
    cv.setUint16(10, 0, true);
    cv.setUint16(12, 0, true);
    cv.setUint16(14, 0x5421, true);
    cv.setUint32(16, crc, true);
    cv.setUint32(20, size, true);
    cv.setUint32(24, size, true);
    cv.setUint16(28, nameBytes.length, true);
    cv.setUint16(30, 0, true);
    cv.setUint16(32, 0, true);
    cv.setUint16(34, 0, true);
    cv.setUint16(36, 0, true);
    cv.setUint32(38, 0, true);
    cv.setUint32(42, offset, true);
    ch.set(nameBytes, 46);
    centralParts.push(ch);

    offset += lh.length + size;
  }

  const centralSize = centralParts.reduce((s, p) => s + p.length, 0);
  const eocd = new Uint8Array(22);
  const ev = new DataView(eocd.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(4, 0, true);
  ev.setUint16(6, 0, true);
  ev.setUint16(8, entries.length, true);
  ev.setUint16(10, entries.length, true);
  ev.setUint32(12, centralSize, true);
  ev.setUint32(16, offset, true);
  ev.setUint16(20, 0, true);

  const totalLen = offset + centralSize + eocd.length;
  const out = new Uint8Array(totalLen);
  let pos = 0;
  for (const p of localParts) { out.set(p, pos); pos += p.length; }
  for (const p of centralParts) { out.set(p, pos); pos += p.length; }
  out.set(eocd, pos);
  return out;
}

function xmlEsc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function wPara(text, { align = 'both', bold = false, italic = false, sizePt = 14, indentFirst = 0, spaceAfter = 120, spaceBefore = 0 } = {}) {
  const sz = Math.round(sizePt * 2);
  return `<w:p><w:pPr><w:jc w:val="${align}"/><w:spacing w:before="${spaceBefore}" w:after="${spaceAfter}" w:line="276" w:lineRule="auto"/>${indentFirst ? `<w:ind w:firstLine="${indentFirst}"/>` : ''}</w:pPr><w:r><w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:cs="Times New Roman"/>${bold ? '<w:b/>' : ''}${italic ? '<w:i/>' : ''}<w:sz w:val="${sz}"/><w:szCs w:val="${sz}"/></w:rPr><w:t xml:space="preserve">${xmlEsc(text)}</w:t></w:r></w:p>`;
}

function wBorderlessTwoColTable(leftXml, rightXml, leftW = 4200, rightW = 5154) {
  return `<w:tbl><w:tblPr><w:tblW w:w="${leftW + rightW}" w:type="dxa"/><w:tblBorders><w:top w:val="none"/><w:left w:val="none"/><w:bottom w:val="none"/><w:right w:val="none"/><w:insideH w:val="none"/><w:insideV w:val="none"/></w:tblBorders></w:tblPr><w:tblGrid><w:gridCol w:w="${leftW}"/><w:gridCol w:w="${rightW}"/></w:tblGrid><w:tr><w:tc><w:tcPr><w:tcW w:w="${leftW}" w:type="dxa"/></w:tcPr>${leftXml}</w:tc><w:tc><w:tcPr><w:tcW w:w="${rightW}" w:type="dxa"/></w:tcPr>${rightXml}</w:tc></w:tr></w:tbl>`;
}

function buildDocxArchive(bodyXml) {
  const contentTypes = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
</Types>`;

  const rels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
</Relationships>`;

  const docRels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"></Relationships>`;

  // Decree 30/2020/NĐ-CP A4 margins: Top 20mm (1134), Right 15mm (851), Bottom 20mm (1134), Left 30mm (1701)
  const documentXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:body>
    ${bodyXml}
    <w:sectPr>
      <w:pgSz w:w="11906" w:h="16838"/>
      <w:pgMar w:top="1134" w:right="851" w:bottom="1134" w:left="1701" w:header="708" w:footer="708" w:gutter="0"/>
    </w:sectPr>
  </w:body>
</w:document>`;

  return buildZipBytes([
    { name: '[Content_Types].xml', data: contentTypes },
    { name: '_rels/.rels', data: rels },
    { name: 'word/_rels/document.xml.rels', data: docRels },
    { name: 'word/document.xml', data: documentXml }
  ]);
}

/**
 * Exports a genuine .docx formatted strictly to Vietnamese Decree 30/2020/NĐ-CP
 */
export function exportDecree30Docx(doc, filename) {
  const typeObj = DOC_TYPES.find((t) => t.id === doc.typeId) || DOC_TYPES[0];
  const isCongVan = typeObj.layout === 'cong-van';
  const isBienBan = typeObj.layout === 'bien-ban';

  const leftHeader = [
    wPara((doc.coQuanChuQuan || '').toUpperCase(), { align: 'center', sizePt: 12, spaceAfter: 20 }),
    wPara((doc.coQuanBanHanh || '').toUpperCase(), { align: 'center', bold: true, sizePt: 13, spaceAfter: 60 }),
    wPara(doc.soKyHieu || '', { align: 'center', sizePt: 13, spaceAfter: 40 }),
    ...(isCongVan ? [wPara(doc.trichYeu || '', { align: 'left', sizePt: 12, spaceAfter: 40 })] : [])
  ].join('');

  const rightHeader = [
    wPara('CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM', { align: 'center', bold: true, sizePt: 12, spaceAfter: 20 }),
    wPara('Độc lập - Tự do - Hạnh phúc', { align: 'center', bold: true, sizePt: 13, spaceAfter: 60 }),
    wPara(`${doc.diaDanh || ''}, ${doc.ngayThangNam || ''}`, { align: 'center', italic: true, sizePt: 13, spaceAfter: 40 })
  ].join('');

  const parts = [wBorderlessTwoColTable(leftHeader, rightHeader)];

  if (!isCongVan) {
    parts.push(wPara(typeObj.name.toUpperCase(), { align: 'center', bold: true, sizePt: 14, spaceBefore: 160, spaceAfter: 40 }));
    parts.push(wPara(doc.trichYeu || '', { align: 'center', bold: true, sizePt: 14, spaceAfter: 160 }));
  }

  if (doc.kinhGui) {
    parts.push(wPara(`Kính gửi: ${doc.kinhGui}`, { align: 'center', sizePt: 14, spaceBefore: 120, spaceAfter: 140 }));
  }

  if (doc.canCu) {
    doc.canCu.split(/\n+/).filter((l) => l.trim()).forEach((line) => {
      parts.push(wPara(line.trim(), { align: 'both', italic: true, sizePt: 14, indentFirst: 720, spaceAfter: 80 }));
    });
  }

  (doc.noiDung || '').split(/\n+/).filter((l) => l.trim()).forEach((line) => {
    const isHeading = /^(QUYẾT ĐỊNH:|I\.|II\.|III\.|IV\.|Điều \d+\.)/i.test(line.trim());
    parts.push(wPara(line.trim(), { align: 'both', bold: isHeading, sizePt: 14, indentFirst: isHeading && /^QUYẾT ĐỊNH:/i.test(line.trim()) ? 0 : 720, spaceAfter: 100 }));
  });

  if (doc.phuLuc && doc.phuLuc.trim()) {
    parts.push(wPara('PHỤ LỤC ĐÍNH KÈM', { align: 'center', bold: true, sizePt: 14, spaceBefore: 200, spaceAfter: 80 }));
    doc.phuLuc.split(/\n+/).filter((l) => l.trim()).forEach((line) => {
      parts.push(wPara(line.trim(), { align: 'left', sizePt: 13, spaceAfter: 60 }));
    });
  }

  const noiNhanLines = (doc.noiNhan || '').split(/\n+/).filter((l) => l.trim());
  const leftFooter = isBienBan
    ? noiNhanLines.map((l) => wPara(l, { align: 'center', bold: true, sizePt: 13, spaceAfter: 40 })).join('')
    : [
        wPara('Nơi nhận:', { align: 'left', bold: true, italic: true, sizePt: 12, spaceAfter: 40 }),
        ...noiNhanLines.map((l) => wPara(l, { align: 'left', sizePt: 11, spaceAfter: 20 }))
      ].join('');

  const rightFooter = [
    wPara((doc.chucVuKy || '').toUpperCase(), { align: 'center', bold: true, sizePt: 13, spaceAfter: 20 }),
    wPara('(Ký, ghi rõ họ tên và đóng dấu nếu có)', { align: 'center', italic: true, sizePt: 12, spaceAfter: 680 }),
    wPara(doc.hoTenKy || '', { align: 'center', bold: true, sizePt: 13, spaceAfter: 20 })
  ].join('');

  parts.push(wPara('', { spaceAfter: 100 }));
  parts.push(wBorderlessTwoColTable(leftFooter, rightFooter));

  const bytes = buildDocxArchive(parts.join(''));
  const safeName = (filename || `Van-ban-${typeObj.code}-ND30.docx`).endsWith('.docx')
    ? (filename || `Van-ban-${typeObj.code}-ND30.docx`)
    : `${filename}.docx`;
  downloadBlob(safeName, new Blob([bytes], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' }));
}

/**
 * Exports any plain-text / titled document into a genuine .docx file (Times New Roman 14pt A4)
 */
export function exportPlainDocx(filename, title, bodyText) {
  const parts = [
    wPara((title || 'VĂN BẢN AI MASTER 360').toUpperCase(), { align: 'center', bold: true, sizePt: 14, spaceAfter: 160 }),
    ...(bodyText || '').split(/\n+/).filter((l) => l.trim()).map((line) => wPara(line.trim(), { align: 'both', sizePt: 14, indentFirst: 720, spaceAfter: 100 }))
  ];
  const bytes = buildDocxArchive(parts.join(''));
  const safeName = filename.endsWith('.docx') ? filename : `${filename}.docx`;
  downloadBlob(safeName, new Blob([bytes], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' }));
}
