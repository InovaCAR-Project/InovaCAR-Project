from html.parser import HTMLParser
import json
from pathlib import Path
import struct
from urllib.parse import urlsplit
import xml.etree.ElementTree as ET
import zlib

import pytest

FRONTEND_DIR = Path(__file__).resolve().parents[1] / "frontend"


class LocalReferenceParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.references = []

    def handle_starttag(self, tag, attrs):
        for name, value in attrs:
            if name in {"href", "src"} and value and not value.startswith("#"):
                self.references.append(value)


@pytest.mark.parametrize("filename", ["index.html", "offline.html"])
def test_html_references_only_existing_local_resources(filename):
    parser = LocalReferenceParser()
    parser.feed((FRONTEND_DIR / filename).read_text(encoding="utf-8"))
    assert parser.references
    for reference in parser.references:
        url = urlsplit(reference)
        assert not url.scheme and not url.netloc
        path = "index.html" if url.path == "/" else url.path.lstrip("/")
        assert (FRONTEND_DIR / path).is_file(), reference


def test_manifest_has_valid_local_icons_and_scope():
    manifest = json.loads((FRONTEND_DIR / "manifest.webmanifest").read_text(encoding="utf-8"))
    for field in ("name", "short_name", "description", "lang", "start_url", "scope",
                  "display", "theme_color", "background_color", "icons"):
        assert manifest[field]
    assert manifest["lang"] == "pt-BR"
    assert manifest["scope"] == manifest["start_url"] == "/"
    for icon in manifest["icons"]:
        image = (FRONTEND_DIR / icon["src"].lstrip("/")).read_bytes()
        if icon["type"] == "image/png":
            assert image[:8] == b"\x89PNG\r\n\x1a\n"
            width, height = struct.unpack(">II", image[16:24])
            assert icon["sizes"] == f"{width}x{height}"
            offset = 8
            compressed = bytearray()
            while offset < len(image):
                length = struct.unpack(">I", image[offset:offset + 4])[0]
                kind = image[offset + 4:offset + 8]
                payload = image[offset + 8:offset + 8 + length]
                checksum = struct.unpack(">I", image[offset + 8 + length:offset + 12 + length])[0]
                assert checksum == zlib.crc32(kind + payload)
                if kind == b"IDAT":
                    compressed.extend(payload)
                offset += length + 12
            assert len(zlib.decompress(bytes(compressed))) == height * (1 + width * 3)
        else:
            assert ET.fromstring(image).tag == "{http://www.w3.org/2000/svg}svg"
