"""Compare every final slide, including the actual text rendered by Impress."""
from pathlib import Path
from xml.etree import ElementTree as ET
from zipfile import ZipFile
import json
import re
import subprocess
import unicodedata

import fitz

ROOT = Path(__file__).resolve().parents[1]
BASE = ROOT / "exports" / "How-to-Loop-Your-Transformer"
NS = {
    "a": "http://schemas.openxmlformats.org/drawingml/2006/main",
    "p": "http://schemas.openxmlformats.org/presentationml/2006/main",
}
query = """
import {slides} from './src/deck/slides.ts';
import {compose} from './src/art/layout.ts';
console.log(JSON.stringify(slides.map((s,i)=>({...s,marks:compose(i).filter(m=>m.kind==='text')}))));
"""
expected = json.loads(subprocess.check_output(["node", "--input-type=module", "-e", query], cwd=ROOT))


def normalized(value):
    return "".join(unicodedata.normalize("NFKC", value).split())


def text_on_baselines(page):
    # Impress sometimes paints Greek, operator or subscript glyphs in a separate
    # fallback-font run. Reassemble those runs in their actual visual order.
    rows = {}
    for block in page.get_text("rawdict")["blocks"]:
        for line in block.get("lines", []):
            for span in line["spans"]:
                for char in span["chars"]:
                    if not char["c"].isspace():
                        x, y = char["origin"]
                        rows.setdefault(round(y, 1), []).append((x, char["c"]))
    return [normalized("".join(c for _, c in sorted(row))) for row in rows.values()]

def check_movie(package, xml, name):
    assert xml.find(".//p:video", NS) is not None, "Missing motion timeline"
    media = next(p for p in xml.findall(".//p:pic", NS) if p.find(".//a:videoFile", NS) is not None)
    target = xml.find(".//p:video//p:spTgt", NS)
    assert target.get("spid") == media.find(".//p:cNvPr", NS).get("id")
    assert media.find(".//a:hlinkClick", NS).get("action") == "ppaction://media"
    video = package.read(name)
    result = subprocess.run(
        ["ffmpeg", "-v", "error", "-i", "pipe:0", "-an", "-vf", "fps=2,scale=96:-2",
         "-f", "framemd5", "pipe:1"], input=video, capture_output=True, check=True,
    )
    hashes = [r.rsplit(",", 1)[-1].strip() for r in result.stdout.decode().splitlines() if not r.startswith("#")]
    assert len(hashes) == 12 and len(set(hashes)) >= 4, "Expected six seconds of changing video"


with ZipFile(BASE.with_suffix(".pptx")) as pptx, fitz.open(BASE.with_suffix(".pdf")) as pdf:
    assert pptx.testzip() is None, "Damaged PowerPoint archive"
    parts = pptx.namelist()
    assert len([p for p in parts if re.fullmatch(r"ppt/slides/slide\d+\.xml", p)]) == len(pdf) == len(expected)
    assert len([p for p in parts if re.fullmatch(r"ppt/notesSlides/notesSlide\d+\.xml", p)]) == len(pdf)
    media_files = [p for p in parts if p.startswith("ppt/media/") and not p.endswith("/")]
    assert len(media_files) == 6, "Expected two SVG logos and their PNG copies, one video and its poster"
    official_logo = (ROOT / "public/assets/brand/sbu-logo.svg").read_bytes()
    assert all(pptx.read(p) == official_logo for p in media_files if p.endswith(".svg"))
    video_name, = [p for p in media_files if p.endswith(".mp4")]
    for i, (spec, page) in enumerate(zip(expected, pdf), 1):
        xml = ET.fromstring(pptx.read(f"ppt/slides/slide{i}.xml"))
        notes = ET.fromstring(pptx.read(f"ppt/notesSlides/notesSlide{i}.xml"))
        shape_ids = [e.get("id") for e in xml.findall(".//p:cNvPr", NS)]
        assert len(shape_ids) == len(set(shape_ids)), f"Duplicate shape ID on slide {i}"
        assert len(xml.findall(".//p:sp", NS)) >= 15, f"Missing editable artwork on slide {i}"
        values = [m["value"] for m in spec["marks"]]
        assert [t.text for t in xml.findall(".//a:t", NS)] == values, f"Editable text differs on slide {i}"
        script = "\n".join(t.text or "" for t in notes.findall(".//a:t", NS))
        assert all(t in script for t in [spec["notes"], spec["cue"], spec["source"]]), f"Notes differ on slide {i}"
        if spec["id"] == "depth":
            check_movie(pptx, xml, video_name)
        assert abs(page.rect.width / page.rect.height - 16 / 9) < 0.001
        for ref, *_ in page.annot_xrefs():
            assert not re.search(r"/Subtype\s*/(Screen|RichMedia|Movie|Sound)\b", pdf.xref_object(ref)), (
                f"Interactive media found on static PDF page {i}"
            )
        rendered = normalized(page.get_text())
        assert "\ufffd" not in rendered, f"Replacement character on page {i}"
        lines = text_on_baselines(page)
        for value in values:
            needle = normalized(value)
            assert needle in rendered or any(needle in row for row in lines), f"Missing PDF text on page {i}: {value!r}"
        required_links = {m["href"] for m in spec["marks"] if m.get("href")}
        assert required_links <= {a.get("uri") for a in page.get_links()}, f"Missing link on page {i}"
        for block in page.get_text("dict", clip=fitz.INFINITE_RECT())["blocks"]:
            for line in block.get("lines", []):
                for span in line["spans"]:
                    x0, y0, x1, y1 = span["bbox"]
                    assert -1 <= x0 <= x1 <= page.rect.width + 1 and -1 <= y0 <= y1 <= page.rect.height + 1, (
                        f"PDF overflow on page {i}: {span['text']}"
                    )
        assert len(page.get_drawings()) >= 8, f"Missing vector artwork on page {i}"
        raster = page.get_pixmap(matrix=fitz.Matrix(.4,.4))
        assert len(set(raster.samples)) > 90, f"Empty rendering on page {i}"
print(f"Verified {len(expected)} editable slides and notes, all rendered PDF text, linked sources, aspect ratios, bounds and embedded movie.")
