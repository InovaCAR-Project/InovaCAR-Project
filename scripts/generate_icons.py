"""Gera ícones PNG provisórios e originais usando apenas a biblioteca padrão."""

from pathlib import Path
import struct
import zlib

ICON_DIR = Path(__file__).resolve().parents[1] / "frontend" / "assets" / "icons"


def make_chunk(kind, data):
    checksum = zlib.crc32(kind + data)
    return struct.pack(">I", len(data)) + kind + data + struct.pack(">I", checksum)


def pixel_color(x, y):
    """Desenha uma muda: duas folhas elípticas, haste e linha do solo."""
    left_leaf = ((x - 0.36) / 0.19) ** 2 + ((y - 0.36) / 0.10) ** 2 <= 1
    right_leaf = ((x - 0.64) / 0.19) ** 2 + ((y - 0.48) / 0.10) ** 2 <= 1
    stem = 0.47 <= x <= 0.53 and 0.35 <= y <= 0.74
    ground = 0.23 <= x <= 0.77 and 0.72 <= y <= 0.78
    return (245, 247, 242) if left_leaf or right_leaf or stem or ground else (33, 92, 59)


def write_icon(size):
    rows = bytearray()
    for row in range(size):
        rows.append(0)  # Filtro PNG: nenhum.
        for column in range(size):
            rows.extend(pixel_color((column + 0.5) / size, (row + 0.5) / size))
    header = struct.pack(">IIBBBBB", size, size, 8, 2, 0, 0, 0)
    image = b"\x89PNG\r\n\x1a\n"
    image += make_chunk(b"IHDR", header)
    image += make_chunk(b"IDAT", zlib.compress(bytes(rows), level=9))
    image += make_chunk(b"IEND", b"")
    (ICON_DIR / f"icon-{size}.png").write_bytes(image)


if __name__ == "__main__":
    for icon_size in (192, 512):
        write_icon(icon_size)
