"""Read the two selected vector plots from the pinned PDF. Run from the repo root."""
import hashlib
import json
from pathlib import Path
import sys

import fitz

pdf = Path(sys.argv[1])
expected = "1aa2d66e4cc9908653103d5a474fcdf9c3487755386c38e9f847450ddc9c8c9d"
if hashlib.sha256(pdf.read_bytes()).hexdigest() != expected:
    raise SystemExit("Expected the arXiv v1 PDF specified in research/SCIENTIFIC_CLAIMS.md")
doc = fitz.open(pdf)


def extract(page, ticks, series, baseline=None):
    paths = doc[page - 1].get_drawings()
    (path_a, a), (path_b, b) = ticks
    y0, y1 = [paths[i]["items"][0][1].y for i in (path_a, path_b)]

    def read_y(y):
        return round(a + (y - y0) * (b - a) / (y1 - y0), 3)

    result = {}
    for label, index in series.items():
        segments = paths[index]["items"]
        assert all(seg[0] == "l" for seg in segments)
        ys = [segments[0][1].y] + [seg[2].y for seg in segments]
        if baseline is not None:
            ys.insert(0, paths[baseline]["items"][0][1].y)
        result[label] = [read_y(y) for y in ys]
    return result


data = {
    "sweep": {
        "figure": 3, "page": 6, "model": "100M", "tpp": 10, "loops": [1, 2, 4, 8, 16, 32],
        "series": extract(6, ((14, 1.250), (18, 1.300)),
                          {"Full-Stack": 25, "Middle-Stack": 51}, baseline=20),
    },
    "parallel": {
        "figure": 8, "page": 9, "model": "1B", "tpp": 40, "loops": [1, 2, 4],
        "series": extract(9, ((71, 0.88), (75, 0.92)),
                          {"Full-Stack": 77, "Shifted": 85, "Unshifted": 89}),
    },
}
Path("research/data/outcomes.json").write_text(json.dumps(data, indent=2) + "\n")
